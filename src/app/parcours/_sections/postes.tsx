import type { Poste } from "@/data/parcours";
import { parDate, periode } from "@/lib/dates";
import { insecables } from "@/lib/typo";
import styles from "../parcours.module.css";

export function Postes({ titre, postes }: { titre: string; postes: Poste[] }) {
  return (
    <section>
      <h2>{titre}</h2>
      {parDate(postes).map((poste) => (
        <div key={poste.nom} className={styles.poste}>
          <h3>{poste.nom}</h3>
          <p className="muet">{[poste.role, periode(poste)].filter(Boolean).join(", ")}</p>
          <p>{insecables(poste.texte)}</p>
        </div>
      ))}
    </section>
  );
}
