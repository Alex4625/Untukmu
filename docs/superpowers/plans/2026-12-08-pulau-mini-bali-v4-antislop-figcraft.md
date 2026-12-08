# Pulau Mini-Bali 3D V4 (Anti-Slop, FigCraft Collages, Game Camera & Kotak Surat) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Elevate "Untuk Nona, Sayangkuu" from a basic low-poly prototype into a realistic, game-grade 3D Mini-Bali island with orbit/zoom camera & compass-relative controls, expressive detailed characters, FigCraft-designed aesthetic photo collages per zone, an interactive post-candle Kotak Surat powered by a streamlined V4 CMS, clear high-contrast notifications, and a lean codebase pruned via `ponytail-review`.

**Architecture:** Pure Three.js (`WebGLRenderer` with procedural canvas PBR textures, sky dome gradient, animated water ripples, orbit/zoom/pinch camera controller, camera-relative WASD/joystick movement, and detailed articulated chibi couple + retro Vespa scooter) paired with Next.js 16 App Router, Zustand store, FigCraft MCP-generated editorial collages exported to `public/collages/`, a shared accessible `ToastStack` alert system, and a streamlined Cloudflare D1 `/admin` CMS feeding the interactive post-candle `LetterBoxModal`.

**Tech Stack:** Next.js 16 App Router, React 18, TypeScript, Tailwind CSS 3.4, Three.js, Zustand 5, FigCraft MCP (`figcraft`), `sharp`, Web Audio API, Cloudflare Workers (`@opennextjs/cloudflare`), Cloudflare D1 (Drizzle ORM), Node `tsx --test`.

**Spec:** User V4 design brief (2026-12-08) + Anti-Slop suite (`antislop`, `antislop-ui`, `antislop-human`, `antislop-layoutmobile`, `antislop-copywriting`, `antislop-code`) + `figcraft` + `ponytail` + `ponytail-review`.

## Global Constraints

- **Anti-Slop Core & UI:** Zero em dashes (`—`), zero `Sparkles`, zero `animate-pulse`, warm editorial palette (`#F5F0E8` paper, `#1C1A18` ink, `#C96F4B` terracotta, `#2F6E4E` botanical green), WCAG AA contrast verified (`>= 4.5:1` body text, `>= 3:1` UI boundaries), `cursor: pointer` on all enabled controls, visible `:focus-visible` rings, `Escape` closes all modals, `prefers-reduced-motion` respected.
- **Anti-Slop Mobile & Layout:** Distinct mobile reflow (not shrunk desktop), 3-state responsive sizing (phone / tablet / desktop), zero horizontal scroll, `100dvh`, minimum `44x44px` tap targets with clear gaps, safe-area insets on bottom HUD, pinch-to-zoom + drag-orbit never conflict with joystick drag.
- **Anti-Slop Copywriting & Code Hygiene:** Natural human Indonesian addressed to **Nona / Dominika / Sayangkuu** (zero AI buzzwords, zero stacked exclamation marks, zero decorative banner comments or obvious line-by-line comments).
- **Ponytail Lean Discipline:** Delete dead V1/V2 book files and unused dependencies; zero unnecessary wrappers or speculative abstractions; every new module has one clear job and a focused test.
- **Hard Release Gate:** **10 Desember 2026, 00:00 WITA** (`2026-12-09T16:00:00.000Z`). Locked state leaks zero CMS letters, quiz, plans, or media.

## Review Focus

1. **Touch gesture collision on mobile:** Dragging the bottom-left joystick must NOT orbit the camera or trigger pinch-zoom; dragging/pinching the 3D canvas outside the joystick must smoothly orbit and zoom without scrolling the page.
2. **Camera-relative movement & compass inversion:** Rotating camera yaw by 90°, 180°, or 270° must keep "W / Joystick Up" moving visually forward on screen and rotate the HUD compass needle accurately toward the next target.
3. **Empty or multi-letter Kotak Surat state:** Blowing out the candle when CMS has 0 published letters must gracefully fall back to the built-in letter; when CMS has 1..N published letters, every envelope must open, mark as read, and close via `Escape` without trapping focus.
4. **WCAG AA contrast on 3D HUD & Toast alerts:** Notifications, compass pills, and zoom buttons over bright sky or dark ocean/night phases must maintain >= 4.5:1 text contrast and >= 3:1 border contrast at all times.
5. **Admin CMS write & delete feedback:** Saving, toggling publish status, or deleting a letter/quiz/plan in `/admin` must show a clear accessible toast alert (success or concrete error) and never lose unsaved form input on network error.

