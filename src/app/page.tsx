import Image from "next/image";
import Link from "next/link";
import { VisuelProjet } from "@/components/visuels/VisuelProjet";
import { GRAND_ARTICLE, PROJETS_ACCUEIL } from "@/data/alaune";
import { LINKEDIN } from "@/data/site";
import { tousLesArticles } from "@/lib/articles";
import { cleUrl } from "@/lib/articles/texte";
import { MEDIAS, TYPES } from "@/lib/articles/types";
import { getProjets } from "@/lib/content";
import { insecables } from "@/lib/typo";
import styles from "./accueil.module.css";

export const revalidate = 600;

const profilePageSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: "Maximilien Herr, doctorant en IA et journaliste tech",
  url: "https://maximilienherr.fr",
  mainEntity: { "@id": "https://maximilienherr.fr#person" },
  dateCreated: "2023-01-01T00:00:00Z",
  dateModified: "2026-12-24T00:00:00Z",
};

export default async function Accueil() {
  // Les quatre derniers articles illustrés, sans les bons plans, qui vieillissent vite.
  const derniers = (await tousLesArticles())
    .filter(
      (a) => a.image && a.type !== "bon-plan" && a.type !== "guide" && cleUrl(a.url) !== cleUrl(GRAND_ARTICLE.url),
    )
    .slice(0, 4);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageSchema) }}
      />

      <section className={styles.couverture}>
        <Image
          src="/images/2026/marbre/couverture.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.marbre}
        />
        <div className="w">
          <div className={styles.etiquette}>
            <h1>Maximilien Herr, doctorant en IA et journaliste tech</h1>
            <p>
              Je prépare une thèse à Clermont-Ferrand, entre l’université et Smartfluence. J’écris
              aussi pour Le Café du Geek, DroidSoft, Frandroid et Hardware&nbsp;&amp;&nbsp;Co.
            </p>
            <a className="bt" href={LINKEDIN}>
              Discuter sur LinkedIn
            </a>
          </div>
        </div>
      </section>

      <section className={styles.portes} aria-label="Deux métiers">
        <div className={`${styles.porte} ${styles.chercheur}`}>
          <div className={`arche ${styles.arche}`} />
          <div>
            <h2>Le chercheur</h2>
            <p>
              Je travaille sur l’IA explicable&nbsp;: des modèles qui recommandent un créateur à une
              marque, et qui savent dire pourquoi. Avec le LIMOS, le CleRMa et Smartfluence, où je
              suis depuis 2023.
            </p>
          </div>
          <ul>
            <li>
              <Link href="/projets">
                Mes projets <span>{getProjets().length} réalisations</span>
              </Link>
            </li>
            <li>
              <Link href="/cv">
                Mon parcours <span>thèse, études, CV</span>
              </Link>
            </li>
          </ul>
        </div>
        <div className={`${styles.porte} ${styles.journaliste}`}>
          <div className={`arche ${styles.arche}`} />
          <div>
            <h2>Le journaliste</h2>
            <p>
              Tests, actus et salons depuis 2020. J’ai couvert VivaTech à Paris, l’IFA à Berlin, la
              Gamescom à Cologne et, en septembre, le Snapdragon Summit à Hawaï.
            </p>
          </div>
          <ul>
            <li>
              <Link href="/articles">
                Mes articles <span>{MEDIAS.length} médias</span>
              </Link>
            </li>
            <li>
              <Link href="/contact">
                Me proposer un produit <span>marques, agences RP</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className={`w ${styles.section}`}>
        <div className={styles.entete}>
          <h2>Mes articles</h2>
          <Link className="lien" href="/articles">
            Tous mes articles
          </Link>
        </div>
        <div className={styles.articles}>
          <a className={styles.grand} href={GRAND_ARTICLE.url}>
            <Image
              src={GRAND_ARTICLE.image}
              alt={GRAND_ARTICLE.description}
              width={1400}
              height={788}
              sizes="(max-width: 980px) 95vw, 580px"
            />
            <h3>{insecables(GRAND_ARTICLE.titre)}</h3>
            <p>{GRAND_ARTICLE.texte}</p>
            <p className="src">{GRAND_ARTICLE.mention}</p>
          </a>
          <div className={styles.petits}>
            {derniers.map((a) => (
              <a key={a.url} href={a.url}>
                <div>
                  <p className="src">
                    {TYPES[a.type]}, {a.media}
                  </p>
                  <h3>{insecables(a.titre)}</h3>
                </div>
                <Image src={a.image as string} alt="" width={148} height={100} />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.projets}>
        <div className={`w ${styles.section}`}>
          <div className={styles.entete}>
            <h2>Mes projets</h2>
            <Link className="lien" href="/projets">
              Tous les projets
            </Link>
          </div>
          <div className={styles.trois}>
            {PROJETS_ACCUEIL.map((p) => (
              <Link key={p.slug} href={`/projets/${p.slug}`}>
                <div
                  className={styles.vue}
                  style={{ backgroundImage: `url(/images/2026/marbre/${p.fond}.webp)` }}
                >
                  <VisuelProjet visuel={p.visuel} nom={p.nom} id={`accueil-${p.slug}`} />
                </div>
                <h3>{p.nom}</h3>
                <p>{p.texte}</p>
                <p className="src">{p.mention}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
