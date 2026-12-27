// Va chercher les nouveaux articles, et remonte peu à peu les plus anciens.
//
// Les médias sont sur un hébergement qui bloque vite, et l'adresse du serveur est
// aussi celle d'où Maximilien publie : on lit donc très lentement. Au plus un
// passage toutes les dix minutes, une seule page ancienne par média et par
// passage, une photo par minute, et une pause de six heures au premier refus.
import { createHash } from "node:crypto";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getAllLatestArticles, parseFrandroidRss, type Article as ArticleFlux } from "../fetchArticles";
import { parseAuthorArchive } from "../wpAuthorArchive";
import { dossierArticles, ecrireEtat, lireEtat, type ArticleStocke, type Etat } from "./magasin";
import { cleUrl, devinerType, estUneFiche, nettoyerTitre } from "./texte";

const ENTRE_DEUX_PASSAGES = 10 * 60 * 1000;
const PAUSE_APRES_REFUS = 6 * 60 * 60 * 1000;
const ENTRE_DEUX_PHOTOS = 60 * 1000;
const LARGEUR_PHOTO = 800;
const PHOTO_MAX = 8 * 1024 * 1024;

type Archive = { media: string; adresse: (page: number) => string; lire: (texte: string) => ArticleFlux[] };

const archiveWordPress = (media: "Le Café du Geek" | "DroidSoft", site: string, auteur: string): Archive => ({
  media,
  adresse: (page) => `${site}/author/${auteur}/page/${page}/`,
  lire: (html) => parseAuthorArchive(html, site, auteur, media),
});

const ARCHIVES: Archive[] = [
  archiveWordPress("Le Café du Geek", "https://lecafedugeek.fr", "maximilien"),
  archiveWordPress("DroidSoft", "https://droidsoft.fr", "micmac"),
  {
    media: "Frandroid",
    adresse: (page) => `https://www.frandroid.com/author/aximilietech/feed?paged=${page}`,
    lire: parseFrandroidRss,
  },
];

const HOTES_PHOTOS = /(^|\.)(lecafedugeek\.fr|droidsoft\.fr|frandroid\.com|lestechnophiles\.com|wp\.com)$/;

/** Active en production seulement. ARTICLES_SYNC=1 ou 0 force le choix. */
export function synchroActive(): boolean {
  if (process.env.ARTICLES_SYNC) return process.env.ARTICLES_SYNC === "1";
  return process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
}

function lire(url: string): Promise<Response> {
  return fetch(url, { signal: AbortSignal.timeout(8000) });
}

function convertir(flux: ArticleFlux): ArticleStocke {
  return {
    date: new Date(flux.date).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }),
    media: flux.source,
    type: devinerType(flux.title, flux.url),
    titre: flux.source === "Frandroid" ? flux.title : nettoyerTitre(flux.title),
    url: flux.url,
    ...(flux.cover ? { photoDistante: flux.cover } : {}),
  };
}

/** Ajoute ou met à jour, sans perdre la photo déjà enregistrée. */
function ranger(etat: Etat, nouveaux: ArticleStocke[]): void {
  const parUrl = new Map(etat.articles.map((a) => [cleUrl(a.url), a]));
  for (const nouveau of nouveaux) {
    const cle = cleUrl(nouveau.url);
    const connu = parUrl.get(cle);
    parUrl.set(cle, {
      ...nouveau,
      ...(connu?.image ? { image: connu.image } : {}),
      ...(connu?.essaisPhoto ? { essaisPhoto: connu.essaisPhoto } : {}),
      ...(connu?.grande ? { grande: true } : {}),
    });
  }
  etat.articles = [...parUrl.values()];
}

async function lireUneArchive(etat: Etat, archive: Archive, maintenant: number) {
  const { media } = archive;
  const page = etat.archives[media] === undefined ? 2 : etat.archives[media];
  if (page === null || Date.parse(etat.pauses[media] ?? "") > maintenant) return;
  try {
    const reponse = await lire(archive.adresse(page));
    if (reponse.status === 404) {
      etat.archives[media] = null;
      return;
    }
    if (!reponse.ok) throw new Error(`${reponse.status} pour la page ${page}`);
    const trouves = archive.lire(await reponse.text());
    ranger(etat, trouves.map(convertir));
    // Le flux de Frandroid finit par une page vide, pas par une erreur 404.
    etat.archives[media] = media === "Frandroid" && !trouves.length ? null : page + 1;
  } catch (erreur) {
    console.warn(`[articles] archive ${media} en pause pour six heures :`, erreur);
    etat.pauses[media] = new Date(maintenant + PAUSE_APRES_REFUS).toISOString();
  }
}

/** WordPress n'annonce qu'une réduction (« -390x220 ») : l'original a le même nom sans ce suffixe. */
function photoDorigine(url: string): string {
  return /^https:\/\/(lecafedugeek|droidsoft)\.fr\//.test(url)
    ? url.replace(/-\d{2,4}x\d{2,4}(?=\.\w+$)/, "")
    : url;
}

export function nomPhoto(url: string): string {
  return createHash("sha256").update(`${LARGEUR_PHOTO} ${cleUrl(url)}`).digest("hex").slice(0, 16);
}

/** Télécharge une photo. Rend `null` si elle n'existe pas à cette adresse. */
async function telecharger(url: string): Promise<Buffer | null> {
  const reponse = await fetch(url, { signal: AbortSignal.timeout(15_000), redirect: "error" });
  if (reponse.status === 404) return null;
  if (!reponse.ok) throw new Refus(`${reponse.status} pour ${url}`);
  const octets = Buffer.from(await reponse.arrayBuffer());
  if (octets.length > PHOTO_MAX) throw new Error("photo trop lourde");
  return octets;
}

