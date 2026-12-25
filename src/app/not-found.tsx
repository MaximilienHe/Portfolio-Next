import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page introuvable",
  description: "Cette page n’existe pas ou plus sur le site de Maximilien Herr.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="w" style={{ paddingTop: 72, paddingBottom: 120 }}>
      <h1 className="h1">Page introuvable</h1>
      <p style={{ margin: "18px 0 32px", fontSize: 20, maxWidth: 560 }}>
        L’adresse a changé ou n’a jamais existé. Mes <Link href="/projets">projets</Link>, mes{" "}
        <Link href="/articles">articles</Link> et mon <Link href="/parcours">parcours</Link> sont toujours
        là.
      </p>
      <Link href="/recherche" className="bt brun">
        Chercher sur le site
      </Link>
    </div>
  );
}
