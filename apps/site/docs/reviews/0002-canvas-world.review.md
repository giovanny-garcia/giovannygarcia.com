# Review record — ADR-0002 (canvas world)

Pass run: 2026-10-19 · 4 independent reviewer lenses ·
verdicts: **4 × REQUEST_CHANGES** (one blocked on canvas sizing) → ADR
revised; all high/med findings addressed below.

## Staff engineer — REQUEST_CHANGES

| Finding | Sev | Disposition |
|---|---|---|
| "Pure function of position + data" is wrong — idle/particles need a time source; the loop stops when idle | high | **Accepted.** ADR now generalizes `ElectricBorder`'s shared-ticker pattern (`wantsLoop()` gating); draw = position + data + time. |
| `paintFloorFrame` doesn't become "the" draw call — DOM-in-world elements need a layering plan | med | **Accepted.** Canvas is viewport-sized under the translated floor; DOM markers/labels/MovePing stay put. |
| Inter-phase layering regression (canvas is one layer vs y-sorted DOM props); stations absent from phases | med | **Accepted.** Phase order changed to floor-first (canvas goes under everything); station sprites added as phase 4 with explicit keep/port calls. |
| No repaint-trigger contract | med | **Accepted.** Movement + resize/DPR + sprite-load + state changes. |
| Asset lifecycle unspecified | low | **Accepted.** Preload + placeholder tile, never throw in draw. |
| `prefers-reduced-motion` unmentioned for juice | low | **Accepted.** Gated via `matchMedia`, matching `ElectricBorder`. |

## Game/UX + accessibility — REQUEST_CHANGES

| Finding | Sev | Disposition |
|---|---|---|
| Station markers never mentioned in phases but Consequences assumed canvas hit regions | high | **Accepted.** Phase 4 added: station sprites under still-DOM buttons; keep/port list for AsciiWaves/`station-attention`/ElectricBorder. |
| Idle-stop loop conflicts with continuous animation | high | **Accepted** (same fix as above, shared ticker + ~30 s idle cutoff for battery). |
| A11y plan was one clause; real gaps exist today (no focus-visible, no Escape on dock, no announcements) | high | **Accepted.** Concrete a11y section: `aria-hidden` canvas, DOM buttons, focus-visible, `aria-live` announcements, Escape + focus return. |
| Depth sorting unspecified — all props already outrank the explorer's `z-20` | med | **Accepted.** Single y-sorted draw list; documented as fixing an existing bug. |
| Game-feel essentials absent (camera lock, no feedback, no transitions) | med | **Accepted.** Phase 5 "feel": camera lerp, arrival/interaction feedback, SFX with first-gesture unlock, title/intro stretch. |
| DPR + canvas-sizing strategy missing | med | Covered below. |
| Dead `inspecting`/`nearby` code inherited | med | **Accepted.** Phase 0: real station state machine restores callouts. |
| Nudge cue lives inside Explorer DOM node | low | **Accepted.** Moves to DOM HUD layer in phase 2. |
| Audio needs gesture unlock | low | **Accepted.** Noted in phase 5. |

## Security & reliability — REQUEST_CHANGES (minor)

| Finding | Sev | Disposition |
|---|---|---|
| a11y spec forked ("buttons or overlays") | low | **Accepted.** Real DOM `<button>`s chosen — no overlay drift. |
| Sprite 404 could throw per-frame | low | **Accepted.** Preload + placeholder policy. |

## Performance & platform — REQUEST_CHANGES (blocked on sizing)

| Finding | Sev | Disposition |
|---|---|---|
| No DPR/backing-store strategy | high | **Accepted.** Backing store = `clientWidth × min(devicePixelRatio, 2)`, rebuilt on resize; smoothing re-set after rebuild. |
| Map-scale canvas ≈ 100 MB, exceeds iOS Safari canvas limit | high | **Accepted.** Viewport-sized canvas + camera transform; explicitly not `WORLD_SIZE`. |
| Depth ordering must be a per-frame y-sort | med | **Accepted.** One draw list sorted by `y`. |
| Lazy loop vs ambient particles | med | **Accepted** (shared ticker + idle cutoff + `document.hidden`/`IntersectionObserver`/reduced-motion gating). |
| Keep DOM marker layer instead of JS hit regions | med | **Accepted.** Stations stay DOM buttons in the translated floor; canvas draws behind them. |
| Frame-budget note (full-viewport repaint ~5–8 M px @DPR2) | low | **Accepted.** ~4 ms budget, instrumented via `electricPerformance.ts`. |
| Camera must snap to device pixels; AsciiWaves→canvas text draws are the expensive op | low | **Accepted.** Pixel-snapped camera; waves stay DOM for now (pre-rendered glyph sprites if ported). |

## Verdict after revision

All blocking findings resolved in ADR-0002 rev 2, including the
canvas-sizing trap that blocked the perf review. **Pending human gate.**
