# Pulau Bali True-Scale 3D V5 & Anti-Slop UI Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the circular mini-island into an authentic, true-to-scale **Bali Island 3D projection (`220 x 150` world units)** with Bali's real coastline silhouette (including Bukit Peninsula, Gilimanuk west tip, Bedugul highlands, Kintamani/Gunung Batur caldera, and Denpasar-Sanur urban plain), exact GPS-grounded coordinates for all 12 relationship locations, and a thorough `/antislop-ui` visual + HUD cleanup.

**Architecture:** Replace the circular radius-46 heightfield in `lib/islandTerrain.ts` with a real 2D polygon signed-distance Bali landmass (`lib/baliGeography.ts`) projecting real `(lat, lon)` coordinates onto a `220 x 150` world grid (with a readable micro-scale around Denpasar so all 7 city locations sit cleanly in their real compass & street relationships). Upgrade `proceduralTextures.ts` to eliminate repeating dot-grid artifacts, refine `GameHud.tsx` and modals per `antislop-ui` (remove excessive `rounded-full` pills, cap `backdrop-blur` to <= 2 elements, remove redundant uppercase eyebrows, replace cyan AI glow rings with warm Balinese Penjor/stone markers), and render a true SVG Bali coastline silhouette inside `MinimapModal.tsx`.

**Tech Stack:** Next.js 16 App Router, React 18, TypeScript, Tailwind CSS 3.4, Three.js, Zustand 5, FigCraft collages (`public/collages/*.webp`), Node `tsx --test`.

**Spec:** User V5 brief (2026-12-08) + `antislop`, `antislop-ui`, `antislop-human`, `antislop-layoutmobile`, `antislop-copywriting`, `antislop-code`, `ponytail`.

## Global Constraints

- **True-Scale Bali Projection:** World span `220 x 150` units (`X: -110..+110`, `Z: -75..+75`), explicit scale `1 unit ≈ 0.55 km` island-wide with Denpasar city-core clarity; island boundary uses real Bali coastline polygon (no circular pancake).
- **Anti-Slop UI Audit Fixes:**
  - Zero repeating dot-grid texture artifacts on terrain (R-07).
  - Cap `backdrop-blur` to at most 2 elements globally (R-10).
  - Replace uniform `rounded-full` pill clutter with intentional radius hierarchy (`rounded-lg` / `rounded-xl` for HUD panels & tabs, `rounded-full` only for primary CTAs and circular icon buttons) (R-11).
  - Remove glowing cyan/teal ground rings & light-beam cylinders; replace with warm Balinese Penjor bamboo poles & warm lantern beacons (R-13).
  - Remove redundant wide-tracked uppercase eyebrow labels above headlines where the heading already names the place/context (R-06, R-09).
