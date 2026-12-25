// Le parcours, écrit à un seul endroit. La page Parcours, sa frise et le CV en découlent :
// ajouter ou modifier un poste ici suffit, les durées et l'ordre se calculent.

export type Poste = {
  nom: string;
  role: string;
  /** « année-mois ». Sans `fin`, c'est en cours. Sans `debut`, pas de date et pas de barre. */
  debut?: string;
  fin?: string;
  texte: string;
  /** Le détail, pour le CV. Sans lui, le CV reprend `texte`. */
  points?: string[];
  /** Nom court, pour la frise. */
  court?: string;
};

export const PRESENTATION =
  "Je prépare une thèse CIFRE en intelligence artificielle, entre le LIMOS et Smartfluence, sur l’IA explicable. Je développe les outils avec lesquels je travaille, et j’écris sur la tech depuis 2020.";

export const INGENIERIE: Poste[] = [
  {
    nom: "Thèse en intelligence artificielle",
    court: "Thèse",
    role: "Doctorant CIFRE, LIMOS, CleRMa et Smartfluence",
    debut: "2026-09",
    texte:
      "Je travaille sur l’IA explicable : recommander un créateur à une marque, et savoir dire pourquoi.",
    points: [
      "Sujet : apprentissage de représentations communes sous contraintes métier pour l’appariement explicable entre campagnes et créateurs en marketing d’influence.",
    ],
  },
  {
    nom: "Enseignement",
    role: "Université Clermont Auvergne, ISIMA et IAE",
    debut: "2026-09",
    texte:
      "Le shell en première année de licence et l’introduction à l’IA à l’ISIMA. En 2027, le portfolio de compétences en master de marketing à l’IAE, puis des TP d’analyse de données à l’ISIMA.",
    points: [
      "L1 informatique : initiation au shell.",
      "Première année d’ingénieur, ISIMA : introduction à l’IA, et TP d’analyse de données pour les apprentis (mai et juin 2027).",
      "M2 Marketing opérationnel et digital, IAE : portfolio de compétences (janvier à mars 2027).",
    ],
  },
  {
    nom: "Smartfluence",
    role: "Ingénieur Big Data et IA, en alternance",
    debut: "2023-09",
    fin: "2026-08",
    texte:
      "Architecture des outils internes, collecte et analyse de plus de 2 millions de chaînes et de profils, chaîne de déploiement et supervision.",
    points: [
      "Architecture des outils internes de données et d’IA : Django, PostgreSQL, Redis, S3.",
      "Collecte, traitement et analyse de plus de 2 millions de chaînes et de profils.",
      "Chaîne de déploiement, supervision des services et sites marketing.",
    ],
  },
  {
    nom: "ITMI, Sept-Îles, Québec",
    court: "Québec",
    role: "Stage d’ingénieur",
    debut: "2025-06",
    fin: "2025-08",
    texte: "Trois mois en milieu industriel, avec les équipes locales.",
  },
  {
    nom: "Agence Geek Media",
    role: "Développeur web",
    debut: "2023-04",
    fin: "2023-06",
    texte: "Le comparateur de smartphones, tablettes et montres de DroidSoft.",
    points: [
      "Comparateur de smartphones, tablettes et montres de DroidSoft : interface, API et base de données.",
      "Extensions WordPress en PHP et automatisation de contenus.",
    ],
  },
];

export const JOURNALISME: Poste[] = [
  {
    nom: "Frandroid",
    role: "Pigiste",
    debut: "2023-09",
    texte: "Tests de produits, actus, salons et conférences.",
  },
  {
    nom: "Le Café du Geek",
    role: "Journaliste",
    debut: "2022-09",
    texte: "Tests et actus. J’ai aussi écrit le bot et les outils visuels de la rédaction.",
  },
  {
    nom: "Clubic",
    role: "Rédacteur",
    debut: "2023-02",
    fin: "2024-07",
    texte: "Fiches logiciels et premières actus sur l’IA générative.",
  },
  {
    nom: "DroidSoft",
    role: "Journaliste",
    debut: "2020-08",
    texte:
      "Mes débuts : tests, guides et intégration web. J’ai aussi développé son application Android.",
  },
];

export const ETUDES: Poste[] = [
  {
    nom: "ISIMA, Clermont Auvergne INP",
    court: "ISIMA",
    role: "Diplôme d’ingénieur en informatique",
    debut: "2023-09",
    fin: "2026-08",
    texte: "Algorithmique, conception logicielle, machine learning et apprentissage par renforcement.",
  },
  {
    nom: "IUT du Puy-en-Velay",
    court: "BUT",
    role: "BUT Informatique graphique",
    debut: "2021-09",
    fin: "2023-06",
    texte: "C++ et Qt, Android, web, 3D et jeux vidéo avec Unity et Unreal Engine.",
  },
  {
    nom: "Lycée Saint-Julien, Brioude",
    court: "Bac",
    role: "Bac scientifique, mention très bien",
    debut: "2018-09",
    fin: "2021-06",
    texte: "Spécialités mathématiques et physique-chimie, option maths expertes.",
  },
];

export const COMPETENCES: [string, string][] = [
  ["Data et IA", "Python, PyTorch, CUDA, machine learning, apprentissage par renforcement, IA générative"],
  ["Web", "TypeScript, Next.js, React, Node.js, Django, FastAPI, Vue.js, PHP, WordPress"],
  ["Données et serveurs", "PostgreSQL, MySQL, Redis, MongoDB, S3, Docker, Nginx, CI/CD"],
  ["Logiciel", "C, C++, C#, Java, Rust"],
  ["Mobile et objets", "Kotlin, Android, Flutter, Firebase, ESP32"],
  ["3D et jeu vidéo", "Unity, Unreal Engine, 3ds Max, Substance Painter"],
  ["Rédaction", "Tests, actus, dossiers, guides d’achat, interviews, salons, SEO"],
  ["Langues", "Anglais C1, allemand B1"],
];

/** Seulement sur le CV. */
export const A_COTE = "Judo en compétition, pendant plus de sept ans.";

/** Les lignes de la frise, dans l'ordre d'affichage. */
export const FRISE: { nom: string; ton: "creme" | "sable" | "ivoire"; postes: Poste[] }[] = [
  { nom: "Études", ton: "creme", postes: ETUDES },
  { nom: "Journalisme", ton: "sable", postes: JOURNALISME },
  { nom: "Recherche et ingénierie", ton: "ivoire", postes: INGENIERIE },
];
