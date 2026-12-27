// La liste de tous les articles : une base rangée dans le dépôt
// (src/data/articles.json) et ce que la synchronisation y ajoute sur le disque.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import base from "@/data/articles.json";
import { cleUrl, estUneFiche } from "./texte";
import type { Article } from "./types";

/** Un article rapporté par la synchronisation, avec l'adresse d'origine de sa photo. */
export type ArticleStocke = Article & {
  photoDistante?: string;
  essaisPhoto?: number;
  /** Vrai quand `image` est la copie en 800 pixels, et plus l'ancienne en 640. */
  grande?: boolean;
};

export type Etat = {
  articles: ArticleStocke[];
  /** Prochaine page d'archive à lire pour chaque média, ou null quand tout est lu. */
  archives: Record<string, number | null>;
  /** Un média, ou un serveur de photos, qui nous refuse est laissé tranquille jusqu'à cette heure. */
  pauses: Record<string, string>;
  dernierPassage?: string;
};

export function dossierArticles(): string {
  return process.env.ARTICLES_DIR || path.join(process.cwd(), ".next", "cache", "articles");
}

export function etatVide(): Etat {
  return { articles: [], archives: {}, pauses: {} };
}

// Next charge ce fichier une fois par route : la mémoire partagée passe par globalThis.
const memoire = globalThis as typeof globalThis & { __articles?: { dossier: string; etat: Etat } };

export async function lireEtat(): Promise<Etat> {
  const dossier = dossierArticles();
  if (memoire.__articles?.dossier === dossier) return memoire.__articles.etat;
  let etat = etatVide();
  try {
    etat = { ...etat, ...JSON.parse(await readFile(path.join(dossier, "articles.json"), "utf8")) };
  } catch (erreur) {
    if ((erreur as NodeJS.ErrnoException).code !== "ENOENT") {
      console.warn("[articles] liste enregistrée illisible, on repart de la base :", erreur);
    }
  }
  memoire.__articles = { dossier, etat };
  return etat;
}

export async function ecrireEtat(etat: Etat): Promise<void> {
  const dossier = dossierArticles();
  memoire.__articles = { dossier, etat };
  await mkdir(dossier, { recursive: true });
  // On écrit à côté puis on renomme : une coupure ne laisse pas de fichier à moitié écrit.
  const provisoire = path.join(dossier, "articles.json.tmp");
  await writeFile(provisoire, JSON.stringify(etat));
  await rename(provisoire, path.join(dossier, "articles.json"));
}

/** Réunit la base et les ajouts, sans les fiches techniques. La base, relue à la main, l'emporte. */
export function fusionner(ajouts: ArticleStocke[], relus: Article[] = base as Article[]): Article[] {
  const parUrl = new Map<string, Article>();
  for (const { photoDistante: _p, essaisPhoto: _e, grande: _g, ...article } of ajouts) {
    if (estUneFiche(article)) continue;
    parUrl.set(cleUrl(article.url), article);
  }
  for (const article of relus) {
    const cle = cleUrl(article.url);
    const image = article.image ?? parUrl.get(cle)?.image;
    parUrl.set(cle, image ? { ...article, image } : article);
  }
  return [...parUrl.values()].sort((a, b) => b.date.localeCompare(a.date));
}
