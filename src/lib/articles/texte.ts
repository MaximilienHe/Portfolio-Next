// Petites fonctions de texte, utilisables dans le navigateur comme sur le serveur.
import { TYPES, type Article, type TypeArticle } from "./types";

/** Sans accents ni majuscules : « Écran » et « ecran » se valent. */
export function simplifier(texte: string): string {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Découpe une recherche en mots, en tolérant le pluriel. */
export function enMots(recherche: string): string[] {
  return simplifier(recherche)
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((mot) => (mot.length > 3 ? mot.replace(/s$/, "") : mot));
}

/** Vrai si tous les mots cherchés sont présents, dans n'importe quel ordre. */
export function correspond(mots: string[], ...textes: string[]): boolean {
  const texte = simplifier(textes.join(" "));
  return mots.every((mot) => texte.includes(mot));
}

export function articleCorrespond(article: Article, mots: string[]): boolean {
  return correspond(mots, article.titre, article.media, TYPES[article.type]);
}

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/** « 21 décembre », avec l'année si on la demande. */
export function jourEnLettres(date: string, avecAnnee = false): string {
  const [annee, mois, jour] = date.split("-").map(Number);
  return `${jour === 1 ? "1er" : jour} ${MOIS[mois - 1]}${avecAnnee ? ` ${annee}` : ""}`;
}

/** « 2026-12 » devient « Décembre 2026 ». */
export function moisEnLettres(cle: string): string {
  const [annee, mois] = cle.split("-").map(Number);
  const nom = MOIS[mois - 1];
  return `${nom[0].toUpperCase()}${nom.slice(1)} ${annee}`;
}

const REGLES: [TypeArticle, RegExp][] = [
  ["bon-plan", /black friday|cyber monday|french days|prime day|soldes|bons? plans?|en promo|promotion|code promo|rembours|vente flash/],
  ["guide", /guide d.achat|guide achat|^guide|comment (bien )?choisir|les meilleur|idees? cadeaux?|selection de/],
  ["test", /^(test|review|on a teste|prise en main)\b|\btest$|: (le |notre )?test\b|prise en main/],
  ["dossier", /^dossier|decryptage|^interview/],
  ["reportage", /reportage|on a visite|visite guidee/],
];

/** Range un article d'après son titre, puis d'après son adresse. */
export function devinerType(titre: string, url: string): TypeArticle {
  const texte = simplifier(titre);
  const parTitre = REGLES.find(([, motif]) => motif.test(texte));
  if (parTitre) return parTitre[0];
  const adresse = url.replace(/\/+$/, "").split("/").pop() ?? "";
  if (/^(\d+_)?(test|review)-|-(test|review)$|prise-en-main/.test(adresse)) return "test";
  return "actu";
}

/** « TEST : Motorola Razr » devient « Motorola Razr » : le type est déjà affiché à côté. */
export function nettoyerTitre(titre: string): string {
  const propre = titre.replace(/\s+/g, " ").trim();
  const court = propre.replace(/^(test|review)\s*[:\-–—]?\s+(?!(de|du|des|d[’'])(\s|\b))/i, "");
  return court ? court[0].toUpperCase() + court.slice(1) : propre;
}

/** Les fiches du comparateur DroidSoft, signées par milliers, ne sont pas des articles. */
export function estUneFiche({ titre }: Pick<Article, "titre">): boolean {
  return /^fiche technique\s*[–—-]/i.test(titre);
}

/** Une même page peut s'écrire de plusieurs façons : on les ramène à une seule. */
export function cleUrl(url: string): string {
  return url.replace(/[?#].*$/, "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "").toLowerCase();
}
