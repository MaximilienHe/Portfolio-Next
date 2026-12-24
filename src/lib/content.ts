// src/lib/content.ts
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type ContentType = "blog" | "projets";

const CONTENT_DIR = path.join(process.cwd(), "content");

export type EntryMeta = {
  slug: string;
  title: string;
  description: string;
  seoTitle?: string;
  seoDescription?: string;
  date: string;
  updated?: string;
  tags?: string[];
  cover?: string;
  canonical?: string;
  faq?: Array<{ question: string; answer: string }>;
  logos?: string[];
  priority?: number;
  draft?: boolean;
  noindex?: boolean;

  // --- Fiches projet ---
  /** Nom court affiché partout, sans la partie technique du titre. */
  nom?: string;
  /** Une phrase courte, sans point final. */
  resume?: string;
  /** Phrase d'ouverture de la fiche, si `resume` ne suffit pas. */
  chapo?: string;
  techno?: string;
  /** web, objet, jeu ou algo : voir src/data/categories.ts. */
  categorie?: string;
  role?: string;
  cadre?: string;
  periode?: string;
  /** Adresse du dépôt public. */
  code?: string;
  /** Petite image de la liste, 360 × 240. */
  vignette?: string;
  /** Grand visuel : led, echiquier, slack, ou le chemin d'une image. */
  visuel?: string;
  /** Place dans le défilé de la page Projets, à partir de 1. */
  vedette?: number;
};

export type Entry = EntryMeta & { body: string };

function dirFor(type: ContentType) {
  return path.join(CONTENT_DIR, type);
}

const texte = (valeur: unknown) => (valeur ? String(valeur) : undefined);
const nombre = (valeur: unknown) => {
  const n = valeur === undefined ? Number.NaN : Number(valeur);
  return Number.isNaN(n) ? undefined : n;
};

function readMeta(slug: string, data: Record<string, unknown>): EntryMeta {
  const faq = Array.isArray(data.faq)
    ? data.faq
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const question = String((item as Record<string, unknown>).question ?? "").trim();
          const answer = String((item as Record<string, unknown>).answer ?? "").trim();
          if (!question || !answer) return null;
          return { question, answer };
        })
        .filter((item): item is { question: string; answer: string } => Boolean(item))
    : undefined;

  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    seoTitle: texte(data.seoTitle),
    seoDescription: texte(data.seoDescription),
    date: String(data.date ?? ""),
    updated: texte(data.updated),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : undefined,
    cover: texte(data.cover),
    canonical: texte(data.canonical),
    faq,
    logos: Array.isArray(data.logos) ? data.logos.map(String) : undefined,
    priority: nombre(data.priority),
    draft: Boolean(data.draft ?? false),
    noindex: Boolean(data.noindex ?? false),
    nom: texte(data.nom),
    resume: texte(data.resume),
    chapo: texte(data.chapo),
    techno: texte(data.techno),
    categorie: texte(data.categorie),
    role: texte(data.role),
    cadre: texte(data.cadre),
    periode: texte(data.periode),
    code: texte(data.code),
    vignette: texte(data.vignette),
    visuel: texte(data.visuel),
    vedette: nombre(data.vedette),
  };
}

export function getAllEntries(type: ContentType): EntryMeta[] {
  const files = fs.readdirSync(dirFor(type)).filter((f) => f.endsWith(".mdx"));
  const entries = files.map((file) => {
    const raw = fs.readFileSync(path.join(dirFor(type), file), "utf8");
    return readMeta(file.replace(/\.mdx$/, ""), matter(raw).data);
  });

  return entries
    .filter((e) => !e.draft)
    .sort((a, b) => {
      const priorityA = a.priority ?? Number.POSITIVE_INFINITY;
      const priorityB = b.priority ?? Number.POSITIVE_INFINITY;
      if (priorityA !== priorityB) return priorityA - priorityB;

      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      const safeDateA = Number.isFinite(dateA) ? dateA : 0;
      const safeDateB = Number.isFinite(dateB) ? dateB : 0;
      if (safeDateA !== safeDateB) return safeDateB - safeDateA;

      return a.slug.localeCompare(b.slug);
    });
}

export function getEntry(type: ContentType, slug: string): Entry {
  const raw = fs.readFileSync(path.join(dirFor(type), `${slug}.mdx`), "utf8");
  const { data, content } = matter(raw);
  return { ...readMeta(slug, data), body: content };
}

/** Les projets du plus récent au plus ancien, le premier à la une en tête de son année. */
export function getProjets(): EntryMeta[] {
  const rang = (p: EntryMeta) => (p.vedette === 1 ? `${p.date.slice(0, 4)}-99` : p.date);
  return getAllEntries("projets").sort((a, b) => rang(b).localeCompare(rang(a)));
}
