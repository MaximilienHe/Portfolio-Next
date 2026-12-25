import { FRISE, type Poste } from "@/data/parcours";
import { enLignes } from "@/lib/dates";
import styles from "../parcours.module.css";

const DEBUT = 2018;
/** Ce que prend un nom écrit à gauche de sa barre, en années, sur un téléphone. */
const PLACE_DU_NOM = 2.6;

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

  const largeurDe = ({ debut, fin }: Poste) => (fin ? rang(fin, true) : present) - rang(debut!);
  // Une barre trop courte porte son nom à sa gauche.
  const estCourte = (poste: Poste) => largeurDe(poste) < 0.8;

  const barre = (poste: Poste) => {
    const { id, nom, court, debut, fin } = poste;
    const gauche = rang(debut!);
    const courte = estCourte(poste);
    const annee = debut!.slice(0, 4);
    const texte = (
      <>
        {court ?? nom}
        {!fin ? <i>, depuis {annee}</i> : courte ? <i>, {annee}</i> : null}
      </>
    );
    return (
      <a
        key={id}
        id={`barre-${id}`}
        className={styles.lien}
        href={`#${id}`}
        data-passage={`date-${id}`}
        style={{ "--quand": (gauche / duree).toFixed(2) } as React.CSSProperties}
      >
        <span
          className={styles.barre}
          style={{ left: position(gauche), width: position(largeurDe(poste)) }}
        >
          {courte ? null : texte}
        </span>
        {courte ? (
          <span className={styles.dehors} style={{ right: position(duree - gauche + 0.1) }}>
            {texte}
          </span>
        ) : null}
      </a>
    );
  };

  return (
    <section className={styles.frise} data-frise>
      <div className="w">
        <h2>Deux métiers menés de front</h2>
        <p className={styles.mode}>Touchez une période pour lire ce que j’y ai fait.</p>
        <div className={styles.axe}>
          <div />
          <div className={styles.annees} aria-hidden="true">
            {annees.map((annee) => (
              <span key={annee} style={{ left: position(annee - DEBUT) }}>
                {annee}
              </span>
            ))}
          </div>
          {FRISE.map(({ nom, ton, postes }) => (
            <div key={nom} className={styles.categorie}>
              <b>{nom}</b>
              <div className={styles[ton]}>
                {enLignes(postes, (poste) => (estCourte(poste) ? PLACE_DU_NOM : 0)).map((ligne) => (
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
