// Va chercher les nouveaux articles, et remonte peu à peu les plus anciens.
//
// Les médias sont sur un hébergement qui bloque vite, et l'adresse du serveur est
// aussi celle d'où Maximilien publie : on lit donc très lentement. Au plus un
// passage toutes les dix minutes, une seule page ancienne par média et par
// passage, trois photos, et une pause de six heures au premier refus.
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getAllLatestArticles, type Article as ArticleFlux } from "../fetchArticles";
import { parseAuthorArchive } from "../wpAuthorArchive";
import { dossierArticles, ecrireEtat, fusionner, lireEtat, type ArticleStocke, type Etat } from "./magasin";
import { cleUrl, devinerType, nettoyerTitre } from "./texte";

const ENTRE_DEUX_PASSAGES = 10 * 60 * 1000;
const PAUSE_APRES_REFUS = 6 * 60 * 60 * 1000;
const PHOTOS_PAR_PASSAGE = 3;
const ARTICLES_AVEC_PHOTO = 60;
const PHOTO_MAX = 8 * 1024 * 1024;

const ARCHIVES = [
  { media: "Le Café du Geek", site: "https://lecafedugeek.fr", auteur: "maximilien" },
  { media: "DroidSoft", site: "https://droidsoft.fr", auteur: "micmac" },
] as const;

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
    });
  }
  etat.articles = [...parUrl.values()];
}

async function lireUneArchive(etat: Etat, { media, site, auteur }: (typeof ARCHIVES)[number], maintenant: number) {
  const page = etat.archives[media] === undefined ? 2 : etat.archives[media];
  if (page === null || Date.parse(etat.pauses[media] ?? "") > maintenant) return;
  try {
    const reponse = await lire(`${site}/author/${auteur}/page/${page}/`);
    if (reponse.status === 404) {
      etat.archives[media] = null;
      return;
    }
    if (!reponse.ok) throw new Error(`${reponse.status} pour la page ${page}`);
    ranger(etat, parseAuthorArchive(await reponse.text(), site, auteur, media).map(convertir));
    etat.archives[media] = page + 1;
  } catch (erreur) {
    console.warn(`[articles] archive ${media} en pause pour six heures :`, erreur);
    etat.pauses[media] = new Date(maintenant + PAUSE_APRES_REFUS).toISOString();
  }
}

/** Enregistre une petite copie des photos récentes, une fois pour toutes. */
async function enregistrerPhotos(etat: Etat): Promise<void> {
  const recents = fusionner(etat.articles).slice(0, ARTICLES_AVEC_PHOTO).filter((a) => !a.image);
  const attendus = new Set(recents.map((a) => cleUrl(a.url)));
  const aFaire = etat.articles
    .filter((a) => a.photoDistante && !a.image && (a.essaisPhoto ?? 0) < 3 && attendus.has(cleUrl(a.url)))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, PHOTOS_PAR_PASSAGE);
  if (!aFaire.length) return;

  const { default: sharp } = await import("sharp");
  const dossier = path.join(dossierArticles(), "photos");
  await mkdir(dossier, { recursive: true });
  for (const article of aFaire) {
    try {
      const adresse = new URL(article.photoDistante as string);
      if (adresse.protocol !== "https:" || !HOTES_PHOTOS.test(adresse.hostname)) {
        throw new Error(`adresse inattendue : ${adresse.hostname}`);
      }
      const reponse = await fetch(adresse, { signal: AbortSignal.timeout(8000), redirect: "error" });
      if (!reponse.ok) throw new Error(`${reponse.status}`);
      const octets = Buffer.from(await reponse.arrayBuffer());
      if (octets.length > PHOTO_MAX) throw new Error("photo trop lourde");
      const nom = createHash("sha256").update(cleUrl(article.url)).digest("hex").slice(0, 16);
      const petite = await sharp(octets)
        .resize({ width: 640, withoutEnlargement: true })
        .webp({ quality: 76 })
        .toBuffer();
      await writeFile(path.join(dossier, `${nom}.webp`), petite);
      article.image = `/api/photo/${nom}`;
    } catch (erreur) {
      article.essaisPhoto = (article.essaisPhoto ?? 0) + 1;
      console.warn(`[articles] photo non enregistrée pour ${article.url} :`, erreur);
    }
  }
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
  await enregistrerPhotos(etat);
  await ecrireEtat(etat);
}

const partage = globalThis as typeof globalThis & {
  __synchroArticles?: Promise<void>;
  __articlesDemandes?: boolean;
};

/** Un seul passage à la fois, même si dix visiteurs arrivent ensemble. */
export function synchroniser(maintenant = Date.now()): Promise<void> {
  partage.__synchroArticles ??= passer(maintenant)
    .catch((erreur) => console.warn("[articles] synchronisation ratée :", erreur))
    .finally(() => {
      partage.__synchroArticles = undefined;
    });
  return partage.__synchroArticles;
}

/** Une page vient de lire la liste : elle mérite d'être à jour au prochain passage. */
export function signalerVisite(): void {
  partage.__articlesDemandes = true;
}

/**
 * Lance l'horloge au démarrage du serveur (voir src/instrumentation.ts). Elle
 * tourne à part des visites, pour qu'un média lent ne ralentisse aucune page, et
 * ne demande rien aux médias tant que personne ne vient sur le site.
 */
export function demarrerSynchro(): void {
  if (!synchroActive()) return;
  setTimeout(() => void synchroniser(), 20_000).unref();
  setInterval(() => {
    if (!partage.__articlesDemandes) return;
    partage.__articlesDemandes = false;
    void synchroniser();
  }, ENTRE_DEUX_PASSAGES + 1000).unref();
}
