import type { Metadata } from "next";
import Image from "next/image";
import { FilAriane } from "@/components/FilAriane";
import { A_LIRE_DABORD } from "@/data/alaune";
import { tousLesArticles } from "@/lib/articles";
import { buildPageMetadata, getCanonicalUrl } from "@/lib/seo";
import { insecables } from "@/lib/typo";
import { ListeArticles } from "./_components/ListeArticles";
import styles from "./articles.module.css";

export const revalidate = 600;

const pagePath = "/articles";
const pageUrl = getCanonicalUrl(pagePath);
const fullTitle = "Articles de Maximilien Herr : tests, actus et reportages tech";
const pageDescription =
  "Tests de produits, actus et reportages de Maximilien Herr, publiés depuis 2020 dans Le Café du Geek, DroidSoft et Frandroid.";

export const metadata: Metadata = buildPageMetadata({
  path: pagePath,
  title: "Articles tech, tests et reportages",
  description: pageDescription,
  ogTitle: fullTitle,
});

/** Les mois écrits dans la page ; les autres arrivent quand on les demande. */
const MOIS_AFFICHES = 3;

export default async function ArticlesPage() {
  const articles = await tousLesArticles();
  const mois = [...new Set(articles.map((a) => a.date.slice(0, 7)))];
  const premiers = articles.filter((a) => mois.slice(0, MOIS_AFFICHES).includes(a.date.slice(0, 7)));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: fullTitle,
    description: pageDescription,
    url: pageUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.slice(0, 12).map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Article",
          headline: article.titre,
          url: article.url,
          datePublished: article.date,
          author: { "@id": "https://maximilienherr.fr#person" },
          publisher: { "@type": "Organization", name: article.media },
        },
      })),
    },
  };

  return (
    <>
      <FilAriane pages={[{ nom: "Articles", href: pagePath }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ListeArticles premiers={premiers} total={articles.length}>
        <section className={styles.choix} aria-labelledby="a-lire">
          <div className="w">
            <h2 id="a-lire">À lire d’abord</h2>
            <div>
              {A_LIRE_DABORD.map((a, i) => (
                <a key={a.url} href={a.url}>
                  <Image
                    src={a.image}
                    alt={a.description}
                    width={960}
                    height={540}
                    sizes="(max-width: 700px) 95vw, 390px"
                    priority={i === 0}
                  />
                  <h3>{insecables(a.titre)}</h3>
                  <p>{a.mention}</p>
                </a>
              ))}
            </div>
          </div>
        </section>
      </ListeArticles>
    </>
  );
}
