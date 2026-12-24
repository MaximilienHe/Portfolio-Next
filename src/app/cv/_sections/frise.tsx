import { FRISE, type Barre } from "@/data/parcours";
import styles from "../parcours.module.css";

const DEBUT = 2018;

/** Nombre d'années depuis janvier 2018. Une fin compte le mois en entier. */
function rang(mois: string, fin = false): number {
  const [annee, numero] = mois.split("-").map(Number);
  return annee - DEBUT + (numero - (fin ? 0 : 1)) / 12;
}

/** La frise s'arrête un peu après aujourd'hui, et s'allonge toute seule avec le temps. */
export function Frise() {
  const maintenant = new Date();
  const present = rang(`${maintenant.getFullYear()}-${maintenant.getMonth() + 1}`, true);
  const duree = present + 0.05;
  const position = (n: number) => `${((n / duree) * 100).toFixed(1)}%`;
  const annees: number[] = [];
  for (let annee = DEBUT; annee - DEBUT < duree - 0.3; annee += 2) annees.push(annee);

  const barre = ({ nom, suite, debut, fin }: Barre) => {
    const gauche = rang(debut);
    const largeur = (fin ? rang(fin, true) : present) - gauche;
    // Une barre trop courte porte son nom à sa gauche.
    const courte = largeur < 0.8;
    const texte = (
      <>
        {nom}
        {suite ? <i>{suite}</i> : null}
      </>
    );
    return (
      <span key={nom}>
        <span className={styles.barre} style={{ left: position(gauche), width: position(largeur) }}>
          {courte ? null : texte}
        </span>
        {courte ? (
          <span className={styles.dehors} style={{ right: position(duree - gauche + 0.1) }}>
            {texte}
          </span>
        ) : null}
      </span>
    );
  };

  return (
    <section className={styles.frise}>
      <div className="w">
        <h2>Deux métiers menés de front</h2>
        {/* Tout ce que montre la frise est écrit juste en dessous. */}
        <div className={styles.axe} aria-hidden="true">
          <div />
          <div className={styles.annees}>
            {annees.map((annee) => (
              <span key={annee} style={{ left: position(annee - DEBUT) }}>
                {annee}
              </span>
            ))}
          </div>
          {FRISE.map(({ nom, ton, lignes }) => (
            <div key={nom} className={styles.categorie}>
              <b>{nom}</b>
              <div className={styles[ton]}>
                {lignes.map((ligne) => (
                  <div key={ligne[0].nom} className={styles.piste}>
                    {ligne.map(barre)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
