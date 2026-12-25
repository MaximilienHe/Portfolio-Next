import type { Poste } from "@/data/parcours";

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

type Dates = Pick<Poste, "debut" | "fin">;

/** « depuis septembre 2023 », « juin à août 2025 », « septembre 2023 à août 2026 ». */
export function periode({ debut, fin }: Dates): string {
  if (!debut) return "";
  const lire = (date: string) => {
    const [annee, mois] = date.split("-");
    return { annee, mois: MOIS[Number(mois) - 1] };
  };
  const a = lire(debut);
  if (!fin) return `depuis ${a.mois} ${a.annee}`;
  const b = lire(fin);
  if (debut === fin) return `${a.mois} ${a.annee}`;
  return a.annee === b.annee
    ? `${a.mois} à ${b.mois} ${b.annee}`
    : `${a.mois} ${a.annee} à ${b.mois} ${b.annee}`;
}

/** Ce qui est en cours d'abord, puis du plus récent au plus ancien. */
export function parDate<T extends Dates>(postes: T[]): T[] {
  // Un poste sans date de début est en cours et n'a pas encore été daté : il passe devant.
  const rang = ({ debut, fin }: Dates) => `${fin ?? "9999"} ${debut ?? "9999"}`;
  return [...postes].sort((a, b) => rang(b).localeCompare(rang(a)));
}

/** Range des postes sur le moins de lignes possible, sans que deux barres se touchent. */
export function enLignes<T extends Dates>(postes: T[], placeDuNom: (poste: T) => number): T[][] {
  const lignes: T[][] = [];
  const rang = (date: string) => {
    const [annee, mois] = date.split("-").map(Number);
    return annee + mois / 12;
  };
  const dates = postes.filter((p) => p.debut);
  for (const poste of dates.sort((a, b) => a.debut!.localeCompare(b.debut!))) {
    const debut = rang(poste.debut!) - placeDuNom(poste);
    const libre = lignes.find((ligne) => {
      const { fin } = ligne[ligne.length - 1];
      return fin !== undefined && rang(fin) <= debut;
    });
    if (libre) libre.push(poste);
    else lignes.push([poste]);
  }
  return lignes;
}
