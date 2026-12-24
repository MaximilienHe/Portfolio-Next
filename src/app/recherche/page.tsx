import type { Metadata } from "next";
import Link from "next/link";
import { LigneArticle } from "@/components/LigneArticle";
import { MENU, MENU_BAS } from "@/data/site";
import { tousLesArticles } from "@/lib/articles";
import { articleCorrespond, correspond, enMots } from "@/lib/articles/texte";
import { getAllEntries, getProjets } from "@/lib/content";
import { getCanonicalUrl } from "@/lib/seo";
import styles from "./recherche.module.css";

export const metadata: Metadata = {
  title: "Recherche",
  description: "Chercher dans les projets, les articles et les pages du site de Maximilien Herr.",
  alternates: { canonical: getCanonicalUrl("/recherche") },
  robots: { index: false, follow: true },
};

const ARTICLES_MAX = 60;

type Resultat = { href: string; nom: string; texte: string };

export default async function Recherche({ searchParams }: { searchParams: { q?: string | string[] } }) {
  const q = String(searchParams.q ?? "").slice(0, 100);
  const mots = enMots(q);

  const projets: Resultat[] = getProjets()
    .filter((p) => correspond(mots, p.title, p.nom ?? "", p.resume ?? "", p.techno ?? "", (p.tags ?? []).join(" ")))
    .map((p) => ({ href: `/projets/${p.slug}`, nom: p.nom ?? p.title, texte: p.resume ?? p.description }));
  const billets: Resultat[] = getAllEntries("blog")
    .filter((b) => !b.noindex && correspond(mots, b.title, b.description, (b.tags ?? []).join(" ")))
    .map((b) => ({ href: `/blog/${b.slug}`, nom: b.title, texte: b.description }));
  const pages: Resultat[] = [...MENU.map((p) => ({ ...p, texte: p.detail })), ...MENU_BAS.map((p) => ({ ...p, texte: "" }))]
    .filter((p) => p.href !== "/recherche" && correspond(mots, p.nom, p.texte));
  const articles = (await tousLesArticles()).filter((a) => articleCorrespond(a, mots));

  const total = projets.length + billets.length + pages.length + articles.length;

  return (
    <div className={`w ${styles.page}`}>
      <h1 className="h1">Recherche</h1>
      <form action="/recherche" role="search">
        <label htmlFor="q">Un projet, un produit, une marque</label>
        <div>
          <input id="q" name="q" type="search" defaultValue={q} autoComplete="off" />
          <button type="submit" className="bt brun">
            Chercher
          </button>
        </div>
      </form>

      {mots.length ? (
        <p className={styles.compte} role="status">
          {total ? `${total} résultat${total > 1 ? "s" : ""}` : "Aucun résultat"} pour «&nbsp;{q}&nbsp;»
        </p>
      ) : null}
      {mots.length && !total ? <p>Essayez un mot plus court, une marque ou un langage.</p> : null}

      {mots.length ? (
        <>
          <Groupe titre="Pages" resultats={pages} />
          <Groupe titre="Projets" resultats={projets} />
          <Groupe titre="Blog" resultats={billets} />
          {articles.length ? (
            <section className={styles.groupe}>
              <h2>Articles</h2>
              <div>
                {articles.slice(0, ARTICLES_MAX).map((a) => (
                  <LigneArticle key={a.url} article={a} annee />
                ))}
                {articles.length > ARTICLES_MAX ? (
                  <p className={styles.reste}>
                    Seuls les {ARTICLES_MAX} plus récents sont affichés. Précisez la recherche pour
                    trouver les autres.
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function Groupe({ titre, resultats }: { titre: string; resultats: Resultat[] }) {
  if (!resultats.length) return null;
  return (
    <section className={styles.groupe}>
      <h2>{titre}</h2>
      <div>
        {resultats.map((r) => (
          <Link key={r.href} href={r.href}>
            <h3>{r.nom}</h3>
            <p>{r.texte}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
