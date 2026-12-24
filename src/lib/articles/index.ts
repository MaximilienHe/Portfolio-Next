// Côté serveur seulement : un composant du navigateur importe ./types ou ./texte.
import { fusionner, lireEtat } from "./magasin";
import { signalerVisite } from "./synchro";
import type { Article } from "./types";

/** Tous les articles connus, du plus récent au plus ancien. Aucun appel aux médias ici. */
export async function tousLesArticles(): Promise<Article[]> {
  signalerVisite();
  return fusionner((await lireEtat()).articles);
}