---

### Task 1: Ponytail Codebase Cleanup & Dead-Code Pruning

**Files:**
- Delete: `components/book/*` (7 legacy book files), `components/island/buildLandmarks.ts`, `components/island/hud/MemoryModal.tsx`, `data/landmarks.ts`, `components/chapters.ts`, `components/ConfettiButton.tsx`, `components/Countdown.tsx`, `components/LockedNotice.tsx`, `components/PageTransition.tsx`, `components/PreviewBanner.tsx`
- Delete obsolete book tests: `tests/book-spreads.test.ts`, `tests/chapters.test.ts`, `tests/page-transitions.test.ts` (keep all D1, Auth, Security, Island, PWA, Anti-Slop tests)
- Modify: `package.json` (remove unused `@react-three/fiber` and `@react-three/drei`), `app/globals.css` (add base-layer `cursor: pointer` on enabled interactive controls + `:focus-visible` high-contrast ring + `prefers-reduced-motion` guard per `antislop-human`)
- Test: `tests/antislop-ui.test.ts`

**Interfaces:**
- Consumes: Existing `app/`, `components/island/`, `tests/`
- Produces: Clean V4-only repository with zero dead book imports and base-layer accessibility CSS.

- [ ] **Step 1: Verify zero live callers of files scheduled for deletion**
  Run grep/PowerShell search across `app/`, `components/`, `lib/` for `components/book`, `buildLandmarks`, `MemoryModal`, `data/landmarks`, `ConfettiButton`, `LockedNotice`, `PreviewBanner`.
- [ ] **Step 2: Remove dead legacy files, obsolete book-only tests, and unused R3F packages**
  Delete the listed dead files and remove `@react-three/fiber` and `@react-three/drei` from `package.json`.
- [ ] **Step 3: Add Anti-Slop Human base-layer CSS in `app/globals.css`**
  Ensure enabled `button, [role="button"], a[href], select, summary` use `cursor: pointer`, disabled controls use `cursor: not-allowed`, `:focus-visible` uses a `2px solid #C96F4B` outline with `2px` offset, and `@media (prefers-reduced-motion: reduce)` disables non-essential transitions.
- [ ] **Step 4: Run `npx tsc --noEmit` and `npm test`**
  Expected: 0 TypeScript errors, all remaining tests PASS.

---

### Task 2: Game-Grade Camera (Orbit, Zoom In/Out, Pinch) & Compass-Relative Movement

**Files:**
- Create: `lib/cameraControls.ts` (pure math module for camera yaw/pitch/zoom clamping, camera-relative movement vector projection, and HUD compass bearing calculation)
- Modify: `components/island/IslandCanvas.tsx` (integrate mouse drag orbit, mouse wheel zoom, 2-finger pinch zoom + 1-finger canvas drag orbit, camera-relative WASD/joystick movement)
- Modify: `store/useIslandStore.ts` (add `cameraZoom` state `0.55..1.85` + `adjustCameraZoom(delta)` + `resetCamera()` + `toast` notification queue)
- Test: `tests/camera-controls.test.ts`

**Interfaces:**
- Consumes: `lib/islandTerrain.ts`, `store/useIslandStore.ts`
- Produces:
  - `projectMoveVector(inputX: number, inputZ: number, cameraYaw: number): { x: number; z: number }`
  - `clampCameraZoom(zoom: number): number` (range `0.55` to `1.85`)
  - `computeCompassHeadingDeg(player: { x: number; z: number }, target: { x: number; z: number }, cameraYaw: number): number`
  - Store actions: `adjustCameraZoom(delta: number)`, `pushToast(toast: ToastInput)`, `dismissToast(id: string)`

