import type { Metadata } from "next";
import { FilAriane } from "@/components/FilAriane";
import { LINKEDIN, MAIL, PROFILS } from "@/data/site";
import { buildPageMetadata, getCanonicalUrl } from "@/lib/seo";
import styles from "./contact.module.css";

const pagePath = "/contact";
const pageUrl = getCanonicalUrl(pagePath);
const fullTitle = "Contacter Maximilien Herr";
const pageDescription =
  "Proposer un produit à tester, commander un article ou poser une question technique à Maximilien Herr, journaliste tech et doctorant en IA à Clermont-Ferrand.";

export const metadata: Metadata = buildPageMetadata({
  path: pagePath,
  title: "Contact",
  description: pageDescription,
  ogTitle: fullTitle,
});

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
        <p>
          Je suis à Clermont-Ferrand. Le plus simple reste le mail&nbsp;:{" "}
          <a href={`mailto:${MAIL}`}>{MAIL}</a>, ou <a href={LINKEDIN}>LinkedIn</a>.
        </p>
      </div>
      <div className={styles.deux}>
        <section className={`${styles.cote} ${styles.produit}`}>
          <div className={`arche ${styles.arche}`} />
          <h2>Un produit à tester, un article à commander</h2>
          <p>Pour aller vite, indiquez&nbsp;:</p>
          <ul>
            <li>le produit et le média visé</li>
            <li>la date de fin d’embargo, s’il y en a une</li>
            <li>si le produit est prêté ou laissé</li>
          </ul>
          <a className="bt brun" href={ecrire("Proposition de test")}>
            Proposer un test par mail
          </a>
        </section>
        <section className={`${styles.cote} ${styles.technique}`}>
          <div className={`arche ${styles.arche}`} />
          <h2>Un sujet technique</h2>
          <p>
            Architecture data, performance, SEO technique, ou un retour d’expérience sur l’un de mes
            projets. Je ne prends pas de mission freelance, mais j’échange volontiers.
          </p>
          <a className="bt" href={ecrire("Question technique")}>
            Poser une question par mail
          </a>
        </section>
      </div>
    </>
  );
}
