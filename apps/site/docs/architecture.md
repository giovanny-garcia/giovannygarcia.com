# Architecture

A single-page React app that renders an explorable 2D world. The world is
DOM/CSS today; the plan is to move world visuals to `<canvas>` while keeping
UI in the DOM — see [ADR-0002](adr/0002-canvas-world.md).

```
main.tsx → App → World
                   ├─ floor (scrollable map, world-% coordinates)
                   │    ├─ WorldProps      decorative/solid scenery
                   │    ├─ StationMarker   clickable stops
                   │    ├─ Explorer        the player avatar
                   │    └─ MovePing        click destination pulse
                   ├─ FocusDock            station content panel
                   ├─ NoticeHud            announcements / changelog
                   ├─ VisitQuest           "visit every station" tracker
                   └─ mobile d-pad
```

## Coordinate system

Everything is positioned in **world percent** — `(0,0)` to `(100,100)` across
the whole map, regardless of screen size.

- The map is `WORLD_SCALE` (2.2) times the floor viewport, so the map scrolls
  inside a fixed "window" on the page. `WORLD_SIZE` = 220% × 220%.
- `mapCamera(player)` returns the floor's translate offset that keeps the
  explorer centered, clamped to the map edges.
- `viewportPoint(world, camera)` converts world % → viewport % for UI that
  sits in the viewport (dock, waypoint badge).

Pure math lives in [`src/data/world.ts`](../src/data/world.ts) — deliberately
framework-free and unit-testable.

## The frame loop

[`useFloorExplorer`](../src/hooks/useFloorExplorer.ts) owns movement. It keeps
position/keys/target in **refs**, not state, and runs a `requestAnimationFrame`
tick that:

1. merges input sources — held keys (`keysRef`), the mobile pad
   (`padRef`), or a click-to-walk target (`targetRef`),
2. integrates position with `dt` (clamped to 50 ms so tab-switches don't
   teleport the player),
3. resolves collisions (`resolveWorldMovement` — slide along x, then y),
4. updates proximity: `nearestStation` within `PROXIMITY` → `nearbyId`,
   which also marks the station `visited`,
5. calls `onFrameRef.current(pos, moving)` — `paintFloorFrame`, which writes
   `style.transform` / `left` / `top` **directly to DOM nodes**.

React state only changes for discrete events (moving on/off, nearby station,
visited set, click ping). The loop is lazy: it stops when idle and is
re-kicked by input (`kickRef`).

## Stations

`worldStations` is a discriminated union on `kind`:

- `playable` — game entries (`Tiles Ascend`) with tags, screenshot, live URL
- content kinds — `about | log | skills | links | blog | guitar | soon`

Approaching a station lights it (`lit`), shows its `callout` pill, and opens
the **FocusDock** — a panel whose position comes from `dockPlacement`
(sits above or below the station, clamped inside the viewport). Dock bodies
are per-kind components in
[`FocusDock.tsx`](../src/components/world/FocusDock.tsx). Inline `*asterisks*`
in content render as accent text via `AccentText`.

An edge **waypoint** points to the next unvisited station: `edgeWaypoint`
projects it onto the viewport edge with a rotated arrow.

## Props and collision

[`worldProps`](../src/data/worldProps.ts) places scenery (trees, buildings,
lamps…). Solid props get an **ellipse footprint** — explicit per-prop or
derived from `kind` × `scale` — and the explorer (a small circle,
`EXPLORER_RADIUS`) slides along the first free axis when a step lands inside
one.

## Content

Today all writable content is hardcoded in `src/data/` (`blog.ts`, `log.ts`,
`notices.ts`) — publishing requires a redeploy. The planned remote pipeline
keeps content in a separate repo and fetches it at runtime:
[ADR-0001](adr/0001-remote-content.md), usage in
[content-authoring.md](content-authoring.md).

## Deployment

GitHub Pages serves the `gh-pages` branch (built `dist/` + `CNAME`). On push
to `main`, `.github/workflows/site.yml` runs `npm ci` → `npm run build` →
deploys `apps/site/dist` to `gh-pages` (peaceiris/actions-gh-pages, custom
domain via the `cname` option).
