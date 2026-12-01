# ADR-0001: Content lives in a separate repo, fetched at runtime

Status: proposed (revised after MITL review pass — see
docs/reviews/0001-remote-content.review.md)
Date: 2026-10-19

## Context

The site is static (GitHub Pages). Blog posts, dev-log entries, and notices
are hardcoded in `src/data/*.ts`, so publishing a post means editing code,
rebuilding, and redeploying. Goal: publish content without invalidating or
redeploying the site, at ~zero cost, with the least possible friction.

## Options considered

1. **Markdown in a separate GitHub repo, fetched at runtime** —
   `raw.githubusercontent.com` serves it over a CDN (CORS `*`, ~5 min
   freshness window, no rate limit for plain GETs). Publishing = committing
   a `.md` file via the github.com web editor — works from a phone.
2. **Edge DB (Turso / Supabase / D1)** — real DB, but writing posts means
   SQL or an admin script; adds a service dependency and secrets management
   for a site updated monthly.
3. **Headless CMS** — nicest editor UX, heaviest integration and a vendor
   dependency. Overkill at this scale.
4. **Rebuild on content push (Actions)** — best SEO, but still a redeploy,
   and content changes would share a pipeline with code changes.

## Decision

Option 1. Content moves to a public `site-content` repo:

```
site-content/
  posts/*.md        # blog
  log/*.md          # dev log
  notices/*.md      # floor HUD notices
  index.json        # GENERATED manifest — do not edit by hand
  tools/build-index.mjs            # the generator (plain node script, in-repo)
  .github/workflows/index.yml      # runs it on push
```

### The manifest

`index.json` is the **only** file the client fetches — one request, no N+1.
It inlines every entry *with its body*, so a fresh manifest can't reference
`.md` files still stale under the CDN cache window:

```jsonc
{
  "schemaVersion": 1,
  "generatedAt": "2026-10-19T20:00:00Z",
  "collections": {
    "posts": [
      {
        "id": "why-theres-a-blog-stop",      // slug — stable id for read-tracking
        "title": "…",
        "date": "Oct 2026",                   // display string, NOT a parsed date
        "summary": "…",
        "body": { "type": "root", "children": [ /* mdast */ ] }
      }
    ],
    "log": [ /* same shape */ ],
    "notices": [ /* same shape + "kind": "announcement" | "changelog" */ ]
  }
}
```

**Bodies are mdast ASTs, not markdown or HTML.** The Action compiles
markdown with `mdast-util-from-markdown` at publish time; the client maps
AST → React elements in a small typed renderer. Consequences:

- **No `dangerouslySetInnerHTML`, no client-side markdown parser, no
  HTML sanitizer needed.** React escapes text; the mapper whitelists node
  types (`paragraph, heading, emphasis, strong, list, listItem, link, code,
  inlineCode, break, blockquote, thematicBreak`); unknown nodes render as
  their text content — degrade, never inject. This is the XSS control, not
  schema validation.
- `emphasis` (`*text*`) renders as the accent `<span>` — the existing
  `AccentText` convention survives as real markdown.
- All rendered links get `target="_blank" rel="noopener noreferrer"`.
- `date` stays a free-form display string — bundled data already uses
  `"2026"` and `"Soon"`; sorting happens in the Action (frontmatter date),
  not in the client.

### The publish Action

`.github/workflows/index.yml` in the content repo:

- `on: push` to the default branch only — never `pull_request` (untrusted
  frontmatter must not reach CI).
- `permissions: contents: write` — nothing else.
- Any third-party actions pinned to commit SHA; the generator itself is
  `tools/build-index.mjs`, a script in the repo (not an unpinned action).
- Commits `index.json` back with `[skip ci]` in the message (or a
  `paths-ignore` guard) so it can't self-retrigger; `concurrency` group
  cancels stale runs on rapid pushes.
- Failure granularity is **all-or-nothing**: one malformed frontmatter
  fails the build and the manifest is not committed — the site keeps
  serving the previous good manifest. A single typo can't half-publish.

### Client fetch layer (`src/content/`)

```
ContentSource            # interface: load(): Promise<SiteContent>
GitHubContentSource      # fetch index.json (+ optional VITE_CONTENT_BASE)
BundledContentSource     # src/data/* compiled to the same AST shape at build time
useSiteContent()         # precedence + SWR + apply timing
```

- **Precedence**: remote → cache → bundled. Render bundled content
  immediately on cold cache (no skeleton — bundled exists for every
  collection); swap in remote data when it validates.
- **Validation**: manifest metadata shape checked with `zod/mini` at the
  boundary. Body ASTs need no schema — the AST renderer degrades unknown
  nodes on its own. The *cached* copy is validated on read with the same
  check (it's an input boundary too).
- **Cache**: `localStorage["gg-content-v1"]` (versioned key tied to
  `schemaVersion`), TTL 24 h, all storage access in try/catch (Safari
  private mode throws on `setItem`).
- **Fetch policy**: `AbortSignal.timeout(8s)`; settle order on failure is
  cache → bundled. No conditional GET (raw GitHub doesn't honor ETag
  usefully). `VITE_CONTENT_BASE` is compile-time only — never read from
  runtime/query params (content spoofing).
- **Apply timing**: refreshed content applies on the next station open —
  never swaps text mid-read. A new `id` in notices marks it unread
  (existing `gg-notices-read` set keys on id, so ids must be stable slugs).

### Reading surface

The dock shows the post *index* (title, date, summary). Selecting a post
opens a **reader overlay** — dialog semantics, Escape to close, scroll
lock, focus return, ~65ch measure. Full post bodies never render inside
the 20.5 rem dock panel. (This also fixes long-form reading on mobile.)

### Threat model

The content repo is an untrusted input boundary even though only the owner
can push. Compromise paths: GitHub account/PAT takeover, a poisoned
third-party Action, repo accidentally made public-writable. Defenses:

- mdast → React renderer (no raw HTML path exists in the client).
- Manifest generation is a first-party script in the content repo.
- `index.html` gains a `<meta>` CSP: `default-src 'self'` plus
  `connect-src 'self' https://raw.githubusercontent.com`,
  `img-src 'self' data:`, font/style allowances for Google Fonts.
  (Pages can't send headers; `<meta>` CSP is the only option. Dev-mode
  needs a `ws:` connect-src allowance — verify it doesn't break HMR.)

Draft caveat (documented in content-authoring.md): `draft: true` keeps a
post out of `index.json`, but the `.md` is still publicly fetchable — never
commit embargoed text to a public repo.

## Consequences

- **SEO**: runtime-fetched posts are invisible to crawlers. Acceptable for
  a personal blog; if indexing ever matters, revisit toward pre-rendering.
- Publish latency ≈ Action run + CDN freshness (~5 min worst case).
- First visit renders bundled content instantly; remote swap is silent.
  If the repo is renamed/privated, the site silently serves stale bundled
  content — add a console warning when remote validation fails so the
  author can notice.
- Client bundle cost: `zod/mini` + the AST mapper only — no markdown
  parser or sanitizer ships to users.
- The `ContentSource` interface keeps the door open to a DB or CMS later.
