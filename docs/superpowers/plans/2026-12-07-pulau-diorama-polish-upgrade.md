# Pulau Diorama 3D V2 — Anti-Slop Polish & Visual Upgrade Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Elevate the 3D Diorama Island ("Untuk Sayangku") from a working MVP into a studio-crafted, warm editorial 3D experience by removing all AI-slop patterns (em dashes, generic sparkle icons, excessive glassmorphism/pill radii, endless pulse, small tap targets) and upgrading the 3D diorama with studio tone mapping, clouds, shoreline foam, sun/moon arc, dusk fireflies, 3D landmark thumbnail signboards, richer chibi animations, and keyboard-accessible editorial HUD/modals.

**Architecture:** All upgrades build directly on the pure Three.js engine (`components/island/IslandCanvas.tsx`, `components/island/buildLandmarks.ts`) and editorial HUD components (`components/island/hud/*`), keeping zero R3F/React-19 conflicts, zero new heavy dependencies, and full compatibility with Cloudflare Workers, D1, R2, and PWA.

**Tech Stack:** Three.js (ACESFilmic tone mapping, HemisphereLight, InstancedMesh, Points, lazy TextureLoader), Next.js 16 App Router, TypeScript, Tailwind CSS 3.4, Zustand, Web Audio API.

**Spec & Direction:**
- Product spec: [prd_untuk_sayangku_pulau_diorama_3d_v2.md](file:///c:/ULTAH-101225/prd_untuk_sayangku_pulau_diorama_3d_v2.md)
- Visual identity: Warm Editorial Paper & Terracotta matching the 13 `exports_png/` spreads (`#F5F0E8` warm paper, `#1C1A18` matte charcoal ink, `#C96F4B` terracotta accent, Cormorant Garamond display serif + DM Sans body).
- Anti-Slop Dials: **ENERGY 2** (intimate, editorial, heartfelt), **RHYTHM 2** (calm 3D island exploration punctuated by crisp full-screen magazine spreads), **MOTION 3** (choreographed camera, drifting clouds, fireflies, fireworks, respecting `prefers-reduced-motion`).

## Global Constraints

- **R-02 (No Em Dashes):** Zero `—` characters anywhere in UI copy, metadata, or manifest descriptions; use `,`, `·`, `:`, or `()`.
- **R-03 (Mobile Tap Targets & Responsive):** Every interactive button/control is at least `44px x 44px` (`min-h-[44px] min-w-[44px]`), zero horizontal overflow on 375px portrait viewports.
- **R-04 (No Generic AI Icons):** Remove all `<Sparkles />` icons; use purposeful editorial/nautical icons (`Compass`, `Volume2`, `BookOpen`, `Flame`, `ChevronLeft/Right`, `X`) with `aria-hidden="true"`.
- **R-10 & R-11 (Glassmorphism & Radius Discipline):** Limit `backdrop-blur` to at most 2 focal overlays (`MemoryModal`/`FinaleLetterModal` dark scrim and `TitleOverlay` card); use solid warm paper (`#F5F0E8`) or matte charcoal (`#1C1A18`) with crisp hairline borders for HUD controls, and consistent `rounded-xl` / `rounded-lg` editorial geometry (reserving `rounded-full` only for circular 44px icon controls).
- **R-19 (Purposeful Motion):** Remove `animate-pulse` from buttons; honor `prefers-reduced-motion: reduce` by dampening non-essential ambient bobbing/drifting.
- **R-32 & R-39 & R-40 (Accessibility & Performance):** `Escape` closes every modal/drawer/menu; visible `focus-visible:ring-2 focus-visible:ring-[#C96F4B]` on all controls; explicit `width={1440} height={810}` on spread `<img>` elements; `cursor-pointer` on all enabled controls.
- **Mobile 3D Budget:** Keep `<canvas>` DPR capped at `[1, 2]`, shadow map `512x512`, fireflies <= 90 points, clouds <= 8 low-poly clusters, lazy-loaded 512px WebP landmark easel textures.

## Review Focus

1. **Auto-opening Bab I immediately on clicking "Mulai":** The couple must spawn ~3.8 units away from Bab I facing the blue-gift dock so Nona experiences walking onto the island before Bab I opens.
2. **PreviewBanner overlapping TitleOverlay:** When `phase === 'TITLE'`, `PreviewBanner` must not collide with the title card; tuck it cleanly at bottom-left or hide while `TITLE` is active and show during `EXPLORING`.
3. **Keyboard-only modal navigation:** Opening any memory modal, finale letter, chapters drawer, or control help modal must trap/handle `Escape` to close cleanly without leaving stale state.
4. **Re-opening an already-unlocked landmark in-world:** Approaching an unlocked landmark should surface a calm contextual HUD button (`Buka Bab X`) instead of auto-popping the modal repeatedly, while clicking the landmark still opens it directly.
5. **MemoryModal image layout shift & mobile zoom:** Spread images must declare intrinsic `width={1440} height={810}` (`aspect-[16/9]`), support stepped zoom (`100%` / `150%` / `200%`), and allow flipping Prev/Next across unlocked chapters.

---

### Task 1: Studio 3D Diorama Atmosphere & Environment Upgrade

**Files:**
- Modify: `components/island/IslandCanvas.tsx`
- Modify: `lib/islandTerrain.ts` (add `SPAWN_POINT` helper keeping spawn >= 3.5 units from Bab I)
- Test: `tests/island-core.test.ts` (add test asserting spawn point is inside `PLAYABLE_RADIUS` and >= 3.2 units from Bab I so clicking "Mulai" never auto-triggers Bab I)

**Interfaces:**
- Produces in `lib/islandTerrain.ts`: `export function getSpawnPoint(): { x: number; z: number }`
- Produces in `IslandCanvas.tsx`:
  - `renderer.toneMapping = THREE.ACESFilmicToneMapping`, `renderer.toneMappingExposure = 1.08`
  - Warm `HemisphereLight('#FFF6E8', '#8D6B58', 0.55)` synced with atmosphere phase
  - Shoreline animated foam ring (`RingGeometry` around `r = 18.6..19.5`)
  - 7 low-poly drifting cloud clusters (tinted cream/peach/slate by atmosphere)
  - Rising/setting Sun & Moon celestial orb arc matching progress `0..1`
  - 80 golden firefly particles (`THREE.Points`) fading in during dusk/night

- [ ] **Step 1: Add failing spawn-distance test in `tests/island-core.test.ts`**

Assert `getSpawnPoint()` is inside `PLAYABLE_RADIUS` and distance to `LANDMARKS[0]` is between `3.2` and `5.5` units.

- [ ] **Step 2: Run test to verify RED**

Run: `npx tsx --test tests/island-core.test.ts`
Expected: FAIL (`getSpawnPoint` not exported).

- [ ] **Step 3: Implement `getSpawnPoint()` in `lib/islandTerrain.ts` and upgrade atmosphere/environment in `components/island/IslandCanvas.tsx`**

- Add `ACESFilmicToneMapping`, `HemisphereLight`, shoreline foam ring, 7 low-poly drifting clouds, Sun/Moon orb arc, and 80 dusk/night fireflies.
- Respect `window.matchMedia('(prefers-reduced-motion: reduce)').matches` to slow/calm ambient motion.

- [ ] **Step 4: Run test to verify GREEN**

Run: `npx tsx --test tests/island-core.test.ts`
Expected: PASS.

---

### Task 2: 3D Landmark Thumbnail Easels, Richer Chibi Animation, & In-World Revisit Prompt

**Files:**
- Modify: `components/island/buildLandmarks.ts`
- Modify: `components/island/IslandCanvas.tsx`
- Modify: `store/useIslandStore.ts` (add `nearbyUnlockedId: number | null` and `setNearbyUnlockedId` — transient, NOT persisted)
- Test: `tests/island-core.test.ts` (assert `nearbyUnlockedId` updates cleanly and is excluded from persisted partialize)

**Interfaces:**
- Modifies `buildLandmarks.ts`: adds a miniature angled wooden easel beside each landmark displaying the 512px WebP thumbnail (`lm.thumbUrl`) via `THREE.TextureLoader`, gently illuminated once unlocked.
- Modifies `IslandCanvas.tsx`:
  - Adds soft dark contact shadow discs under both chibi characters.
  - Adds arm & leg stride swing during walking, gentle idle breathing, and a tiny rising terracotta heart above the couple when standing shoulder-to-shoulder near a landmark or summit.
  - Updates `useIslandStore.getState().setNearbyUnlockedId(id)` when the player stands within `3.6` units of an already-unlocked landmark (without auto-popping the modal).

- [ ] **Step 1: Add failing store test for `nearbyUnlockedId` in `tests/island-core.test.ts`**
- [ ] **Step 2: Run test to verify RED**
- [ ] **Step 3: Implement `nearbyUnlockedId` in `store/useIslandStore.ts`, wooden thumbnail easels in `components/island/buildLandmarks.ts`, and chibi animations + contact shadows + heart motif in `components/island/IslandCanvas.tsx`**
- [ ] **Step 4: Run `npx tsx --test tests/island-core.test.ts` and `npx tsc --noEmit` to verify GREEN**

---

### Task 3: Anti-Slop Editorial HUD, Modals, Accessibility, & Copy Polish

**Files:**
- Modify: `components/island/hud/TitleOverlay.tsx`
- Modify: `components/island/hud/GameHud.tsx`
- Modify: `components/island/hud/MemoryModal.tsx`
- Modify: `components/island/hud/FinaleLetterModal.tsx`
- Modify: `components/island/IslandExperience.tsx`
- Modify: `components/pwa/PwaRegister.tsx`
- Modify: `app/manifest.ts`
- Test: `tests/antislop-ui.test.ts`

**Interfaces:**
- Removes every em dash (`—`) across all island/PWA UI files and `app/manifest.ts` (R-02).
- Removes every `<Sparkles />` icon across island HUD/modals (R-04).
- Applies editorial surface hierarchy: warm paper `#F5F0E8` / matte charcoal `#1C1A18` with crisp hairline borders, `rounded-xl` / `rounded-lg` geometry, `backdrop-blur` capped to at most 2 focal overlays (R-10, R-11).
- Upgrades all interactive buttons to `min-h-[44px] min-w-[44px]`, `cursor-pointer`, and `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C96F4B]` (R-03, R-32, R-39).
- Adds `Escape` key handler to close `MemoryModal`, `FinaleLetterModal`, Chapters Drawer, Help Modal, and Navigation Menu (R-32).
- Adds `width={1440} height={810}` and stepped zoom (`100%` / `150%` / `200%`) + Prev/Next unlocked chapter navigation to `MemoryModal` (R-40).
- Adds contextual in-world revisit pill in `GameHud` when `nearbyUnlockedId !== null` (`"Lihat Kembali · Bab X"`).
- Removes `animate-pulse` on the cake prompt button (R-19).
- Prevents `PreviewBanner` from colliding with `TitleOverlay` by hiding it during `TITLE` and displaying it neatly during exploration.

- [ ] **Step 1: Write failing Anti-Slop static audit test `tests/antislop-ui.test.ts`**

Assert across `components/island/**`, `components/pwa/PwaRegister.tsx`, and `app/manifest.ts`:
- Zero em dashes (`—`) in UI strings
- Zero `Sparkles` imports
- Zero `animate-pulse` classes
- Explicit `width={1440}` and `height={810}` on spread `<img>` tags
- `Escape` key listener present in `MemoryModal.tsx`, `FinaleLetterModal.tsx`, and `GameHud.tsx`

- [ ] **Step 2: Run test to verify RED**

Run: `npx tsx --test tests/antislop-ui.test.ts`
Expected: FAIL on em dashes, Sparkles, animate-pulse, Escape handlers, and img dimensions.

- [ ] **Step 3: Apply the editorial Anti-Slop polish across all HUD, Modal, PWA, and manifest files**
- [ ] **Step 4: Run `npx tsx --test tests/antislop-ui.test.ts` to verify GREEN**

---

### Task 4: Delivery Gate Verification (Tests, Lint, Build, Worker Build, & Live Browser Click-Through)

**Files:**
- Verify all touched files + live preview in browser.

- [ ] **Step 1: Run full test suite (`npm test`), TypeScript (`npx tsc --noEmit`), and ESLint on all island/PWA files**
- [ ] **Step 2: Run `npm run build` and `npm run build:worker`**
- [ ] **Step 3: Run live browser click-through (R-35)** on `http://localhost:3000/?preview=unlocked` (desktop + mobile viewport) verifying:
  - TitleOverlay renders cleanly with no PreviewBanner collision and 0 console errors
  - Clicking "Mulai" lands on the beach looking at Bab I without auto-popping the modal
  - Tapping/walking into Bab I opens `MemoryModal`, zoom toggle works, `Escape` closes it
  - Progress drawer opens/closes, Menu dropdown opens/closes, Mute toggle changes state, Compass points to next landmark
  - Report element-by-element click-through evidence.
