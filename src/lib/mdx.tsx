// src/lib/mdx.tsx
import type { ComponentType } from "react";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

export type Titre = { id: string; texte: string };

type Noeud = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: { id?: unknown };
  children?: Noeud[];
};

const lireTexte = (noeud: Noeud): string =>
  noeud.value ?? (noeud.children ?? []).map(lireTexte).join("");

/**
 * Transforme un texte MDX en page, et relève ses grands titres pour le sommaire.
 * Le premier « # Titre » est retiré : la page affiche déjà le sien.
 */
export async function renderMdx(
  source: string,
  components?: Record<string, ComponentType<any>>,
) {
  const plan: Titre[] = [];
  const releverTitres = () => (arbre: Noeud) => {
    for (const noeud of arbre.children ?? []) {
      if (noeud.tagName === "h2" && noeud.properties?.id) {
        plan.push({ id: String(noeud.properties.id), texte: lireTexte(noeud) });
      }
    }
  };

  const { content } = await compileMDX({
    source: source.replace(/^\s*# .+\r?\n/, ""),
    components,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeSlug, releverTitres],
      },
    },
  });
  return { content, plan };
}