- **Accessibility & Mobile:** WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` UI edges), `44x44px` minimum tap targets, 3-state responsive reflow (phone `375px`, tablet `768px`, desktop `1280px`), zero horizontal overflow.

## Review Focus

1. **Bali coastline clamping on concave bays & Bukit neck:** Moving or teleporting near the narrow Kuta/Jimbaran isthmus or Gilimanuk tip must clamp cleanly back onto land without getting stuck in ocean water.
2. **Real-world compass accuracy for all 12 locations:** Every location's `(x, z)` must match its real Bali compass relationship (e.g., Pantai Sanur east of Kos Hang Tuah; Kos Hang Tuah east of Renon & Katedral; Rumah Tegal Sari south-southwest of Panjer & UNDIKNAS; Pantai Bali Selatan on Bukit Peninsula south of Sesetan; Bedugul northwest; Gunung Batur northeast; Gilimanuk far west).
3. **Long-distance traversal comfort:** Riding the Vespa scooter across the expanded `220 x 150` Bali island must feel smooth and fast (`24 u/s`) with extended camera fog (`0.0028`) and draw distance (`far = 520`) so distant mountains (Gunung Batur & Bedugul) are majestically visible on the horizon.
4. **Terrain visual smoothness:** Multi-octave organic grass/sand/volcanic texture must show zero repeating stripes or dotted lines at any zoom level (`0.55x..1.85x`).
5. **Minimap SVG alignment:** All 12 location pins and the live yellow player marker on the SVG Bali map in `MinimapModal.tsx` must use the exact same `(x, z) -> (svgX, svgY)` projection as the 3D world so pins land accurately inside the Bali coastline.

---

### Task 1: Real Bali Coastline Polygon, GPS Projection & Expanded Terrain (`220 x 150`)

**Files:**
- Create: `lib/baliGeography.ts` (real Bali coastline polygon vertices, point-in-polygon + signed-distance-to-coast helper, explicit `(lat, lon)` metadata table, and SVG path generator for `MinimapModal`)
- Modify: `lib/islandTerrain.ts` (replace circular `ISLAND_RADIUS = 46` with Bali polygon landmass `WORLD_WIDTH = 220`, `WORLD_DEPTH = 150`, multi-peak volcanic topography: Gunung Batur `1717m` at `(46, -42)` height `16.5`, Gunung Agung silhouette east-northeast `(68, -32)` height `20.0`, Bedugul mountain range `(-6, -34)` height `9.5`, Bukit Peninsula limestone plateau `(6, 60)` height `3.6`, and concave-safe `clampToIsland`)
- Modify: `data/locations.ts` (update all 12 locations with verified real `lat`, `lon`, and true-scale Bali `(x, z)` coordinates)
- Test: `tests/bali-geography.test.ts`, `tests/island-core.test.ts`

**Interfaces:**
- Consumes: Real GPS coordinates of all 12 Bali locations
- Produces:
  - `BALI_COASTLINE: Array<[number, number]>`
  - `signedDistanceToBaliCoast(x: number, z: number): number` (`> 0` inside land, `< 0` in ocean)
  - `BALI_SVG_PATH: string` + `worldToMapPercent(x: number, z: number): { left: number; top: number }`

- [ ] **Step 1: Write failing tests in `tests/bali-geography.test.ts`**
  Assert:
  - Every one of the 12 `LOCATIONS` lies strictly inside `BALI_COASTLINE` (`signedDistanceToBaliCoast(x, z) > 0`).
  - Relative compass checks hold: `Sanur.x > Kos.x > Renon.x > Katedral.x > Kuliner.x > Gilimanuk.x`; `Batur.z < Bedugul.z < Katedral.z < Panjer.z < TegalSari.z < PantaiSelatan.z`.
  - Ocean points `(0, 90)` and `(-105, 50)` return `signedDistanceToBaliCoast < 0` and `clampToIsland` brings them back onto land.
- [ ] **Step 2: Implement `lib/baliGeography.ts`, update `lib/islandTerrain.ts` and `data/locations.ts`**
- [ ] **Step 3: Run `npx tsx --test tests/bali-geography.test.ts tests/island-core.test.ts`**
  Expected: PASS.

---

### Task 2: Anti-Slop 3D Visual Refinement (Zero Dot-Grid Terrain, Real Bali Highways, Penjor Beacons & Horizon)

**Files:**
- Modify: `components/island/proceduralTextures.ts` (replace dotted `terrainDetail` with smooth organic multi-octave FBM noise; refine signpost canvas into clean matte warm-wood/editorial card without heavy pill border)
- Modify: `components/island/buildLocations.ts` (remove glowing cyan AI rings & light pillars; add authentic Balinese **Penjor** curved bamboo celebration poles for unvisited zones, grounded sandstone plazas, and refined signage)
- Modify: `components/island/IslandCanvas.tsx` (render `220 x 150` Bali terrain at `140 x 100` segments, add Gunung Agung volcanic peak silhouette in Karangasem, real Bali highway spline network connecting all 12 zones, `SCOOTER_SPEED = 24`, extended camera `far = 520`, warm atmospheric horizon fog `0.0028`, and zoom range `0.55..2.4` so player can zoom out to admire Bali's coastline!)

**Interfaces:**
- Consumes: `lib/baliGeography.ts`, `lib/islandTerrain.ts`, `data/locations.ts`
- Produces: Clean, organic, true-scale 3D Bali world with zero AI glow slop or texture stripes.

- [ ] **Step 1: Replace `terrainDetail` in `proceduralTextures.ts` with smooth organic FBM meadow texture**
- [ ] **Step 2: Replace cyan rings/pillars in `buildLocations.ts` with Balinese Penjor markers & refined editorial signposts**
- [ ] **Step 3: Upgrade `IslandCanvas.tsx` terrain geometry (`220 x 150`), Gunung Agung background peak, Bali highway network, and `24 u/s` Vespa speed**
- [ ] **Step 4: Run `npx tsc --noEmit`**
  Expected: 0 errors.

---

### Task 3: `/antislop-ui` HUD, True-SVG Bali Minimap & Modal Polish

**Files:**
- Modify: `components/island/hud/MinimapModal.tsx` (replace green circle with real `BALI_SVG_PATH` Bali island coastline map, compass rose `U/T/S/B`, scale bar `Skala ~145 km Barat–Timur`, GPS coordinates per zone, and accurate `worldToMapPercent` pin placement)
- Modify: `components/island/hud/GameHud.tsx` (apply `/antislop-ui` R-10 & R-11 fixes: replace uniform `rounded-full` pill bar with crisp `rounded-xl` solid warm-paper HUD toolbar, remove unnecessary `backdrop-blur` on joystick, keep clean contrast >= 4.5:1)
- Modify: `components/island/hud/TitleOverlay.tsx`, `LockedIslandOverlay.tsx`, `FinaleLetterModal.tsx`, `LocationGalleryModal.tsx`, `components/AdminClient.tsx` (remove redundant wide-tracked uppercase eyebrow labels per R-06/R-09, cap `backdrop-blur` globally to <= 2 elements per R-10, enforce intentional radius hierarchy per R-11)
- Test: `tests/antislop-ui.test.ts` (assert `backdrop-blur` count <= 2 across HUD/modals, zero `tracking-[0.2em]` eyebrow slop, zero cyan glow rings in `buildLocations.ts`)

**Interfaces:**
- Consumes: `BALI_SVG_PATH`, `worldToMapPercent` from `lib/baliGeography.ts`
- Produces: Anti-Slop compliant UI & true-scale Bali SVG minimap.

- [ ] **Step 1: Upgrade `MinimapModal.tsx` with true Bali SVG coastline & scale indicator**
- [ ] **Step 2: Apply `/antislop-ui` radius, blur-cap, and typography polish across HUD & modals**
- [ ] **Step 3: Add automated Anti-Slop UI regression assertions in `tests/antislop-ui.test.ts`**
- [ ] **Step 4: Run `npm test`, `npm run build`, and `npm run build:worker`**
  Expected: All tests PASS, Next.js build & Cloudflare Worker bundle succeed cleanly.

---

### Task 4: Live 3-Viewport QA & Visual Inspection

**Files:**
- Verify live on `http://localhost:3000/` and `http://localhost:3000/?preview=unlocked` across Desktop (`1280x800`), Tablet (`768x1024`), and Mobile (`375x812`).

- [ ] **Step 1: Start production server and inspect zoomed-out Bali coastline, Denpasar layout, Bukit Peninsula, Gunung Batur, and Gilimanuk**
- [ ] **Step 2: Visually verify zero dot-grid artifacts on grass, zero cyan AI rings, crisp Bali SVG minimap, and 0 console errors across all 3 viewports**
