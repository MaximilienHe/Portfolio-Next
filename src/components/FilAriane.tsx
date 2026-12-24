import { getCanonicalUrl } from "@/lib/seo";

/** Le fil d'Ariane, pour les moteurs de recherche. À l'écran, le menu suffit. */
export function FilAriane({ pages }: { pages: { nom: string; href: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ nom: "Accueil", href: "/" }, ...pages].map(({ nom, href }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: nom,
      item: getCanonicalUrl(href),
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
