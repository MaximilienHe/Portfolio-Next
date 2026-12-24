// Ce que Maximilien met en avant à la main. Le reste des listes se met à jour seul.

/** Le grand article de la page d'accueil. */
export const GRAND_ARTICLE = {
  titre: "Qualcomm à Maui : 5 GHz, 12 Go et beaucoup d’agents",
  url: "https://hardwareand.co/dossiers/cpu/qualcomm-a-maui-5-ghz-12-go-et-beaucoup-dagents-le-summit-2026-decortique",
  image: "/images/2026/articles/maui.webp",
  description: "La scène rouge du Snapdragon Summit 2026, vue depuis le public",
  texte:
    "Trois jours à Hawaï, quatre séances de questions-réponses, et un dossier pour trier l’officiel de ce qui s’est dit en salle.",
  mention: "Dossier, Hardware & Co, 14 octobre 2026. Voyage pris en charge par Qualcomm.",
};

/** « À lire d'abord », en haut de la page Articles. */
export const A_LIRE_DABORD = [
  {
    titre: "Seagate IronWolf Pro 30 To : plein les baies, plein les poches",
    url: "https://lecafedugeek.fr/test-disque-dur-seagate-ironwolf-pro-30-to/",
    image: "/images/2026/articles/seagate.webp",
    description: "Deux disques durs Seagate IronWolf Pro",
    mention: "Test, Le Café du Geek",
  },
  {
    titre: "Oppo Find X10 Pro Max : plein zoom sur l’excellence",
    url: "https://droidsoft.fr/2026/10/21/test-oppo-find-x10-pro-max/",
    image: "/images/2026/articles/oppo.webp",
    description: "Oppo Find X10 Pro Max devant sa boîte",
    mention: "Test, DroidSoft",
  },
  {
    titre: "Chez Crosscall, Android devient talkie-walkie, PC et scanner",
    url: "https://droidsoft.fr/2026/12/13/crosscall-android-talkie-walkie-pc-scanner/",
    image: "/images/2026/articles/crosscall.webp",
    description: "Le showroom de Crosscall",
    mention: "Reportage, DroidSoft",
  },
];

/** Les trois projets de la page d'accueil. */
export const PROJETS_ACCUEIL = [
  {
    slug: "t2c-screen",
    nom: "T2C-Screen",
    visuel: "led",
    fond: "t2c",
    texte:
      "Les prochains trams de Clermont-Ferrand, en direct sur un panneau LED, un widget Android et le web.",
    mention: "Node.js, ESP32, Kotlin. Projet personnel, 2026",
  },
  {
    slug: "chess-obscur-web",
    nom: "Chess Obscur",
    visuel: "echiquier",
    fond: "chess",
    texte:
      "Une variante d’échecs avec parades et captures au hasard, jouable en ligne contre un agent que j’ai entraîné.",
    mention: "PyTorch, PPO, Socket.IO. Projet personnel, 2026",
  },
  {
    slug: "slack-bot-lcdg",
    nom: "Slack Bot LCDG",
    visuel: "slack",
    fond: "slack",
    texte:
      "Le bot qui suit les marques et les produits testés par la rédaction du Café du Geek, utilisé en production.",
    mention: "FastAPI, PostgreSQL, Docker. Le Café du Geek, 2026",
  },
];
