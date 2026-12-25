export const MEDIAS = ["Le Café du Geek", "DroidSoft", "Frandroid", "Clubic", "Hardware & Co"] as const;
export type Media = (typeof MEDIAS)[number];

export const TYPES = {
  test: "Test",
  actu: "Actu",
  guide: "Guide d’achat",
  "bon-plan": "Bon plan",
  reportage: "Reportage",
  dossier: "Dossier",
} as const;
export type TypeArticle = keyof typeof TYPES;

export type Article = {
  /** Jour de parution à Paris, AAAA-MM-JJ. */
  date: string;
  media: Media;
  type: TypeArticle;
  titre: string;
  url: string;
  /** Toujours une image servie par ce site, jamais celle du média. */
  image?: string;
};

/** Les filtres de la page Articles. Les reportages et dossiers vont avec les actus. */
export const FILTRES: { nom: string; types: TypeArticle[] }[] = [
  { nom: "Tout", types: [] },
  { nom: "Tests", types: ["test"] },
  { nom: "Actus et reportages", types: ["actu", "reportage", "dossier"] },
  { nom: "Guides d’achat", types: ["guide"] },
  { nom: "Bons plans", types: ["bon-plan"] },
];
