# Content authoring

Writable content (blog posts, dev-log entries, floor notices) lives in a
separate repo — `giovanny-garcia/site-content` — and is fetched at runtime.
Publishing never touches this codebase. See [ADR-0001](adr/0001-remote-content.md).

## Repo layout

```
site-content/
  posts/        # blog — shown at the Blog station
  log/          # dev log — shown at the Dev Log station
  notices/      # floor HUD announcements / changelog
  index.json    # generated manifest — never edit by hand
```

## File format

One markdown file per entry:

```markdown
---
title: "Why there's a blog stop"
date: 2026-10-19
summary: "Optional one-liner; otherwise the first paragraph is used."
draft: false
---

Body in normal markdown. Paragraphs, *emphasis*, links, lists, code fences.
```

`draft: true` keeps the file out of `index.json` — but the repo is public,
so the `.md` is still fetchable by anyone who guesses the path. Drafts are
for "not linked yet," never for embargoed or sensitive text.

## Publishing

1. Create or edit the `.md` file — locally, or straight in the github.com
   web editor (New file → paste → Commit). Works from a phone too.
2. Push. A GitHub Action regenerates `index.json` in that repo.
3. The site picks it up on the next load (or the background refresh if the
   site is already open). Raw GitHub CDN caching may delay it a few minutes.

Ordering is by `date`, newest first — filename doesn't need a date, but
`YYYY-MM-DD-slug.md` keeps the folder tidy.

## Local development

The site fetches the published manifest by default. To preview against
local content before pushing, point the app at a local server or override
the source:

```bash
VITE_CONTENT_BASE=http://localhost:8000 npm run dev
```

This is a **compile-time** env var only — it is never read from query
params or runtime config, so nobody can point your domain at their own
manifest.

If the fetch fails or returns invalid data, the bundled `src/data/*`
content renders instead — the site never shows an empty station.
