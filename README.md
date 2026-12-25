This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Deploy the portfolio on the NAS

After pushing a commit to `main`, run in a local console:

```powershell
python scripts/deploy-portfolio.py --revision <full-commit-SHA>
```

Requires an authenticated `gh` CLI, Python `paramiko`, and the NAS host key
already present in `~/.ssh/known_hosts`. The script waits for the Docker workflow,
asks for the SSH password with hidden input, and deploys the exact SHA image to
the existing portfolio Compose service on `Maximilien@192.168.1.52` (override with
`--host`). It checks every page of the sitemap and the article list, and restores
the previous image if verification fails. It retains `portfolio-release.override.yml` beside the NAS
Compose file; other services and the original Compose configuration are preserved.

With an SSH key on an account that can use Docker, once the workflow is green:

```sh
ssh <user>@192.168.1.52 sh -s <full-commit-SHA> < scripts/deploy-portfolio-remote.sh
```

The article list and photos live in the `donnees` volume, kept between releases.

Article regression checks: `npm run test:articles`.

## Modifier le contenu

| Quoi | Où |
| --- | --- |
| Coordonnées, menu, profils | `src/data/site.ts` |
| Articles et projets mis en avant (accueil, « À lire d'abord ») | `src/data/alaune.ts` |
| Postes, études, compétences (page Parcours, frise et CV) | `src/data/parcours.ts` |
| Un projet | `content/projets/<adresse>.mdx` |
| Couleurs, polices, boutons | `src/app/globals.css` |

Pour ajouter un projet, copier une fiche existante. L'en-tête porte ce que la page
Projets affiche : `nom`, `resume`, `techno`, `categorie` (`web`, `objet`, `jeu` ou
`algo`), `vignette` (360 × 240) et, au choix, `visuel`, `role`, `cadre`, `periode`,
`code`, `chapo`. `vedette: 1` à `4` le place dans le défilé. Le MDX n'accepte que
du texte dans les composants, pas de JavaScript (`prop="…"`, jamais `prop={…}`).

Le blog n'est lié nulle part tant qu'il est vide : au premier billet, l'ajouter à
`MENU_BAS` dans `src/data/site.ts`.

## Le CV

La page `/cv` n'a pas de contenu à elle : elle relit `src/data/parcours.ts`, les cinq
derniers projets et les quatre derniers articles à chaque visite. Le PDF se fait depuis
la page, avec « Enregistrer en PDF » ou Ctrl+P. L'ancienne adresse
`/cv-generated.pdf` y mène.

Ajouter un poste, c'est ajouter un bloc dans `src/data/parcours.ts` :

```ts
{
  nom: "Nom de l'entreprise",
  role: "Ce que j'y fais",
  debut: "2026-10",          // année-mois ; ajouter `fin` quand c'est terminé
  texte: "Une ou deux phrases pour la page Parcours.",
  points: ["Le détail, pour le CV."], // facultatif
}
```

L'ordre, « depuis octobre 2026 » et la barre de la frise se calculent. `npm test`
signale une date mal écrite.

## La liste d'articles

`src/data/articles.json` est le point de départ. En production, le serveur la
complète seul : une passe toutes les 10 minutes au plus, seulement si quelqu'un
visite le site, avec une seule page d'archive par média, et 6 heures de pause au
premier refus. Aucune page n'attend un média pour s'afficher.

- `ARTICLES_DIR` : dossier où la liste et les photos sont gardées (`/donnees/articles`
  dans l'image Docker, sur un volume pour survivre aux mises à jour).
- `ARTICLES_SYNC` : `0` coupe la mise à jour, `1` la force en développement.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

## Automatic Footer Version

This project can generate a footer version from commit messages:

- Marker commit: `feat: v2` -> sets major to `2`
- `feat: ...` after marker -> increments minor
- Non-`feat` commits after the latest `feat` -> increments patch

Example: `v2.2.4`

Commands:

```bash
npm run generate-version
```

Optional pre-push hook setup (run once per clone):

```bash
npm run hooks:enable
```

The hook (`.githooks/pre-push`) regenerates `src/generated/app-version.ts` and blocks push if that file changed, so you can commit the new version first.
