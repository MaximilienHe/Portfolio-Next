// Côté serveur seulement : un composant du navigateur importe ./types ou ./texte.
import { fusionner, lireEtat } from "./magasin";
import { signalerVisite } from "./synchro";
import type { Article } from "./types";

/** Tous les articles connus, du plus récent au plus ancien. Aucun appel aux médias ici. */
export async function tousLesArticles(): Promise<Article[]> {
  signalerVisite();
  return fusionner((await lireEtat()).articles);
}

/** Les derniers articles à montrer hors de la page Articles, sans les bons plans, qui vieillissent vite. */
export async function derniersArticles(nombre: number, garder = (_: Article) => true): Promise<Article[]> {
  return (await tousLesArticles())
    .filter((a) => a.type !== "bon-plan" && a.type !== "guide" && garder(a))
    .slice(0, nombre);
}
