import type { Metadata } from "next";
import { FilAriane } from "@/components/FilAriane";
import { VisuelProjet } from "@/components/visuels/VisuelProjet";
import { getProjets } from "@/lib/content";
import { buildPageMetadata, getCanonicalUrl } from "@/lib/seo";
import { ListeProjets } from "./_components/ListeProjets";
import { Vitrine } from "./_components/Vitrine";
import styles from "./projets.module.css";

const pagePath = "/projets";
const pageUrl = getCanonicalUrl(pagePath);
const fullTitle = "Projets de Maximilien Herr : web, IA, objets connectés et jeux";
const pageDescription =
  "Les projets de Maximilien Herr depuis 2021 : outils web utilisés tous les jours, agent d’échecs entraîné par renforcement, panneau LED de tram, applications Android et travaux d’école.";

export const metadata: Metadata = buildPageMetadata({
  path: pagePath,
  title: "Projets",
  description: pageDescription,
  ogTitle: fullTitle,
});

const FONDS = ["couverture-2", "couverture-3", "slack", "couverture"];

export default function Projets() {
  const projets = getProjets();
  const vedettes = projets
    .filter((p) => p.vedette)
    .sort((a, b) => (a.vedette ?? 0) - (b.vedette ?? 0));

  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: fullTitle,
    description: pageDescription,
    url: pageUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: projets.length,
      itemListElement: projets.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "CreativeWork",
          name: project.seoTitle ?? project.title,
          description: project.seoDescription ?? project.description,
          url: getCanonicalUrl(`/projets/${project.slug}`),
        },
      })),
    },
  };

  return (
    <>
      <FilAriane pages={[{ nom: "Projets", href: pagePath }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }}
      />
      <div className={`w ${styles.tete}`}>
        <h1 className="h1">Projets</h1>
        <p>
          {projets.length} réalisations depuis 2021&nbsp;: des outils utilisés tous les jours, des
          jeux et des travaux d’école.
        </p>
      </div>
      <Vitrine
        projets={vedettes.map((p, i) => ({
          slug: p.slug,
          nom: PRESENTATIONS[p.slug]?.nom ?? p.nom ?? p.title,
          texte: PRESENTATIONS[p.slug]?.texte ?? p.description,
          fond: `/images/2026/marbre/${FONDS[i % FONDS.length]}.webp`,
          visuel: (
            <VisuelProjet
              visuel={p.visuel ?? ""}
              nom={p.nom ?? p.title}
              id={`vitrine-${p.slug}`}
              className={styles.capture}
            />
          ),
        }))}
      />
      <ListeProjets
        projets={projets.map((p) => ({
          slug: p.slug,
          annee: p.date.slice(0, 4),
          nom: p.nom ?? p.title,
          resume: p.resume ?? p.description,
          techno: p.techno ?? "",
          categorie: p.categorie ?? "",
          vignette: p.vignette ?? p.cover ?? "",
        }))}
      />
    </>
  );
}

/** Textes du défilé, un peu plus longs que ceux de la liste. */
const PRESENTATIONS: Record<string, { nom: string; texte: string }> = {
  "t2c-screen": {
    nom: "T2C-Screen",
    texte:
      "Les prochains trams de Clermont-Ferrand, en direct sur un panneau LED, un widget Android et le web. Une seule API sert les trois.",
  },
  "chess-obscur-web": {
    nom: "Chess Obscur",
    texte:
      "Une variante d’échecs avec parades et captures au hasard, jouable en ligne contre un agent que j’ai entraîné.",
  },
  "slack-bot-lcdg": {
    nom: "Slack Bot LCDG",
    texte:
      "Le bot qui suit les marques et les produits testés par la rédaction du Café du Geek. Il tourne en production.",
  },
  "droidsoft-app": {
    nom: "DroidSoft App",
    texte:
      "Le média DroidSoft dans une application Android, avec un thème sombre pour les écrans OLED.",
  },
};
