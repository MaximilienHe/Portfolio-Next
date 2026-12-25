import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllEntries, getEntry } from "@/lib/content";
import { renderMdx } from "@/lib/mdx";
import { mdxComponents } from "@/lib/mdxComponents";
import { FilAriane } from "@/components/FilAriane";
import { Questions } from "@/components/Questions";
import prose from "@/components/prose.module.css";
import { jourEnLettres } from "@/lib/articles/texte";
import { buildPageMetadata, DEFAULT_OG_IMAGE, getCanonicalUrl, SITE_NAME } from "@/lib/seo";
import styles from "../blog.module.css";

function getMetaImage(url: string | undefined): string {
  if (!url) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(url)) return url;
  return getCanonicalUrl(url);
}

function toCanonicalPath(canonicalUrl: string): string {
  try {
    const parsed = new URL(canonicalUrl);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "/blog";
  }
}

export async function generateStaticParams() {
  return getAllEntries("blog").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  { params }: { params: { slug: string } },
): Promise<Metadata> {
  try {
    const post = getEntry("blog", params.slug);
    const canonical = post.canonical ?? getCanonicalUrl(`/blog/${post.slug}`);
    const title = post.seoTitle ?? post.title;
    const description = post.seoDescription ?? post.description;

    return buildPageMetadata({
      path: toCanonicalPath(canonical),
      title,
      description,
      ogTitle: `${title} | ${SITE_NAME}`,
      type: "article",
      image: getMetaImage(post.cover),
      keywords: post.tags,
      robots: post.noindex ? { index: false, follow: true } : undefined,
    });
  } catch {
    return {};
  }
}

export default async function BlogPost({ params }: { params: { slug: string } }) {
  let post;
  try {
    post = getEntry("blog", params.slug);
  } catch {
    notFound();
  }

  const { content } = await renderMdx(post.body, mdxComponents);
  const canonical = post.canonical ?? getCanonicalUrl(`/blog/${post.slug}`);
  const metaImage = getMetaImage(post.cover);
  const title = post.seoTitle ?? post.title;
  const description = post.seoDescription ?? post.description;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    image: [metaImage],
    author: { "@type": "Person", name: "Maximilien Herr", url: getCanonicalUrl("/") },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
  };

  return (
    <>
      <FilAriane
        pages={[
          { nom: "Blog", href: "/blog" },
          { nom: title, href: `/blog/${post.slug}` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className={`w ${styles.billet}`}>
        <Link href="/blog">Tous les billets</Link>
        <h1 className="h1">{title}</h1>
        <p className="muet">{jourEnLettres((post.updated ?? post.date).slice(0, 10), true)}</p>
        {post.cover ? (
          <Image
            src={post.cover}
            alt=""
            width={1200}
            height={675}
            sizes="(max-width: 760px) 95vw, 680px"
            priority
          />
        ) : null}
        <article className={prose.prose}>{content}</article>
        <Questions faq={post.faq} />
      </div>
    </>
  );
}
