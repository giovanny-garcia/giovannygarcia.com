# Review record — ADR-0001 (remote content)

Pass run: 2026-10-19 · 4 independent reviewer lenses ·
verdicts: **4 × REQUEST_CHANGES** → ADR revised; all high/med findings
addressed below.

## Staff engineer — REQUEST_CHANGES

| Finding | Sev | Disposition |
|---|---|---|
| "Exactly one request" ambiguous — inlined bodies vs N+1 changes the `ContentSource` interface | high | **Accepted.** ADR now specifies bodies inlined in `index.json`; single `load()` on the source. |
| Fallback vs skeleton precedence inconsistent | med | **Accepted.** Precedence is remote → cache → bundled; bundled renders immediately, skeleton dropped. |
| `*asterisks*` accent convention vs markdown `<em>` — two render paths | med | **Accepted, with a better mechanism.** Bodies are mdast ASTs compiled in the Action; `emphasis` maps to the accent span, so the convention survives as real markdown. Bundled data is compiled to the same AST shape at build time — one renderer. |
| `date` schema vs `"Soon"`/`"2026"` bundled values | med | **Accepted.** `date` is a display string; the Action sorts. |
| Refresh-apply timing / mid-read swap unspecified | med | **Accepted.** Refresh applies on next station open; stable slug ids feed `gg-notices-read`. |
| No cache-key versioning; cached copy unvalidated | low | **Accepted.** `gg-content-v1` keyed to `schemaVersion`, zod-mini re-validated on read. |
| Failure granularity unstated | low | **Accepted.** All-or-nothing manifest build; a typo can't half-publish. |
| Sanitizer unnamed | low | **Accepted, superseded.** No HTML is rendered at all — AST→React removes the need for a sanitizer. |
| Status said "accepted" before review | low | **Accepted.** Status is `proposed` until the human gate. |

## Security & reliability — REQUEST_CHANGES

| Finding | Sev | Disposition |
|---|---|---|
| Sanitization unspecified; `marked` passes raw HTML + `javascript:` URLs | high | **Accepted, superseded** by the AST→React renderer — no `innerHTML` path exists. |
| No threat model for the new trust boundary; zod validates shape not semantics | high | **Accepted.** ADR now has a Threat model section naming compromise paths and the actual defenses. |
| `draft: true` doesn't hide content — public repo leaks drafts | med | **Accepted.** Warning added to content-authoring.md. |
| Manifest Action can self-retrigger / race / run on fork PRs | med | **Accepted.** Action contract specified: push-only, `contents: write`, `[skip ci]`/paths-ignore, concurrency, SHA-pinned actions, in-repo generator script. |
| localStorage poisoned-manifest persistence | med | **Accepted.** Versioned key, validate-on-read, TTL, try/catch quota handling. |
| "One request" ambiguity + localStorage quota on inlined bodies | med | **Accepted.** Inlined bodies chosen; manifest is author-sized content (a `schemaVersion` covers growth; size cap noted as an Action warning >512 KB). |
| Runtime deps missing (zod/marked/dompurify) | med | **Accepted.** Only `zod/mini` ships; markdown is compiled in the Action. |
| `*asterisks*` mismatch with dock render path | low | Covered above. |
| `VITE_CONTENT_BASE` must be compile-time only | low | **Accepted.** Documented as compile-time, never query-param configurable. |
| Silent staleness if repo renamed/privated | low | **Accepted.** Console warning on remote-validation failure. |
| `<meta>` CSP recommended | low | **Accepted.** Added to implementation checklist with dev-mode `ws:` caveat. |

## Game/UX + accessibility — REQUEST_CHANGES

| Finding | Sev | Disposition |
|---|---|---|
| No reading surface for long-form posts — 20.5 rem dock can't host essays, unmounts on walk-away | high | **Accepted.** ADR now specifies the dock as post index + a reader overlay (dialog, Escape, scroll-lock, focus return, ~65ch). |
| "One request" ambiguity | med | Covered above. |
| Two render paths | med | Covered above. |
| Sanitizer unnamed | med | Covered above. |
| NoticeHud needs stable ids | low | **Accepted.** Manifest emits stable slug ids. |

## Performance & platform — REQUEST_CHANGES

| Finding | Sev | Disposition |
|---|---|---|
| `index.json` must inline bodies to avoid stale-reference 404s under the 300 s CDN cache | high | **Accepted.** Inlined. |
| `marked` doesn't sanitize; unspecified sanitizer | med | **Accepted, superseded** by AST→React. |
| Bundle cost unacknowledged (~+30 KB gz for marked+zod+sanitizer) | med | **Accepted, and improved on.** Pre-render to AST in the Action — client ships zero parsing deps; `zod/mini` for metadata only. |
| No cache version/staleness policy; storage try/catch | med | **Accepted.** |
| First visit: render bundled immediately rather than skeleton | med | **Accepted.** |
| Platform facts (CORS `*`, ~5 min CDN window, no rate limit, useless ETag) | low | Verified and folded into the ADR. |
| No fetch timeout policy | low | **Accepted.** `AbortSignal.timeout(8s)`; settle order cache → bundled. |
| Google Fonts `@import` is render-blocking | med | **Accepted (cross-cutting).** Moved to `<link>` + `preconnect` in `index.html` — applied immediately, not gated on this ADR. |

## Verdict after revision

All blocking findings resolved in ADR-0001 rev 2. **Pending human gate.**
