# giovannygarcia.com

Interactive portfolio — a small walkable world instead of a scrolling page.
Move between stations with WASD / arrow keys / click-to-walk / the touch pad
to open projects, writing, links, and the dev log.

## For employers and reviewers

This workspace builds [giovannygarcia.com](https://giovannygarcia.com).
The site is aligned with my active software-job search: TypeScript/API work,
React interfaces, automation, client site delivery, and complete working
projects rather than tutorial exercises. The Projects station links public
proof first — this site's source and archived client work — and labels
private in-use projects honestly.

## Stack

- Vite + React 19 + TypeScript (strict)
- Tailwind CSS 4 — theme tokens live in [`src/index.css`](src/index.css)
- framer-motion for UI transitions only — the walk loop paints styles
  imperatively so React doesn't re-render per frame
- Hosted on GitHub Pages (custom domain via `CNAME` on the `gh-pages` branch)

## Develop

From the repo root (npm workspaces — see the root README):

```bash
npm run dev
npm run build
npm run lint
```

Or from this directory: `npm install` once at the repo root, then the same
scripts (`dev`, `build`, `lint`, `preview`).

## Deploy

Pushing to `main` triggers `.github/workflows/site.yml`: install → build →
publish `dist/` to the `gh-pages` branch.

## Docs

- [docs/architecture.md](docs/architecture.md) — how the world, movement loop,
  and stations work
- [docs/content-authoring.md](docs/content-authoring.md) — how to publish a
  post without a site redeploy
- [docs/adr/](docs/adr/) — decisions worth recording