- [ ] **Step 1: Write failing tests in `tests/camera-controls.test.ts`**
  Assert:
  - `projectMoveVector(0, -1, 0)` moves along `-Z`; `projectMoveVector(0, -1, Math.PI / 2)` moves along `-X`; `projectMoveVector(0, -1, Math.PI)` moves along `+Z`.
  - `clampCameraZoom(0.1)` returns `0.55`; `clampCameraZoom(5)` returns `1.85`.
  - `computeCompassHeadingDeg` returns `0` when target is directly ahead of current `cameraYaw`, and `90` when target is to the right of current `cameraYaw`.
- [ ] **Step 2: Implement `lib/cameraControls.ts` and extend `store/useIslandStore.ts`**
  Keep math pure and allocation-free for 60fps `requestAnimationFrame`.
- [ ] **Step 3: Wire orbit drag, wheel zoom, touch pinch-zoom, and camera-relative movement into `components/island/IslandCanvas.tsx`**
  - Pointer drag on `<canvas>` adjusts `cameraYaw` (full 360°) and subtle `cameraPitch` (`0.42..0.98` rad).
  - Wheel event and 2-finger pinch adjust `cameraZoom` smoothly.
  - Drag threshold (`> 6px`) prevents accidental building clicks while orbiting.
  - Export live `cameraYawRef` to `GameHud` so the rotating compass arrow reflects real camera heading.
- [ ] **Step 4: Run `npx tsx --test tests/camera-controls.test.ts`**
  Expected: PASS.

---

### Task 3: Realistic 3D Visual Overhaul (PBR Procedural Textures, Rich Bali Architecture & Detailed Couple)

**Files:**
- Create: `components/island/proceduralTextures.ts` (lightweight `<canvas>` procedural textures: organic tropical grass noise, warm sandstone/terracotta Balinese roof tiles, stone paving cobbles, water normal/ripple shimmer, warm sky gradient dome)
- Create: `components/island/buildCharacters.ts` (detailed articulated Alex & Nona chibi characters + realistic vintage Vespa scooter with round headlight bezel, mirrors, leg shield, curved mudguard, license plate, spinning spoked wheels, expressive faces with eyes/blush/smile, distinct hairstyles, clothing layers, backpack, and smooth arm/leg stride + turn-lean animation)
- Modify: `components/island/buildLocations.ts` (upgrade all 12 Bali buildings with architectural depth: window mullions, Balinese roof finials, carved gate reliefs, glowing warm interior windows, tropical coconut palms with curved trunks & frond fans, signage, and softer grounded shadows)
- Modify: `components/island/IslandCanvas.tsx` (integrate sky gradient dome, animated ocean shimmer, textured terrain, palm groves, and upgraded characters)

**Interfaces:**
- Consumes: `data/locations.ts`, `lib/islandTerrain.ts`
- Produces:
  - `createIslandTextures(): IslandTextureSet` (with `.dispose()` cleanup on unmount)
  - `buildDetailedCoupleRig(): DetailedCoupleRig` (with `animate(dt, elapsed, speedRatio, isScooter, turnDelta)` method)

- [ ] **Step 1: Build `components/island/proceduralTextures.ts`**
  Generate crisp, tileable 256px canvas textures (zero external network fetches, ~0 KB bundle impact) + proper `dispose()` to prevent WebGL memory leaks.
- [ ] **Step 2: Build `components/island/buildCharacters.ts`**
  Upgrade Alex & Nona with expressive eyes, eyebrows, warm blush, layered hair (Nona's long dark hair with subtle sway, Alex's glasses & neat hair), articulated arms/legs for natural walking stride, and a detailed cream-and-terracotta Vespa scooter with mirrors, windshield, tail light, and lean-into-turn physics.
- [ ] **Step 3: Upgrade `components/island/buildLocations.ts` & `components/island/IslandCanvas.tsx`**
  Apply Balinese tile/brick/stone textures, coconut palm trees along Sanur & South Bali coasts, warm sky dome shader/gradient, and gentle water waves.
- [ ] **Step 4: Run `npx tsc --noEmit` and verify 0 errors.**

