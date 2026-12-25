import type { Metadata } from "next";
import { FilAriane } from "@/components/FilAriane";
import { LINKEDIN, MAIL, PROFILS } from "@/data/site";
import { buildPageMetadata, getCanonicalUrl } from "@/lib/seo";
import styles from "./contact.module.css";

const pagePath = "/contact";
const pageUrl = getCanonicalUrl(pagePath);
const fullTitle = "Contacter Maximilien Herr";
const pageDescription =
  "Écrire à Maximilien Herr, journaliste tech et doctorant en IA à Clermont-Ferrand : une nouveauté à montrer, un sujet, une question sur un projet ou sur la recherche.";

export const metadata: Metadata = buildPageMetadata({
  path: pagePath,
  title: "Contact",
  description: pageDescription,
  ogTitle: fullTitle,
});

/** Ouvre un mail avec l'objet déjà rempli. */
const ecrire = (sujet: string) => `mailto:${MAIL}?subject=${encodeURIComponent(sujet)}`;

export default function Contact() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: fullTitle,
    url: pageUrl,
    description: pageDescription,
    mainEntity: {
      "@type": "Person",
      "@id": "https://maximilienherr.fr#person",
      name: "Maximilien Herr",
      url: getCanonicalUrl("/"),
      email: MAIL,
      sameAs: PROFILS,
    },
  };

  return (
    <>
      <FilAriane pages={[{ nom: "Contact", href: pagePath }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className={`w ${styles.tete}`}>
        <h1 className="h1">M’écrire</h1>
        <div>
          <p>
            Je préfère prévenir, je suis un blablateur invétéré&nbsp;: écrivez-moi deux lignes, et il
            y a de bonnes chances que je réponde en dix. Ça tombe bien, les discussions qui partent
            d’un détail et finissent tout à fait ailleurs sont souvent mes préférées.
          </p>
          <p>
            Je suis à Clermont-Ferrand. Le plus simple reste le mail,{" "}
            <a href={`mailto:${MAIL}`}>{MAIL}</a>, mais je suis aussi sur <a href={LINKEDIN}>LinkedIn</a>
            , où je raconte ce qui ne rentre pas dans un article.
          </p>
        </div>
      </div>
      <div className={styles.deux}>
        <section className={`${styles.cote} ${styles.journalisme}`}>
          <div className={`arche ${styles.arche}`} />
          <h2>Côté journalisme</h2>
          <p>
            J’écris pour Le Café du Geek, DroidSoft et Frandroid. Si vous travaillez pour une marque
            ou une agence, montrez-moi ce que vous préparez&nbsp;: un produit, une annonce, un
            événement, une visite. Glissez juste dans votre mail le média auquel vous pensez, la date
            d’embargo s’il y en a une, et si le produit est prêté ou laissé. Ça nous évitera trois
            allers-retours.
          </p>
          <p>
            Un prêt ne garantit qu’une chose, un test honnête. Et si je ne suis pas la bonne personne
            pour en parler, je vous le dirai aussi.
          </p>
          <p>
            Vous êtes d’une rédaction&nbsp;? Je suis pigiste, donc si un sujet vous fait penser à moi,
            qu’il parle d’IA, de composants, d’écrans ou d’Android, on peut en discuter.
          </p>
          <a className="bt brun" href={ecrire("Depuis votre site, côté journalisme")}>
            Écrire au journaliste
          </a>
        </section>
        <section className={`${styles.cote} ${styles.recherche}`}>
          <div className={`arche ${styles.arche}`} />
          <h2>Côté recherche et code</h2>
          <p>
            L’IA explicable, ma thèse, l’un des projets de ce site, une architecture de données qui
            grince, un agent qui n’apprend rien&nbsp;: tout ça m’intéresse, et je réponds volontiers
            aux questions, même les très précises.
          </p>
          <p>
            Vous êtes étudiant et vous hésitez entre une alternance, une école d’ingénieurs et une
            thèse&nbsp;? Je suis passé par les trois, je peux vous raconter comment ça se vit de
            l’intérieur.
          </p>
          <p>
            Je ne cherche pas de poste et je ne prends pas de mission freelance. Pour un échange, un
            café à Clermont ou une collaboration de recherche, en revanche, je suis partant.
          </p>
          <a className="bt" href={ecrire("Depuis votre site, côté recherche et code")}>
            Écrire au doctorant
          </a>
        </section>
      </div>
    </>
  );
}
