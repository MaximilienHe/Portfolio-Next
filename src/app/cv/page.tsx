import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FilAriane } from "@/components/FilAriane";
import { A_COTE, COMPETENCES, ETUDES, INGENIERIE, JOURNALISME, PRESENTATION } from "@/data/parcours";
import { GITHUB, LINKEDIN, MAIL, METIER } from "@/data/site";
import { derniersArticles } from "@/lib/articles";
import { jourEnLettres } from "@/lib/articles/texte";
import { getProjets } from "@/lib/content";
import { buildPageMetadata, CANONICAL_HOST } from "@/lib/seo";
import { insecables } from "@/lib/typo";
import { Bloc } from "./_sections/bloc";
import { Imprimer } from "./_sections/imprimer";
import styles from "./cv.module.css";

const pagePath = "/cv";

/** Écrit à chaque visite : le CV montre toujours les derniers projets et articles. */
export const dynamic = "force-dynamic";

const PROJETS = 5;
const ARTICLES = 4;

export const metadata: Metadata = buildPageMetadata({
  path: pagePath,
  title: "CV de doctorant en IA et journaliste",
  description:
    "Le CV de Maximilien Herr, doctorant en intelligence artificielle et journaliste tech : expériences, enseignement, études, compétences et projets.",
  ogTitle: "CV de Maximilien Herr",
  type: "profile",
});

const sansProtocole = (url: string) => url.replace(/^https:\/\/(www\.)?/, "");

export default async function Cv() {
  const articles = await derniersArticles(ARTICLES);
  const projets = getProjets().slice(0, PROJETS);
  const aujourdhui = new Date().toLocaleDateString("fr-CA", { timeZone: "Europe/Paris" });

  return (
    <>
      <FilAriane
        pages={[
          { nom: "Parcours", href: "/parcours" },
          { nom: "CV", href: pagePath },
        ]}
      />
      <div className={`w ${styles.page}`}>
        <div className={styles.outils}>
          <Link className="lien" href="/parcours">
            Voir mon parcours en détail
          </Link>
          <Imprimer nomDuFichier="CV Maximilien Herr" />
        </div>

        <article className={styles.feuille}>
          <div className={styles.tete}>
            <div>
              <h1>Maximilien Herr</h1>
              <p className={styles.metier}>{METIER[0].toUpperCase() + METIER.slice(1)}</p>
              <p className={styles.presentation}>{insecables(PRESENTATION)}</p>
              <ul className={styles.contacts}>
                <li>
                  <a href={`mailto:${MAIL}`}>{MAIL}</a>
                </li>
                {[LINKEDIN, GITHUB].map((url) => (
                  <li key={url}>
                    <a href={url}>{sansProtocole(url)}</a>
                  </li>
                ))}
              </ul>
            </div>
            <Image
              className={`arche ${styles.arche}`}
              src="/images/2026/marbre/couverture-2.webp"
              alt=""
              width={300}
              height={400}
            />
          </div>

          <div className={styles.corps}>
            <div>
              <Bloc titre="Recherche et ingénierie" postes={INGENIERIE} />
              <Bloc titre="Journalisme" postes={JOURNALISME} />
            </div>
            <div>
              <Bloc titre="Études" postes={ETUDES} />
              <section>
                <h2>Compétences</h2>
                <dl className={styles.competences}>
                  {COMPETENCES.map(([domaine, outils]) => (
                    <div key={domaine}>
                      <dt>{domaine}</dt>
                      <dd>{outils}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section>
                <h2>À côté</h2>
                <p>{A_COTE}</p>
              </section>
            </div>
          </div>

          <div className={styles.recents}>
            <section>
              <h2>Projets récents</h2>
              <ul>
                {projets.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/projets/${p.slug}`}>{insecables(p.nom ?? p.title)}</Link>
                    <p>{insecables(p.resume ?? p.description)}</p>
                    <p className="src">{[p.techno, p.date.slice(0, 4)].filter(Boolean).join(", ")}</p>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2>Derniers articles</h2>
              <ul>
                {articles.map((a) => (
                  <li key={a.url}>
                    <a href={a.url}>{insecables(a.titre)}</a>
                    <p className="src">
                      {a.media}, {jourEnLettres(a.date, true)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <p className={styles.version}>
            Version du {jourEnLettres(aujourdhui, true)}. La dernière est toujours sur{" "}
            <a href={`https://${CANONICAL_HOST}${pagePath}`}>
              {CANONICAL_HOST}
              {pagePath}
            </a>
          </p>
        </article>
      </div>
    </>
  );
}
