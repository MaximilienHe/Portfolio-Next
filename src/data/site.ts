// Les coordonnées et la présentation courte, écrites à un seul endroit.
export const MAIL = "maximilienherr@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/maximilien-herr";
export const GITHUB = "https://github.com/MaximilienHe";
export const X = "https://x.com/Maximilien_Herr";
export const CV_PDF = "/cv-generated.pdf";

export const METIER = "doctorant en IA et journaliste tech";

export const PROFILS = [
  LINKEDIN,
  GITHUB,
  "https://www.frandroid.com/author/aximilietech",
  "https://droidsoft.fr/author/micmac/",
  "https://lecafedugeek.fr/author/maximilien/",
  "https://www.clubic.com/auteur/457398-maximilien-herr.html",
  X,
  "https://muckrack.com/maximilien-herr",
];

/** Le menu principal. `detail` ne s'affiche que dans le menu du téléphone. */
export const MENU = [
  { href: "/projets", nom: "Projets", detail: "Outils, objets connectés, jeux et IA" },
  { href: "/articles", nom: "Articles", detail: "Tests, actus et reportages" },
  { href: "/cv", nom: "Parcours", detail: "Expériences, études et CV en PDF" },
  { href: "/contact", nom: "Contact", detail: "Un produit à tester, une question" },
];

/** Pages secondaires, en bas de page. Y ajouter le blog (« /blog ») dès son premier billet. */
export const MENU_BAS = [
  { href: "/nr", nom: "Numérique responsable" },
  { href: "/recherche", nom: "Recherche" },
];