---

### Task 4: FigCraft Aesthetic Photo Collages for All 12 Mini-Bali Zones

**Files:**
- Create: `scripts/generate-figcraft-collages.mjs` (or drive `figcraft` MCP directly for each of the 12 zones to compose an editorial 1440x900 warm-paper scrapbook collage board: polaroid frames, subtle tape accents, date stamps, location header typography, and curated zone photos -> export to `public/collages/<slug>.webp`)
- Modify: `data/locations.ts` (add `collageSrc: string` field to `IslandLocation`)
- Modify: `components/island/hud/LocationGalleryModal.tsx` (feature the FigCraft aesthetic collage as the default "Kolase Estetik" view with full zoom + toggle to "Semua Foto & Video" individual gallery + playable MP4 video)
- Test: `tests/island-core.test.ts` (verify all 12 `public/collages/<slug>.webp` exist on disk)

**Interfaces:**
- Consumes: `figcraft` MCP (`create_node`, `set_properties`, `batch`, `export`), `public/locations/<slug>/*.webp`
- Produces: 12 crisp editorial collages in `public/collages/01-kos-sanur.webp` .. `public/collages/12-dermaga-jogja.webp` + `LocationGalleryModal` collage-first UX.

- [ ] **Step 1: Inspect available FigCraft commands via `figcraft` MCP `list_commands`**
  Confirm image placement and PNG export commands in the active FigCraft session.
- [ ] **Step 2: Compose & export 12 aesthetic editorial collages via FigCraft MCP**
  For each zone (`01-kos-sanur` through `12-dermaga-jogja`), build a balanced 1440x900 warm-paper (`#F5F0E8`) collage with polaroid borders, gentle organic angles (`-2.5°..+2.5°`), location title, area/date caption, and 4–6 zone photos; export PNG and convert to optimized WebP (`< 180 KB` each) in `public/collages/<slug>.webp`.
- [ ] **Step 3: Wire `collageSrc` into `data/locations.ts` and `LocationGalleryModal.tsx`**
  Default tab shows the FigCraft collage board (zoomable `100%/150%/200%`), with a clean segmented toggle `"Kolase"` / `"Foto & Video (N)"` so Nona can admire the collage and inspect every individual photo or play the zone's MP4 video.
- [ ] **Step 4: Run `npm test`**
  Expected: All 12 collages + 88 media files verified on disk.

---

### Task 5: Post-Candle Interactive "Kotak Surat" (Letter Box) & Clear Accessible Toast/Alert System

**Files:**
- Create: `components/island/hud/ToastStack.tsx` (accessible `role="status"` / `aria-live="polite"` toast notifications with icon + clear text + dismiss button, high-contrast `#1C1A18` / `#F5F0E8` / `#2F6E4E` / `#B84A39`, auto-dismiss after 4.5s)
- Modify: `components/island/hud/FinaleLetterModal.tsx` -> upgrade into **Kotak Surat (Interactive Letter Box)** opened right after blowing out the candle & fireworks:
  - Displays a tactile wooden/paper Letter Box containing **every Published letter from CMS (`letters`)** as individual envelopes (plus fallback birthday letter if CMS has none yet)
  - Clicking an envelope opens the full letter reading view with prev/next letter navigation, read-status checkmark, and signature
  - Works seamlessly on mobile (single-column stacked envelopes) and desktop (2-column envelope grid + focused reading sheet)
- Modify: `components/island/hud/GameHud.tsx` (add compact `+` / `-` zoom & reset-camera buttons, live rotating compass needle synced to `cameraYawRef`, distinct mobile bottom-safe layout with zero crowding, and trigger clear toasts on zone unlock, mode switch, and fast-travel arrival)
- Test: `tests/antislop-ui.test.ts` (verify WCAG AA color pairs via contrast formula, `ToastStack` aria-live, Escape support, and Kotak Surat envelope rendering)

**Interfaces:**
- Consumes: `useIslandStore` (`toasts`, `pushToast`, `dismissToast`, `cameraZoom`, `adjustCameraZoom`), `Letter[]` from D1 CMS
- Produces: `<ToastStack />`, upgraded `<FinaleLetterModal letters={letters} ... />`, upgraded `<GameHud cameraYawRef={...} />`

