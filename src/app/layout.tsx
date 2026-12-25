// src/app/layout.tsx
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/common/header";
import Footer from "@/common/footer";
import { MENU, MENU_BAS, PROFILS } from "@/data/site";
import { DEFAULT_OG_IMAGE, getCanonicalUrl, SITE_URL } from "@/lib/seo";

// Polices servies par le site lui-même : aucune requête vers l'extérieur,
// ni pendant la construction de l'image Docker, ni chez le visiteur.
const texte = localFont({
  src: "../assets/fonts/SchibstedGrotesk-Variable.woff2",
  weight: "400 900",
  variable: "--font-texte",
  display: "swap",
});

const titre = localFont({
  src: "../assets/fonts/YoungSerif-Regular.woff2",
  weight: "400",
  variable: "--font-titre",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Maximilien Herr, doctorant en IA et journaliste tech",
    template: "%s | Maximilien Herr",
  },
  description:
    "Maximilien Herr prépare une thèse en intelligence artificielle à Clermont-Ferrand et écrit sur la tech pour Le Café du Geek, DroidSoft, Frandroid et Hardware & Co.",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Maximilien Herr",
    locale: "fr_FR",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Maximilien Herr, doctorant en IA et journaliste tech",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [DEFAULT_OG_IMAGE],
  },
  alternates: { canonical: "/" },
  // Les icônes sont prises automatiquement depuis :
  //   - public/favicon.ico (legacy /favicon.ico)
  //   - src/app/icon.png   → <link rel="icon">
  //   - src/app/apple-icon.png → <link rel="apple-touch-icon">
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Maximilien Herr",
  url: SITE_URL,
  "@id": "https://maximilienherr.fr#person",
  image: "https://maximilienherr.fr/photo.jpg",
  jobTitle: ["Doctorant en intelligence artificielle", "Journaliste tech"],
  worksFor: {
    "@type": "Organization",
    name: "Smartfluence",
  },
  affiliation: [
    { "@type": "ResearchOrganization", name: "LIMOS" },
    { "@type": "ResearchOrganization", name: "CleRMa" },
  ],
  alumniOf: [
    {
      "@type": "EducationalOrganization",
      name: "ISIMA - Clermont Auvergne INP",
    },
    {
      "@type": "EducationalOrganization",
      name: "IUT du Puy-en-Velay, Université Clermont-Auvergne",
    },
  ],
  knowsAbout: [
    "intelligence artificielle",
    "IA explicable",
    "machine learning",
    "journalisme tech",
    "développement web",
    "Python",
    "Next.js",
  ],
  sameAs: PROFILS,
};

const siteNavigationSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: [{ href: "/", nom: "Accueil" }, ...MENU, ...MENU_BAS.slice(0, 1)].map(
    ({ href, nom }, i) => ({
      "@type": "SiteNavigationElement",
      position: i + 1,
      name: nom,
      url: getCanonicalUrl(href),
    }),
  ),
};

const webSiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: SITE_URL,
  name: "Maximilien Herr",
  inLanguage: "fr-FR",
  description: "Le site de Maximilien Herr, doctorant en IA et journaliste tech.",
  about: {
    "@id": "https://maximilienherr.fr#person",
  },
  author: {
    "@id": "https://maximilienherr.fr#person",
  },
  hasPart: siteNavigationSchema.itemListElement.map((item) => ({
    "@type": "WebPage",
    url: item.url,
    name: item.name,
  })),
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://maximilienherr.fr/recherche?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${texte.variable} ${titre.variable}`}>
      <body>
        <a className="bt brun evite" href="#contenu">
          Aller au contenu
        </a>
        <Header />
        <main id="contenu">{children}</main>
        <Footer annee={new Date().getFullYear()} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteNavigationSchema),
          }}
        />
      </body>
    </html>
  );
}
