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
`--host`). It checks both article batches and restores the previous image if
verification fails. It retains `portfolio-release.override.yml` beside the NAS
Compose file; other services and the original Compose configuration are preserved.

Article regression checks: `npm run test:articles`.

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
