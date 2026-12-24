// Le contenu de la page Parcours. Le CV en PDF, lui, vient de src/data/cv.ts.

export type Poste = { nom: string; quand: string; texte?: string };

export const INGENIERIE: Poste[] = [
  {
    nom: "Thèse en intelligence artificielle",
    quand: "Doctorant, entre l’université et Smartfluence",
    texte:
      "Je travaille sur l’IA explicable : recommander un créateur à une marque, et savoir dire pourquoi. Avec le LIMOS et le CleRMa.",
  },
  {
    nom: "Smartfluence",
    quand: "Ingénieur Big Data et IA, depuis septembre 2023",
    texte:
      "Architecture des outils internes, collecte et analyse de plus de 2 millions de chaînes et de profils, chaîne de déploiement et supervision.",
  },
  {
    nom: "ITMI, Sept-Îles, Québec",
    quand: "Stage d’ingénieur, juin à août 2025",
    texte: "Trois mois en milieu industriel, avec les équipes locales.",
  },
  {
    nom: "Agence Geek Media",
    quand: "Développeur web, avril à juin 2023",
    texte: "Le comparateur de smartphones, tablettes et montres de DroidSoft.",
  },
];

export const JOURNALISME: Poste[] = [
  {
    nom: "Frandroid",
    quand: "Pigiste, depuis septembre 2023",
    texte: "Tests de produits, actus, salons et conférences.",
  },
  {
    nom: "Le Café du Geek",
    quand: "Journaliste, depuis septembre 2022",
    texte: "Tests et actus. J’ai aussi écrit le bot et les outils visuels de la rédaction.",
  },
  {
    nom: "Clubic",
    quand: "Rédacteur, février 2023 à juillet 2024",
    texte: "Fiches logiciels et premières actus sur l’IA générative.",
  },
  {
    nom: "DroidSoft",
    quand: "Journaliste, depuis août 2020",
    texte:
      "Mes débuts : tests, guides et intégration web. J’ai aussi développé son application Android.",
  },
];

export const ETUDES: Poste[] = [
  {
    nom: "ISIMA, Clermont Auvergne INP",
    quand: "Diplôme d’ingénieur en informatique, septembre 2023 à août 2026",
    texte: "Algorithmique, conception logicielle, machine learning et apprentissage par renforcement.",
  },
  {
    nom: "IUT du Puy-en-Velay",
    quand: "BUT Informatique graphique, septembre 2021 à juin 2023",
    texte: "C++ et Qt, Android, web, 3D et jeux vidéo avec Unity et Unreal Engine.",
  },
  {
    nom: "Lycée Saint-Julien, Brioude",
    quand: "Bac scientifique, mention très bien, 2018 à 2021",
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

/** Une barre de la frise. Les dates sont en « année-mois » ; sans fin, c'est en cours. */
export type Barre = { nom: string; suite?: string; debut: string; fin?: string };

export const FRISE: { nom: string; ton: "creme" | "sable" | "ivoire"; lignes: Barre[][] }[] = [
  {
    nom: "Études",
    ton: "creme",
    lignes: [
      [
        { nom: "Bac", suite: " scientifique", debut: "2018-09", fin: "2021-06" },
        { nom: "BUT", debut: "2021-09", fin: "2023-06" },
        { nom: "ISIMA", suite: ", ingénieur", debut: "2023-09", fin: "2026-08" },
      ],
    ],
  },
  {
    nom: "Journalisme",
    ton: "sable",
    lignes: [
      [{ nom: "DroidSoft", suite: ", depuis août 2020", debut: "2020-08" }],
      [{ nom: "Le Café du Geek", suite: ", depuis 2022", debut: "2022-09" }],
      [{ nom: "Clubic", debut: "2023-02", fin: "2024-07" }],
      [{ nom: "Frandroid", suite: ", depuis 2023", debut: "2023-09" }],
    ],
  },
  {
    nom: "Ingénierie",
    ton: "ivoire",
    lignes: [
      [{ nom: "Smartfluence", suite: ", depuis 2023", debut: "2023-09" }],
      [{ nom: "Québec", suite: ", été 2025", debut: "2025-06", fin: "2025-08" }],
    ],
  },
];
