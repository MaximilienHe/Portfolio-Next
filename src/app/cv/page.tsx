import type { Metadata } from "next";
import { FilAriane } from "@/components/FilAriane";
import { COMPETENCES, ETUDES, INGENIERIE, JOURNALISME } from "@/data/parcours";
import { CV_PDF } from "@/data/site";
import { buildPageMetadata } from "@/lib/seo";
import { Frise } from "./_sections/frise";
import { Postes } from "./_sections/postes";
import styles from "./parcours.module.css";

const pagePath = "/cv";

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  path: pagePath,
  title: "Parcours et CV",
  description:
    "Le parcours de Maximilien Herr : thèse en intelligence artificielle, ingénieur chez Smartfluence, diplôme de l’ISIMA et journaliste tech depuis 2020. CV à télécharger en PDF.",
  ogTitle: "Parcours et CV de Maximilien Herr",
  type: "profile",
});

export default function Parcours() {
  return (
    <>
      <FilAriane pages={[{ nom: "Parcours", href: pagePath }]} />
      <div className={`w ${styles.tete}`}>
        <h1 className="h1">Parcours</h1>
        <div>
          <p>
            J’ai commencé à écrire sur la tech à 16&nbsp;ans, en 2020. J’ai appris à en fabriquer
            juste après, au Puy-en-Velay puis à l’ISIMA. Je n’ai jamais arrêté l’un pour l’autre.
          </p>
          <a className="bt brun" href={CV_PDF} download="HERR_Maximilien_-_CV.pdf">
            Télécharger le CV en PDF
          </a>
        </div>
      </div>

      <Frise />

      <div className={`w ${styles.colonnes}`}>
        <Postes titre="Recherche et ingénierie" postes={INGENIERIE} />
        <Postes titre="Journalisme" postes={JOURNALISME} />
        <Postes titre="Études" postes={ETUDES} />
        <section>
          <h2>Ce que j’utilise</h2>
          <dl className={styles.outils}>
            {COMPETENCES.map(([domaine, outils]) => (
              <div key={domaine}>
                <dt>{domaine}</dt>
                <dd>{outils}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
