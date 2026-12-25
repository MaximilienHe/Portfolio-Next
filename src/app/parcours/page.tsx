import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FilAriane } from "@/components/FilAriane";
import { GRAND_ARTICLE } from "@/data/alaune";
import { A_COTE, COMPETENCES, FRISE } from "@/data/parcours";
import { tousLesArticles } from "@/lib/articles";
import { getProjets } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";
import { Frise } from "./_sections/frise";
import { Passages } from "./_sections/passages";
import { Postes } from "./_sections/postes";
import styles from "./parcours.module.css";

const pagePath = "/parcours";

export const revalidate = 600;

export const metadata: Metadata = buildPageMetadata({
  path: pagePath,
  title: "Parcours, de l’ISIMA à la thèse en IA",
  description:
    "Le parcours de Maximilien Herr : thèse en intelligence artificielle au LIMOS, alternance chez Smartfluence, diplôme de l’ISIMA et journalisme tech depuis 2020.",
  ogTitle: "Le parcours de Maximilien Herr",
  type: "profile",
});

export default async function Parcours() {
  const articles = await tousLesArticles();
  const projets = getProjets();
  // La frise va des études à la recherche ; le récit, lui, commence par aujourd'hui.
  const [etudes, journalisme, recherche] = FRISE;
  const partie = ({ nom, ton, postes }: (typeof FRISE)[number]) => (
    <Postes titre={nom} ton={ton} postes={postes} projets={projets} articles={articles} />
  );

  return (
    <Passages>
      <FilAriane pages={[{ nom: "Parcours", href: pagePath }]} />
      <div className={`w ${styles.tete}`}>
        <h1 className="h1">Parcours</h1>
        <div>
          <p>
            J’ai toujours été passionné par deux choses, l’informatique et la rédaction. J’ai
            commencé à écrire sur la tech à 16&nbsp;ans, en 2020, et j’ai appris à en fabriquer juste
            après, au Puy-en-Velay puis à l’ISIMA.
          </p>
          <p>
            Je n’ai jamais arrêté l’un pour l’autre. Aujourd’hui, je prépare une thèse en
            intelligence artificielle la semaine, et je continue de tester des produits à côté.
          </p>
          <Link className="bt brun" href="/cv">
            Voir mon CV
          </Link>
        </div>
      </div>

      <Frise />

      {partie(recherche)}
      {partie(journalisme)}

      <section className={styles.salons}>
        <Image
          src={GRAND_ARTICLE.image}
          alt={GRAND_ARTICLE.description}
          width={1400}
          height={788}
          sizes="(max-width: 980px) 100vw, 60vw"
        />
        <div>
          <h2>En salon</h2>
          <p>
            Une partie du métier se passe loin du bureau&nbsp;: VivaTech à Paris, l’IFA à Berlin, la
            Gamescom à Cologne et, en septembre 2026, le Snapdragon Summit à Hawaï. Trois jours à
            Maui, quatre séances de questions-réponses, et un long dossier pour trier l’officiel de
            ce qui s’est dit en salle.
          </p>
          <a className="bt" href={GRAND_ARTICLE.url}>
            Lire le dossier
          </a>
          <p className={styles.mention}>Voyage à Hawaï pris en charge par Qualcomm.</p>
        </div>
      </section>

      {partie(etudes)}

      <section className={`w ${styles.partie} ${styles.fin}`}>
        <h2>Ce que j’utilise</h2>
        <dl className={styles.outils}>
          {[...COMPETENCES, ["À côté", A_COTE]].map(([domaine, outils]) => (
            <div key={domaine}>
              <dt>{domaine}</dt>
              <dd>{outils}</dd>
            </div>
          ))}
        </dl>
      </section>
    </Passages>
  );
}
