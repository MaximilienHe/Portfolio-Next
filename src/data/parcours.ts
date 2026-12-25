// Le parcours, écrit à un seul endroit. La page Parcours, sa frise et le CV en découlent :
// ajouter ou modifier un poste ici suffit, les durées et l'ordre se calculent.
import type { Media } from "@/lib/articles/types";

export type Poste = {
  /** L'adresse du poste dans la page : /parcours#smartfluence. */
  id: string;
  nom: string;
  role: string;
  /** « année-mois ». Sans `fin`, c'est en cours. Sans `debut`, pas de date et pas de barre. */
  debut?: string;
  fin?: string;
  /** Le résumé, pour le CV. */
  texte: string;
  /** Le récit de la page Parcours, un paragraphe par ligne. */
  recit: string[];
  /** Les fiches de projets à montrer à côté du récit. */
  projets?: string[];
  /** Ou les derniers articles parus dans ce média. */
  media?: Media;
  /** Le détail, pour le CV. Sans lui, le CV reprend `texte`. */
  points?: string[];
  /** Nom court, pour la frise. */
  court?: string;
};

export const PRESENTATION =
  "Je prépare une thèse CIFRE en intelligence artificielle, entre le LIMOS et Smartfluence, sur l’IA explicable. Je développe les outils avec lesquels je travaille, et j’écris sur la tech depuis 2020.";

export const INGENIERIE: Poste[] = [
  {
    id: "these",
    nom: "Thèse en intelligence artificielle",
    court: "Thèse",
    role: "Doctorant CIFRE, LIMOS, CleRMa et Smartfluence",
    debut: "2026-09",
    texte:
      "Je travaille sur l’IA explicable : recommander un créateur à une marque, et savoir dire pourquoi.",
    points: [
      "Sujet : apprentissage de représentations communes sous contraintes métier pour l’appariement explicable entre campagnes et créateurs en marketing d’influence.",
    ],
    recit: [
      "Une marque cherche des créateurs pour parler de son produit. Il faut trouver les bons, et surtout savoir dire pourquoi ceux-là : un score sorti d’une boîte noire ne suffit pas quand il y a un budget derrière. C’est tout l’objet de ma thèse, qui porte sur l’IA explicable.",
      "L’idée a grandi pendant mon alternance chez Smartfluence, au fil des points de suivi avec l’école, et je l’ai proposée en rentrant du Québec. C’est une CIFRE, donc je la mène à trois endroits à la fois : le LIMOS côté informatique, le CleRMa côté gestion, et l’entreprise.",
      "Le goût de la recherche, lui, vient de l’ISIMA. On nous a fait rédiger un état de l’art comme pour une conférence, et des enseignants sont venus nous présenter leurs travaux. Bref, je me suis pris au jeu.",
    ],
  },
  {
    id: "enseignement",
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
    recit: [
      "Depuis la rentrée, je suis aussi de l’autre côté du bureau. J’ai commencé par le shell avec des premières années de licence, et par l’introduction à l’IA à l’ISIMA, l’école dont je venais tout juste de sortir.",
      "En 2027, j’enchaîne avec le portfolio de compétences en master de marketing à l’IAE, puis avec des TP d’analyse de données pour les apprentis de l’ISIMA.",
    ],
  },
  {
    id: "smartfluence",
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
    recit: [
      "Trois ans d’alternance dans une start-up du marketing d’influence, en parallèle de l’école d’ingénieurs. J’y ai travaillé sur l’architecture des outils internes : collecter les données, les enrichir, les ranger, puis les rendre utilisables par les équipes.",
      "Ça représente plus de 2 millions de chaînes et de profils à suivre. Derrière, il y a du Django, du PostgreSQL, du Redis et du stockage S3, le tout dans Docker, avec une chaîne de déploiement et de la supervision pour savoir ce qui casse avant qu’on vienne me le dire.",
      "Je n’en suis pas vraiment parti : c’est l’entreprise de ma thèse.",
    ],
  },
  {
    id: "quebec",
    nom: "ITMI, Sept-Îles, Québec",
    court: "Québec",
    role: "Stage d’ingénieur",
    debut: "2025-06",
    fin: "2025-08",
    texte: "Trois mois en milieu industriel, avec les équipes locales.",
    recit: [
      "Un été à Sept-Îles, sur la Côte-Nord du Québec, en milieu industriel. J’y ai travaillé autour des robots Spot de Boston Dynamics, les fameux chiens jaunes à quatre pattes : beaucoup de documentation technique, et une participation à des audits avec les équipes locales.",
      "C’est en rentrant de là-bas que j’ai proposé mon sujet de thèse.",
    ],
  },
  {
    id: "geek-media",
    nom: "Agence Geek Media",
    role: "Développeur web",
    debut: "2023-04",
    fin: "2023-06",
    texte: "Le comparateur de smartphones, tablettes et montres de DroidSoft.",
    points: [
      "Comparateur de smartphones, tablettes et montres de DroidSoft : interface, API et base de données.",
      "Extensions WordPress en PHP et automatisation de contenus.",
    ],
    recit: [
      "Mon stage de BUT. J’ai construit le comparateur de DroidSoft de bout en bout : la base de données, l’API, l’interface, et les scripts qui remplissent les fiches des smartphones, des tablettes et des montres.",
      "J’y ai aussi écrit des extensions WordPress en PHP. Le comparateur, lui, m’a occupé jusqu’au printemps suivant.",
    ],
    projets: ["comparateur-droidsoft"],
  },
];

