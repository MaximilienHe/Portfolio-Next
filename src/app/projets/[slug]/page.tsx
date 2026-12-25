import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilAriane } from "@/components/FilAriane";
import { Questions } from "@/components/Questions";
import prose from "@/components/prose.module.css";
import { VisuelProjet } from "@/components/visuels/VisuelProjet";
import { getEntry, getProjets } from "@/lib/content";
import { renderMdx } from "@/lib/mdx";
import { mdxComponents } from "@/lib/mdxComponents";
import { buildPageMetadata, DEFAULT_OG_IMAGE, getCanonicalUrl, SITE_NAME } from "@/lib/seo";
import styles from "./projet.module.css";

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
    return "/projets";
  }
}

function trouver(slug: string) {
  try {
    return getEntry("projets", slug);
  } catch {
    return notFound();
  }
}

export async function generateStaticParams() {
  return getProjets().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const project = trouver(params.slug);
  const canonical = project.canonical ?? getCanonicalUrl(`/projets/${project.slug}`);
  const title = project.seoTitle ?? project.title;

  return buildPageMetadata({
    path: toCanonicalPath(canonical),
    title,
    description: project.seoDescription ?? project.description,
    ogTitle: `${title} | ${SITE_NAME}`,
    type: "article",
    image: getMetaImage(project.cover),
    keywords: project.tags,
    robots: project.noindex ? { index: false, follow: true } : undefined,
  });
}

export default async function ProjetPage({ params }: { params: { slug: string } }) {
  const project = trouver(params.slug);
  const { content, plan } = await renderMdx(project.body, mdxComponents);
  const canonical = project.canonical ?? getCanonicalUrl(`/projets/${project.slug}`);
  const nom = project.nom ?? project.title;
  const chapo = project.chapo ?? `${project.resume ?? project.description.replace(/\.$/, "")}.`;

  const projets = getProjets();
  const suivant = projets[(projets.findIndex((p) => p.slug === project.slug) + 1) % projets.length];

  const fiche: [string, React.ReactNode][] = [
    ["Mon rôle", project.role],
    ["Cadre", project.role ? undefined : project.cadre],
    ["Période", project.periode],
    ["Technique", project.techno],
    [
      "Code",
      project.code ? (
        <a href={project.code}>
          {project.code.split("/").pop()} sur {project.code.includes("github.com") ? "GitHub" : "GitLab"}
        </a>
      ) : undefined,
    ],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    headline: project.seoTitle ?? project.title,
    description: project.seoDescription ?? project.description,
    datePublished: project.date,
    dateModified: project.updated ?? project.date,
    image: [getMetaImage(project.cover)],
    author: { "@id": "https://maximilienherr.fr#person" },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
  };

  return (
    <>
      <FilAriane
        pages={[
          { nom: "Projets", href: "/projets" },
          { nom, href: `/projets/${project.slug}` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className={`w ${styles.fil}`}>
        <Link href="/projets">Tous les projets</Link>
      </div>
      <div className={`w ${styles.intro}`}>
        <div>
          <h1 className="h1">{nom}</h1>
          <p className={styles.chapo}>{chapo}</p>
        </div>
        <dl className={styles.fiche}>
          {fiche
            .filter(([, valeur]) => valeur)
            .map(([libelle, valeur]) => (
              <div key={libelle}>
                <dt>{libelle}</dt>
                <dd>{valeur}</dd>
              </div>
            ))}
        </dl>
      </div>

      <div className={styles.scene}>
        <div>
          <VisuelProjet
            visuel={project.visuel ?? project.cover ?? "/images/2026/marbre/couverture-2.webp"}
            nom={nom}
            id="fiche"
            prioritaire
          />
        </div>
      </div>

      <div className={`w ${styles.lecture}`}>
        {plan.length ? (
          <nav className={styles.plan} aria-label="Dans cette page">
            {plan.map(({ id, texte }) => (
              <a key={id} href={`#${id}`}>
                {texte}
              </a>
            ))}
          </nav>
        ) : (
          <div />
        )}
        <div>
          <article className={prose.prose}>{content}</article>
          <Questions faq={project.faq} />
        </div>
      </div>

      <div className={styles.suite}>
        <Link className="w" href={`/projets/${suivant.slug}`}>
          <h2>Projet suivant&nbsp;: {suivant.nom ?? suivant.title}</h2>
          <span>{suivant.resume ?? suivant.description}</span>
        </Link>
      </div>
    </>
  );
}
