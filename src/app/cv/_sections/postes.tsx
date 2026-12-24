import type { Poste } from "@/data/parcours";
import { insecables } from "@/lib/typo";
import styles from "../parcours.module.css";

export function Postes({ titre, postes }: { titre: string; postes: Poste[] }) {
  return (
    <section>
      <h2>{titre}</h2>
      {postes.map(({ nom, quand, texte }) => (
        <div key={nom} className={styles.poste}>
          <h3>{nom}</h3>
          <p className="muet">{quand}</p>
          {texte ? <p>{insecables(texte)}</p> : null}
        </div>
      ))}
    </section>
  );
}
