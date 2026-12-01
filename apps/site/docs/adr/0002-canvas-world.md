# ADR-0002: Render the world on canvas, keep UI in the DOM

Status: proposed (revised after MITL review pass — see
docs/reviews/0002-canvas-world.review.md)
Date: 2026-10-19

## Context

World visuals are hand-built CSS: the explorer is stacked gradient divs,
props are CSS shapes, the floor is a grid gradient. To make the site *feel
like a game* — authored sprite art, real animation cycles, particles — we
need a rendering surface that isn't fighting the layout engine.

## Options considered

1. **Keep DOM, swap in sprite `<img>`s** — `steps()` animation on sheets.
   Cheap, but every prop/marker stays a DOM node; real animation is awkward.
2. **Canvas world layer + DOM UI** — one canvas draws floor/props/explorer;
   HUD, dock, labels, and controls stay DOM/React.
3. **WebGL (pixi.js etc.)** — engine power far past this world's needs.

## Decision

Option 2, with these explicit contracts (all surfaced by review):

### Rendering surface

- **One viewport-sized `<canvas>`** inside the floor frame — never sized to
  `WORLD_SIZE`. A 220%×220% map canvas at DPR 2 is ~100 MB of backing store
  and exceeds iOS Safari's canvas limit. Backing store =
  `clientWidth × min(devicePixelRatio, 2)` (precedent: `DPR_CAP` in
  `ElectricBorder.tsx`), rebuilt on resize via `ResizeObserver`.
- Draw in **camera space**: `ctx.setTransform` from `mapCamera`, snapped to
  device pixels before drawing so pixel art doesn't shimmer on fractional
  camera values. `imageSmoothingEnabled = false` — and re-set it after any
  backing-store rebuild (it resets on resize).
- **Layering**: the canvas sits *under* the existing translated floor
  container. Station `<button>`s, labels, AsciiWaves, and MovePing stay DOM
  inside that container — hit-testing, focus, and accessibility stay free,
  and `onFloorPointer`'s bounding-rect math is untouched. No JS hit
  regions needed.
- **One y-sorted draw list**: floor → entities sorted by `y` (painter's
  algorithm). This replaces the z-index stack and *fixes a real bug*:
  today props use `zIndex: floor(y*10)+4` while the explorer is `z-20`, so
  props north of the player draw in front of it too.
- Frame budget ~4 ms. Fewer than ~100 draws; instrument with the existing
  `electricPerformance.ts` pattern.

### Time source

The walk loop is deliberately lazy — it kills its rAF when input stops —
but idle cycles and particles are functions of *time*, not position.
Generalize the shared-ticker pattern `ElectricBorder` already uses: a
module-level rAF registry gated by `wantsLoop()` (visible via
`IntersectionObserver`, not `document.hidden`, not
`prefers-reduced-motion`). The world renderer subscribes; ambient loops
additionally stop after ~30 s of no input for battery. Draw is then a
function of **position + data + time**, and `paintFloorFrame` becomes the
movement-driven invalidate while the ticker owns continuous animation.

Repaint triggers: movement frames, resize/DPR change, sprite-load
completion, and station-state changes that reach canvas visuals.

### Phases

0. **Station state fix (pre-work, not canvas)** — `inspecting` and `nearby`
   are the same memo in `World.tsx`, so the callout badge and
   `ElectricBorder active` are dead code today. Replace with a real state
   machine: `idle → attention → near (callout pill shows) → open (dock)`,
   using two proximity radii. Restores the authored `callout` copy on all
   8 stations.
1. **Floor tileset** — canvas goes in *under* everything first; DOM props
   keep working on top, no inter-phase layering regression.
2. **Explorer sprite** — sprite sheet (idle + walk, left/right flip);
   the DOM explorer and the nudge cue move to the DOM HUD layer.
3. **Prop sprites** — sprite per `WorldPropKind` × `variant`; placement,
   rotation, scale, collision stay in `worldProps` (art is skin, data is
   physics). Sprites enter the shared y-sorted draw list.
4. **Station sprites** — art for the 8 station kinds drawn beneath the DOM
   buttons. Keep/port: AsciiWaves stays DOM initially (112 spans is
   acceptable); `station-attention` pulse ports to canvas or drops when
   sprites land; `ElectricBorder` keeps wrapping the playable dock panel
   (UI, not world).
5. **Feel** — camera easing (lerp toward `mapCamera` target instead of a
   hard lock), arrival/interaction feedback, footstep dust, ambient
   particles, optional SFX (first-gesture audio unlock, mute toggle).
   Stretch: title/intro state.

### Accessibility

- `canvas` is `aria-hidden`; stations remain real DOM `<button>`s in the
  translated floor, positioned over their sprites.
- Add what today lacks: `focus-visible` styles on station buttons, an
  `aria-live="polite"` region announcing approach/dock-open, Escape to
  close the dock with focus returning to the station.
- Ambient motion gates on `prefers-reduced-motion` via `matchMedia` —
  canvas animation must not bypass the CSS gate that exists today.

### Assets

- `public/assets/` layout documented in the sprite manifest; sprite
  metadata (frame size, cycle length, anchor point) lives in a manifest
  file next to the sheets, not in components.
- Preload before first frame; a missing sprite draws a placeholder tile
  and logs — never throws inside the draw loop.

## Consequences

- The world becomes one canvas + a DOM overlay layer; React still owns
  `nearbyId`/`visited`/dock state.
- DOM `<button>` markers mean keyboard/screen-reader parity is preserved
  through every phase.
- The lazy-loop ↔ animation conflict is resolved by the shared ticker,
  with an explicit idle/battery/reduced-motion policy.
