# AGENTS.md

Portfolio monorepo (npm workspaces). The live site at giovannygarcia.com is
`apps/site` — a walkable 2D world (stations you approach to open content
panels) instead of a scrolling page. Vite + React 19 + TypeScript (strict) +
Tailwind 4 + framer-motion. Static site on GitHub Pages.

Other workspaces: `apps/game` (Godot 4.3 portfolio game — not npm),
`prototypes/*` (earlier portfolio prototypes kept for history).

## Commands

Run from the repo root — they delegate to `apps/site` via workspaces:

```bash
npm install     # once, at root — installs every web workspace
npm run dev     # vite dev server for apps/site
npm run lint    # eslint — must be clean
npm run build   # tsc -b && vite build — must pass
```

## Conventions that matter here

- **World coordinates are percentages of the map** (0–100), not pixels.
  `WORLD_SCALE` inflates the map past the viewport; see
  `apps/site/src/data/world.ts`.
- **The walk loop owns per-frame DOM writes.** `useFloorExplorer` +
  `paintFloorFrame` mutate styles directly — do not move per-frame work
  into React state, and do not read/write refs during render (the
  `react-hooks` rules are enabled and lint must stay clean).
- Content (blog, dev log, notices) is migrating to a remote content repo —
  see `apps/site/docs/adr/0001-remote-content.md`. Components must keep a
  bundled fallback so the site renders when the fetch fails.
- Deploys are automatic: pushing to `main` runs
  `.github/workflows/site.yml` → build `apps/site` → publish `dist/` to
  `gh-pages` (with `CNAME`). Never push to `gh-pages` directly.
- Line endings are LF (`.gitattributes` enforced — this repo's working copy
  lives on a Windows machine over a network mount; checkouts may look
  CRLF-dirty, `git diff -w` tells the truth).

## Design review

Non-trivial changes (new deps, architecture changes, external services)
require a design-review pass per
[apps/site/docs/process/design-review.md](apps/site/docs/process/design-review.md)
— an ADR approved by the multi-agent review loop before implementation.

## Docs map

- `apps/site/docs/architecture.md` — how the world works
- `apps/site/docs/content-authoring.md` — publishing posts without a redeploy
- `apps/site/docs/adr/` — architecture decision records
- `apps/site/docs/reviews/` — review-pass records