class Refus extends Error {}

async function enregistrerUnePhoto(maintenant: number): Promise<void> {
  const etat = structuredClone(await lireEtat());
  const sansPhoto = etat.articles.filter(
    (a) => a.photoDistante && !a.grande && (a.essaisPhoto ?? 0) < 3 && !estUneFiche(a),
  );
  if (!sansPhoto.length) return;

  const dossier = path.join(dossierArticles(), "photos");
  await mkdir(dossier, { recursive: true });
  const presentes = new Set(await readdir(dossier));
  const poser = (article: ArticleStocke) => {
    article.image = `/api/photo/${nomPhoto(article.url)}`;
    article.grande = true;
  };
  const estLa = (a: ArticleStocke) => presentes.has(`${nomPhoto(a.url)}.webp`);
  sansPhoto.filter(estLa).forEach(poser);

  const enPause = (a: ArticleStocke) =>
    Date.parse(etat.pauses[`photos ${new URL(a.photoDistante as string).hostname}`] ?? "") > maintenant;
  const article = sansPhoto
    .filter((a) => !a.grande && !enPause(a))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  if (article) {
    const reduite = new URL(article.photoDistante as string);
    try {
      if (reduite.protocol !== "https:" || !HOTES_PHOTOS.test(reduite.hostname)) {
        throw new Error(`adresse inattendue : ${reduite.hostname}`);
      }
      const octets = (await telecharger(photoDorigine(reduite.href))) ?? (await telecharger(reduite.href));
      if (!octets) throw new Error("photo introuvable");
      const { default: sharp } = await import("sharp");
      const copie = await sharp(octets)
        .resize({ width: LARGEUR_PHOTO, withoutEnlargement: true })
        .webp({ quality: 74 })
        .toBuffer();
      await writeFile(path.join(dossier, `${nomPhoto(article.url)}.webp`), copie);
      poser(article);
    } catch (erreur) {
      if (erreur instanceof Refus) {
        etat.pauses[`photos ${reduite.hostname}`] = new Date(maintenant + PAUSE_APRES_REFUS).toISOString();
      } else {
        article.essaisPhoto = (article.essaisPhoto ?? 0) + 1;
      }
      console.warn(`[articles] photo non enregistrée pour ${article.url} :`, erreur);
    }
  }
  await ecrireEtat(etat);
}

async function passer(maintenant: number): Promise<void> {
  const etat = structuredClone(await lireEtat());
  if (maintenant - Date.parse(etat.dernierPassage ?? "1970-01-01") < ENTRE_DEUX_PASSAGES) return;
  // Noté tout de suite : même un passage raté compte, pour ne pas insister.
  etat.dernierPassage = new Date(maintenant).toISOString();
  await ecrireEtat(etat);

  const recents = await getAllLatestArticles({
    perLcdg: 30, perDroidsoft: 10, perFrandroid: 15, maxTotal: 60,
  });
  ranger(etat, recents.map(convertir));
  for (const archive of ARCHIVES) await lireUneArchive(etat, archive, maintenant);
  await ecrireEtat(etat);
}

const partage = globalThis as typeof globalThis & {
  __fileArticles?: Promise<void>;
  __synchroArticles?: Promise<void>;
  __articlesDemandes?: boolean;
};

/** Un travail à la fois sur la liste : deux écritures en même temps se perdraient l'une l'autre. */
function enFile(travail: () => Promise<void>): Promise<void> {
  partage.__fileArticles = (partage.__fileArticles ?? Promise.resolve())
    .then(travail)
    .catch((erreur) => console.warn("[articles] synchronisation ratée :", erreur));
  return partage.__fileArticles;
}

/** Un seul passage à la fois, même si dix visiteurs arrivent ensemble. */
export function synchroniser(maintenant = Date.now()): Promise<void> {
  partage.__synchroArticles ??= enFile(() => passer(maintenant)).finally(() => {
    partage.__synchroArticles = undefined;
  });
  return partage.__synchroArticles;
}

/** Copie la photo de l'article le plus récent qui n'a pas encore la sienne. */
export function copierUnePhoto(maintenant = Date.now()): Promise<void> {
  return enFile(() => enregistrerUnePhoto(maintenant));
}

/** Une page vient de lire la liste : elle mérite d'être à jour au prochain passage. */
export function signalerVisite(): void {
  partage.__articlesDemandes = true;
}

/**
 * Lance l'horloge au démarrage du serveur (voir src/instrumentation.ts). Elle
 * tourne à part des visites, pour qu'un média lent ne ralentisse aucune page, et
 * ne demande plus rien aux médias, une fois les archives et les photos rapatriées,
 * tant que personne ne vient sur le site.
 */
export function demarrerSynchro(): void {
  if (!synchroActive()) return;
  setTimeout(() => void synchroniser(), 20_000).unref();
  setInterval(async () => {
    const { archives } = await lireEtat();
    if (!partage.__articlesDemandes && ARCHIVES.every(({ media }) => archives[media] === null)) return;
    partage.__articlesDemandes = false;
    void synchroniser();
  }, ENTRE_DEUX_PASSAGES + 1000).unref();
  setInterval(() => void copierUnePhoto(), ENTRE_DEUX_PHOTOS).unref();
}
