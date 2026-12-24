import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllEntries } from "@/lib/content";
import { FilAriane } from "@/components/FilAriane";
import { jourEnLettres } from "@/lib/articles/texte";
import { buildPageMetadata, getCanonicalUrl } from "@/lib/seo";
import styles from "./blog.module.css";

const pagePath = "/blog";
const pageUrl = getCanonicalUrl(pagePath);
const pageTitle = "Blog";
const fullTitle = "Blog | Maximilien Herr";
const pageDescription = "Notes techniques, retours d'expérience et analyses produit.";

const billets = () => getAllEntries("blog").filter((post) => !post.noindex);

export const metadata: Metadata = buildPageMetadata({
  path: pagePath,
  title: pageTitle,
  description: pageDescription,
  ogTitle: fullTitle,
  keywords: ["blog", "retours d'expérience", "articles techniques", "tech"],
  // Rien à montrer aux moteurs de recherche tant que le blog est vide.
  robots: billets().length ? undefined : { index: false, follow: true },
  extraAlternates: {
    types: { "application/rss+xml": `${pageUrl}/rss.xml` },
  },
});

export default function BlogIndex() {
  const posts = billets();
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: fullTitle,
    url: pageUrl,
    description: pageDescription,
    blogPost: posts.slice(0, 10).map((post) => ({
      "@type": "BlogPosting",
      headline: post.seoTitle ?? post.title,
      description: post.seoDescription ?? post.description,
      url: getCanonicalUrl(`/blog/${post.slug}`),
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": getCanonicalUrl(`/blog/${post.slug}`),
      },
    })),
  };

  return (
    <>
      <FilAriane pages={[{ nom: "Blog", href: pagePath }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      <div className={`w ${styles.tete}`}>
        <h1 className="h1">Blog</h1>
        <p>Des retours d’expérience sur mes projets et les choix techniques derrière.</p>
      </div>
      <div className={`w ${styles.billets}`}>
        {posts.length ? (
          posts.map((p, i) => (
            <Link key={p.slug} href={`/blog/${p.slug}`}>
              {p.cover ? (
                <Image
                  src={p.cover}
                  alt=""
                  width={640}
                  height={360}
                  sizes="(max-width: 700px) 95vw, 390px"
                  priority={i === 0}
                />
              ) : null}
              <p className="src">{jourEnLettres(p.date.slice(0, 10), true)}</p>
              <h2>{p.seoTitle ?? p.title}</h2>
              <p>{p.seoDescription ?? p.description}</p>
            </Link>
          ))
        ) : (
          <p>
            Aucun billet pour le moment. En attendant, l’étude de cas de{" "}
            <Link href="/projets/t2c-screen">T2C-Screen</Link> raconte un projet de bout en bout.
          </p>
        )}
      </div>
    </>
  );
}