- [ ] **Step 1: Create `components/island/hud/ToastStack.tsx`**
  Support `info`, `success`, `warning`, `error` variants with icons + plain Indonesian text (never color-only per `antislop-human`).
- [ ] **Step 2: Upgrade `components/island/hud/FinaleLetterModal.tsx` into the Interactive Kotak Surat**
  Accept `letters: Letter[]`, `finalMessage`, `birthdayMessage`. When `letters.length > 0`, show the sealed/opened envelope grid (and include a dedicated "Surat Utama Ulang Tahun" envelope from `finalMessage` if set) so Alex can author unlimited letters in `/admin` and Nona opens each one from the box after blowing out the candle.
- [ ] **Step 3: Upgrade `components/island/hud/GameHud.tsx` for game-grade controls & mobile reflow**
  - Add rotating compass dial synced to `cameraYawRef`.
  - Add accessible `Zoom In (+)` / `Zoom Out (-)` / `Reset Kamera` controls (`44x44px` targets).
  - Fire clear toasts on transport toggle, fast-travel arrival, new zone unlocked, and summit cake ready.
- [ ] **Step 4: Run `npx tsc --noEmit` and `npm test`.**

---

### Task 6: Streamline `/admin` CMS for V4 Pulau Mini-Bali & Full Live QA

**Files:**
- Modify: `components/AdminClient.tsx` (align tabs & copy 100% with V4 Pulau Mini-Bali: focus on **Kotak Surat (`letters`)**, **Mini Quiz (`quiz_questions`)**, **Rencana & Wishlist (`plans`)**, **Pesan Utama & Musik (`site_settings`)**; remove obsolete book-chapter wording; replace any raw alerts with crisp inline/toast feedback; ensure WCAG AA contrast and mobile responsiveness)
- Modify: `app/page.tsx` (pass `letters` cleanly to `IslandExperienceLoader` -> `FinaleLetterModal`)
- Test: Full verification suite (`npx tsc --noEmit`, `npm test`, `npm run build`, `npm run build:worker`, live browser QA on desktop `1280x800`, tablet `768x1024`, and mobile `375x812`).

**Interfaces:**
- Consumes: `/api/admin/content`, `/api/admin/content/[resource]`
- Produces: Clean V4 Admin CMS directly powering the post-candle Kotak Surat, Mini Quiz, Plans, and Music.

- [ ] **Step 1: Refactor `components/AdminClient.tsx` tabs, copy, and toast alerts**
  - Rename sidebar/header to `"Untuk Nona · Panel Pulau Mini-Bali"` (zero "Buku Kenangan / 7 Chapter" leftovers).
  - Keep primary tabs: `Kotak Surat` (with clear note: *"Setiap surat Published akan muncul di dalam Kotak Surat setelah Nona meniup lilin di Puncak Gunung Batur"*), `Mini Quiz`, `Rencana`, `Pesan & Musik`.
  - Add clear success/error toast feedback on create, update, publish toggle, and delete.
  - Verify mobile layout reflows cleanly (horizontal scrollable tab pills on narrow screens instead of squeezed desktop sidebar).
- [ ] **Step 2: Run full test suite, TypeScript check, Next.js build, and Cloudflare Worker build**
  Run: `npx tsc --noEmit`, `npm test`, `npm run build`, `npm run build:worker`.
- [ ] **Step 3: Run live browser QA across Desktop (`1280x800`), Tablet (`768x1024`), and Mobile (`375x812`)**
  Verify:
  - Drag-orbit camera rotation + zoom in/out + compass rotation + camera-relative movement
  - Upgraded 3D buildings & detailed characters + Vespa scooter
  - FigCraft editorial collage inside `LocationGalleryModal` + photo zoom + MP4 video
  - Toast notifications on actions
  - Blowing out the candle on Gunung Batur -> Kotak Surat opens with CMS letters
  - `/admin` login, creating/previewing a letter in Kotak Surat, and 0 console errors.