export const JOURNALISME: Poste[] = [
  {
    id: "frandroid",
    nom: "Frandroid",
    role: "Pigiste",
    debut: "2023-09",
    texte: "Tests de produits, actus, salons et conférences.",
    recit: [
      "J’y teste surtout des tablettes et des écrans, avec quelques manettes au milieu. J’écris aussi des actus, et je couvre des salons et des conférences.",
      "L’exercice me plaît toujours autant : vivre quelque temps avec un produit, puis expliquer simplement à qui il va, et à qui il ne va pas.",
    ],
    media: "Frandroid",
  },
  {
    id: "cafe-du-geek",
    nom: "Le Café du Geek",
    role: "Journaliste",
    debut: "2022-09",
    texte: "Tests et actus. J’ai aussi écrit le bot et les outils visuels de la rédaction.",
    recit: [
      "C’est là que j’écris le plus, et sur à peu près tout : des disques durs de 30 To, des écrans, des PC portables, un volant de simracing, une imprimante UV et même un exosquelette.",
      "J’ai aussi fini par écrire les outils de la rédaction. Un bot Slack suit les marques et les produits que l’on reçoit, et un générateur sort les visuels de notes en un clic.",
    ],
    media: "Le Café du Geek",
    projets: ["slack-bot-lcdg", "lcdg-visuels"],
  },
  {
    id: "clubic",
    nom: "Clubic",
    role: "Rédacteur",
    debut: "2023-02",
    fin: "2024-07",
    texte: "Fiches logiciels et premières actus sur l’IA générative.",
    recit: [
      "J’ai commencé par les fiches de logiciels. Puis ChatGPT est arrivé partout, et je suis passé à l’IA générative : un dossier sur DALL-E 3, des guides, et une série où l’on demandait conseil à ChatGPT sur à peu près tout, des punaises de lit au programme sportif.",
    ],
    media: "Clubic",
  },
  {
    id: "droidsoft",
    nom: "DroidSoft",
    role: "Journaliste",
    debut: "2020-08",
    texte:
      "Mes débuts : tests, guides et intégration web. J’ai aussi développé son application Android.",
    recit: [
      "Mes débuts. J’avais 16 ans, et DroidSoft m’a laissé écrire sur Android et les smartphones. J’y ai appris à tester un produit, à rédiger un guide et à mettre un article en ligne proprement.",
      "J’y suis toujours. Entre-temps, le média est aussi devenu un terrain de jeu pour le développeur : une application Android, faite à quatre pendant le BUT, puis le comparateur.",
    ],
    media: "DroidSoft",
    projets: ["droidsoft-app"],
  },
];

export const ETUDES: Poste[] = [
  {
    id: "isima",
    nom: "ISIMA, Clermont Auvergne INP",
    court: "ISIMA",
    role: "Diplôme d’ingénieur en informatique",
    debut: "2023-09",
    fin: "2026-08",
    texte: "Algorithmique, conception logicielle, machine learning et apprentissage par renforcement.",
    recit: [
      "Trois ans d’école d’ingénieurs, en alternance chez Smartfluence. D’abord de l’algorithmique et de la conception logicielle, puis de plus en plus d’IA : machine learning, deep learning, modèles génératifs, apprentissage par renforcement.",
      "Ce dernier a fini par déborder des cours : j’ai entraîné un agent à jouer à ma propre variante d’échecs.",
    ],
    projets: ["chess-obscur-rl", "paint-collaboratif", "izzigame"],
  },
  {
    id: "iut",
    nom: "IUT du Puy-en-Velay",
    court: "BUT",
    role: "BUT Informatique graphique",
    debut: "2021-09",
    fin: "2023-06",
    texte: "C++ et Qt, Android, web, 3D et jeux vidéo avec Unity et Unreal Engine.",
    recit: [
      "Un BUT Informatique, parcours informatique graphique, et surtout beaucoup de projets : du C++ avec Qt, de l’Android, du web, de la 3D, et des jeux avec Unity et Unreal Engine. J’en suis sorti major de promo.",
    ],
    projets: ["temple-3D", "twitch-tracker", "ascii-art"],
  },
  {
    id: "lycee",
    nom: "Lycée Saint-Julien, Brioude",
    court: "Bac",
    role: "Baccalauréat général, mention très bien",
    debut: "2018-09",
    fin: "2021-06",
    texte: "Spécialités mathématiques et physique-chimie, option maths expertes.",
    recit: [
      "Spécialités mathématiques et physique-chimie, option maths expertes. C’est l’été avant la terminale que j’ai commencé à écrire pour DroidSoft.",
    ],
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

export const A_COTE = "Judo en compétition, pendant plus de sept ans.";

/** Les lignes de la frise, dans l'ordre d'affichage. */
export const FRISE: { nom: string; ton: "creme" | "sable" | "ivoire"; postes: Poste[] }[] = [
  { nom: "Études", ton: "creme", postes: ETUDES },
  { nom: "Journalisme", ton: "sable", postes: JOURNALISME },
  { nom: "Recherche et ingénierie", ton: "ivoire", postes: INGENIERIE },
];
