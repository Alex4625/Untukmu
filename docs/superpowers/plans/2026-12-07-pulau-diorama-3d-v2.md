# Pulau Diorama 3D V2 ("Untuk Sayangku") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Overhaul the post-unlock home page (`/`) into an interactive low-poly 3D diorama island game (Three.js / R3F v8) with 12 chronological memory landmarks, a birthday cake finale, Web Audio SFX, and installable PWA support, while keeping the server-side Dec 10 release gate, Cloudflare Workers/D1/R2 stack, and existing V2 routes intact.

**Architecture:** `app/page.tsx` remains a Server Component enforcing the release gate via `getPublicContent(isPreview)`. When locked, it renders `DeskSurface` + `LockedBook` with zero unlocked content sent to the client; when unlocked (or `?preview=unlocked`), it renders a client-only `IslandExperience` (`next/dynamic` with `ssr: false`) backed by a persisted Zustand store, static WebP spreads in `public/spreads/`, procedural Three.js primitives, and a lightweight PWA layer (`app/manifest.ts`, `public/sw.js`, `PwaRegister`).

**Tech Stack:** Next.js 16 (App Router), React 18 (`18.3.1`), TypeScript, Tailwind CSS 3.4, `three`, `@react-three/fiber@^8.17.10`, `@react-three/drei@^9.114.0`, `zustand@^5.0.0`, `sharp` (build-time asset script), Web Audio API, Cloudflare Workers (`@opennextjs/cloudflare`), D1 (Drizzle ORM).

**Spec:** [prd_untuk_sayangku_pulau_diorama_3d_v2.md](file:///c:/ULTAH-101225/prd_untuk_sayangku_pulau_diorama_3d_v2.md) (approved decision: Option 1 — static WebP spreads stored in `public/spreads/`).

## Global Constraints

- **React 18 compatibility:** Must use `@react-three/fiber@^8.17.10` and `@react-three/drei@^9.114.0` (never R3F v9).
- **Root directory convention:** This repo does not use `src/`; all new modules live at root (`app/`, `components/`, `data/`, `lib/`, `store/`, `public/`, `scripts/`, `tests/`).
- **Zero external 3D models or heavy physics:** All 12 landmarks, terrain, chibi couple, and summit cake are built 100% from Three.js primitives and `InstancedMesh` (<= 150 vegetation/decor instances); movement uses analytical `getTerrainHeight(x, z)` clamping.
- **Release gate integrity:** Before `2026-12-09T16:00:00.000Z` (unless valid `?preview=unlocked`), `/` renders `LockedBook` and does not send finale letters or unlocked DB records to the client.
- **Performance targets:** `<Canvas dpr={[1, 2]}>`, `shadow-mapSize={[512, 512]}`, lazy-loaded hi-res WebP spreads only when a modal opens, 0 KB Web Audio SFX, network-first HTML/API and runtime cache-first media in `sw.js`.
- **Existing V2 preservation:** `/hub`, `/timeline`, `/gallery`, `/letters`, `/memory-box`, `/quiz`, `/plans`, `/admin`, and `AudioProvider` remain functional; old `UnifiedBookExperience` is accessible at `/book`.

## Review Focus

1. **Corrupted or unavailable `localStorage` (Safari Private Mode / cleared storage):** `useIslandStore` must not crash hydration or state updates if `localStorage` throws or holds malformed JSON.
2. **Double-triggering landmark modal or blowing cake twice:** Walking near an already-open landmark or tapping the cake repeatedly must not stack modals, duplicate IDs in `unlockedIds`, or restart fireworks mid-sequence.
3. **iOS Safari AudioContext & `<audio>` autoplay restriction:** Pressing "Mulai" / "Lanjutkan Perjalanan" must call explicit `AudioProvider.play()` (never toggle off if already playing) and `unlockAudioContext()` synchronously inside the user click handler.
4. **Out-of-bounds tap or WASD movement into the ocean:** `clampToIsland(x, z)` must smoothly constrain coordinates inside the playable island radius without NaN or snapping artifacts at `(0, 0)`.
5. **Service Worker caching stale release-gate HTML or `/api/*`:** `public/sw.js` must never serve cached HTML/API responses before checking the network, ensuring the Dec 10 unlock transitions immediately.

---

### Task 1: Dependencies, Spread WebP Pipeline, & PWA Icons

**Files:**
- Modify: `package.json`
- Create: `scripts/convert-spreads.mjs`
- Create (generated): `public/spreads/thumb/01.webp` .. `public/spreads/thumb/13.webp`
- Create (generated): `public/spreads/full/01.webp` .. `public/spreads/full/13.webp`
- Create (generated): `public/icons/icon-192.png`, `public/icons/icon-512.png`
- Test: `tests/island-assets.test.ts`

**Interfaces:**
- Produces: Static assets at `/spreads/thumb/{01..13}.webp` (512px wide, q75), `/spreads/full/{01..13}.webp` (1440px wide, q82), `/icons/icon-192.png`, `/icons/icon-512.png`.

- [ ] **Step 1: Install React-18-compatible 3D/state dependencies and `sharp`**

Run: `npm install three @react-three/fiber@^8.17.10 @react-three/drei@^9.114.0 zustand@^5.0.0 && npm install -D @types/three sharp`
(In PowerShell 5.1, run as two commands separated by `;`.)
Expected: `package.json` includes `three`, `@react-three/fiber` (8.x), `@react-three/drei` (9.x), `zustand` (5.x), `@types/three`, `sharp` with zero React 19 peer mismatch errors.

- [ ] **Step 2: Write the failing asset verification test**

Create `tests/island-assets.test.ts`:
```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('all 13 thumb and full WebP spreads exist within size budgets', () => {
  for (let i = 1; i <= 13; i++) {
    const id = String(i).padStart(2, '0');
    const thumbPath = path.join(process.cwd(), 'public', 'spreads', 'thumb', `${id}.webp`);
    const fullPath = path.join(process.cwd(), 'public', 'spreads', 'full', `${id}.webp`);
    assert.ok(fs.existsSync(thumbPath), `Missing ${thumbPath}`);
    assert.ok(fs.existsSync(fullPath), `Missing ${fullPath}`);
    assert.ok(fs.statSync(thumbPath).size < 120 * 1024, `Thumb ${id} exceeds 120KB`);
    assert.ok(fs.statSync(fullPath).size < 450 * 1024, `Full ${id} exceeds 450KB`);
  }
});

test('PWA icons 192 and 512 exist', () => {
  for (const size of [192, 512]) {
    const iconPath = path.join(process.cwd(), 'public', 'icons', `icon-${size}.png`);
    assert.ok(fs.existsSync(iconPath), `Missing ${iconPath}`);
    assert.ok(fs.statSync(iconPath).size > 1000, `Icon ${size} is unexpectedly empty`);
  }
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx tsx --test tests/island-assets.test.ts`
Expected: FAIL with missing `public/spreads/thumb/01.webp`.

- [ ] **Step 4: Create `scripts/convert-spreads.mjs` and run it**

Implement `scripts/convert-spreads.mjs` using `sharp`:
- Reads `exports_png/` sorted alphabetically (`01_...` through `13_...`).
- Writes `public/spreads/thumb/{01..13}.webp` (`resize({ width: 512, withoutEnlargement: true }).webp({ quality: 75 })`).
- Writes `public/spreads/full/{01..13}.webp` (`resize({ width: 1440, withoutEnlargement: true }).webp({ quality: 82 })`).
- Generates warm editorial SVG-to-PNG PWA icons (`public/icons/icon-192.png` and `public/icons/icon-512.png`, background `#1C1A18`, warm `#F5F0E8` / `#C96F4B` island/heart monogram).

Run: `node scripts/convert-spreads.mjs`
Expected: Logs 13 converted pairs + 2 icons with total full size ~2 MB.

- [ ] **Step 5: Run asset test to verify it passes**

Run: `npx tsx --test tests/island-assets.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

Run: `git add package.json package-lock.json scripts/convert-spreads.mjs public/spreads public/icons tests/island-assets.test.ts; git commit -m "feat: add 3D dependencies, WebP spread pipeline, and PWA icons"`

---

### Task 2: Island Data Config, Terrain Math, & Zustand State Store

**Files:**
- Create: `data/landmarks.ts`
- Create: `lib/islandTerrain.ts`
- Create: `store/useIslandStore.ts`
- Test: `tests/island-core.test.ts`

**Interfaces:**
- Produces in `data/landmarks.ts`:
  - `export interface LandmarkConfig { id: number; roman: string; title: string; dateLabel: string; zone: string; kind: 'dock' | 'christmas' | 'valentine' | 'hill' | 'bike' | 'beach' | 'july' | 'gate' | 'photobooth' | 'mountain' | 'cinema' | 'november'; x: number; z: number; thumbUrl: string; fullUrl: string; whisper: string; }`
  - `export const LANDMARKS: LandmarkConfig[]` (12 items, `id` 1..12, exact titles & whisper notes from PRD §4.3)
  - `export const FINALE_SPREAD = { id: 13, roman: 'XIII', title: 'Genap Satu Tahun', thumbUrl: '/spreads/thumb/13.webp', fullUrl: '/spreads/full/13.webp' }`
  - `export const FALLBACK_FINALE_LETTER: string` (exact 6-paragraph text from PRD §5.2)
- Produces in `lib/islandTerrain.ts`:
  - `export const ISLAND_RADIUS = 19;`
  - `export const PLAYABLE_RADIUS = 17.2;`
  - `export const SUMMIT_HEIGHT = 5.5;`
  - `export const LANDMARK_TRIGGER_RADIUS = 2.2;`
  - `export function getTerrainHeight(x: number, z: number): number`
  - `export function clampToIsland(x: number, z: number): { x: number; z: number }`
  - `export function findCompassTarget(playerPos: { x: number; z: number }, unlockedIds: number[]): { x: number; z: number; label: string; distance: number; isSummit: boolean }`
  - `export function getAtmosphereState(unlockedCount: number): { phase: 'morning' | 'dusk' | 'night'; progress: number; skyColor: string; fogColor: string; ambientIntensity: number; sunColor: string; sunIntensity: number; lanternsOn: boolean; starsOpacity: number }`
- Produces in `store/useIslandStore.ts`:
  - `export type IslandPhase = 'TITLE' | 'EXPLORING' | 'VIEWING_MEMORY' | 'SUMMIT_UNLOCKING' | 'FINALE_CAKE' | 'FINALE_FIREWORKS' | 'FINALE_LETTER';`
  - `export interface IslandState { phase: IslandPhase; unlockedIds: number[]; activeMemoryId: number | null; isCakeBlown: boolean; sfxMuted: boolean; unlockMemory: (id: number) => void; openMemory: (id: number) => void; closeMemory: () => void; setPhase: (phase: IslandPhase) => void; setActiveMemory: (id: number | null) => void; markCakeBlown: () => void; toggleSfxMuted: () => void; setSfxMuted: (muted: boolean) => void; resetProgress: () => void; }`
  - `export const useIslandStore` (Zustand store persisted under key `'untuk-sayangku-island-v1'`, safe no-op storage fallback when `localStorage` is unavailable/corrupt).

- [ ] **Step 1: Write the failing unit tests in `tests/island-core.test.ts`**

Test assertions covering:
- `LANDMARKS.length === 12`, IDs 1..12 ascending, every landmark inside `PLAYABLE_RADIUS` with monotonically increasing elevation trend from Bab I (`y ~ 0.1..0.5`) to Bab XII (`y ~ 4.2..5.0`) and Summit at `(0, 0)` having `getTerrainHeight(0, 0) === 5.5`.
- `clampToIsland(0, 0)` returns `{ x: 0, z: 0 }` (no NaN); `clampToIsland(100, 0)` clamps to `x <= PLAYABLE_RADIUS`.
- `findCompassTarget` returns nearest locked landmark when `< 12` unlocked, and returns `{ x: 0, z: 0, isSummit: true }` when all 12 are unlocked.
- `getAtmosphereState(0)` -> `morning`, `getAtmosphereState(6)` -> `dusk` (`lanternsOn: true`), `getAtmosphereState(12)` -> `night` (`starsOpacity: 1`).
- `useIslandStore`: `unlockMemory(1)` deduplicates repeated calls, `closeMemory()` transitions to `'SUMMIT_UNLOCKING'` when all 12 are unlocked and cake not yet blown, `markCakeBlown()` is idempotent, `resetProgress()` restores initial state.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/island-core.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `lib/islandTerrain.ts`, `data/landmarks.ts`, and `store/useIslandStore.ts`**

- `getTerrainHeight(x, z)`: smooth radial terraced hill from radius `19` (`y = 0`) to summit plateau radius `2.6` (`y = 5.5`), with subtle spiral ridge/step easing so the path climbs gently from `y = 0.1` (Bab I dock) to `y = 5.5` (summit).
- `LANDMARKS`: 12 positions placed along an ascending ~1.6-turn spiral around `(0, 0)` with exact titles, dates, whisper notes, and `/spreads/{thumb,full}/{01..12}.webp`.
- `useIslandStore`: wrap `localStorage` access in `createJSONStorage` with try/catch safe fallback (Review Focus #1) and prevent duplicate IDs or re-triggering cake blow (Review Focus #2).

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx --test tests/island-core.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add data/landmarks.ts lib/islandTerrain.ts store/useIslandStore.ts tests/island-core.test.ts; git commit -m "feat: add island landmarks config, terrain math, and persisted Zustand store"`

---

### Task 3: Web Audio SFX & `AudioProvider` Explicit Play/Pause

**Files:**
- Modify: `components/PersistentAudioPlayer.tsx:8-60`
- Create: `lib/sfx.ts`
- Test: `tests/island-sfx.test.ts`

**Interfaces:**
- Modifies `AudioContextType` in `components/PersistentAudioPlayer.tsx`: adds `play: () => Promise<void>` and `pause: () => void` while keeping `togglePlay`, `isPlaying`, `musicUrl`, `setMusicUrl`, `error`.
- Produces in `lib/sfx.ts`:
  - `export function unlockAudioContext(): void`
  - `export function playLandmarkChime(muted?: boolean): void`
  - `export function playCandleBlow(muted?: boolean): void`
  - `export function playFireworkBurst(muted?: boolean): void`

- [ ] **Step 1: Write the failing test in `tests/island-sfx.test.ts`**

Assert that calling `unlockAudioContext()`, `playLandmarkChime()`, `playCandleBlow()`, and `playFireworkBurst()` in Node (no `window.AudioContext`) or with `muted = true` completes cleanly without throwing.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/island-sfx.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `lib/sfx.ts` and add `play`/`pause` to `components/PersistentAudioPlayer.tsx`**

- `lib/sfx.ts`: lazy singleton `AudioContext` (`window.AudioContext || webkitAudioContext`).
  - `playLandmarkChime`: soft warm two-note sine/triangle chime (C5 -> G5, gentle exponential decay).
  - `playCandleBlow`: filtered white-noise breath whoosh (~0.35s).
  - `playFireworkBurst`: soft muffled pop + sparkling high-harmonic shimmer.
- `PersistentAudioPlayer.tsx`: `play()` calls `audioRef.current.play()` only when paused (idempotent for iOS Safari "Mulai" button, Review Focus #3); `pause()` pauses cleanly.

- [ ] **Step 4: Run tests to verify pass**

Run: `npx tsx --test tests/island-sfx.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add components/PersistentAudioPlayer.tsx lib/sfx.ts tests/island-sfx.test.ts; git commit -m "feat: add Web Audio SFX synthesizer and explicit play/pause on AudioProvider"`

---

### Task 4: 3D Terrain, Dynamic Atmosphere, & Chibi Couple with Controls

**Files:**
- Create: `components/island/IslandTerrain.tsx`
- Create: `components/island/IslandScene.tsx`
- Create: `components/island/ChibiCouple.tsx`

**Interfaces:**
- Consumes: `getTerrainHeight`, `clampToIsland`, `getAtmosphereState`, `LANDMARKS`, `LANDMARK_TRIGGER_RADIUS`, `useIslandStore`, `playLandmarkChime`.
- Produces:
  - `IslandTerrain({ onGroundTap }: { onGroundTap: (point: THREE.Vector3) => void })`
  - `ChibiCouple({ targetPoint, playerPosRef, onReachLandmark, onReachSummit }: { targetPoint: THREE.Vector3 | null; playerPosRef: React.MutableRefObject<THREE.Vector3>; onReachLandmark: (id: number) => void; onReachSummit: () => void })`
  - `IslandScene({ playerPosRef }: { playerPosRef: React.MutableRefObject<THREE.Vector3> })` (mounts lighting, fog, sky, stars, camera rig, terrain, couple, landmarks, summit cake).

- [ ] **Step 1: Implement `components/island/IslandTerrain.tsx`**

- Build a low-poly radial heightfield `BufferGeometry` sampled directly from `getTerrainHeight(x, z)` with vertex colors transitioning from sandy beach (`#E7D5B8`) -> olive grass (`#6B8E6E`) -> rocky upper slope (`#9C8B7E`) -> warm cream summit altar base (`#EFE7DC`), flat-shaded (`flatShading: true`).
- Render a stylized spiral footpath ribbon (subtle warm stone/sand discs or stepped stones following the spiral from Bab I to Summit) so the player has clear visual guidance.
- Render calm animated ocean plane (`y = -0.15`, gentle vertex/position bobbing in `useFrame`).
- Render procedural trees (stacked cones + trunks), bushes, coastal rocks, and wildflowers via `InstancedMesh` (total <= 150 instances, positioned with `getTerrainHeight(x, z)` and clear of landmarks).
- Clicking/tapping the island mesh fires `onGroundTap(e.point)` (ignoring pointer drags > 8px so camera pan/drag doesn't trigger accidental walks) and spawns a brief expanding touch-ripple ring on the ground.

- [ ] **Step 2: Implement `components/island/ChibiCouple.tsx`**

- Build two procedural chibi figures from Three.js primitives:
  - **Primary (Pacarmu):** warm cream sphere head, dark dot eyes, shoulder-length hair (hemisphere + side blocks), warm cream/white top, dark pants. Walking bob `Math.abs(Math.sin(t * 10)) * 0.12`.
  - **Follower (Kamu):** warm cream sphere head, short curly hair (cluster of 5–6 small dark spheres on top), navy/terracotta shirt. Follows primary via `Vector3.lerp` maintaining `~0.9` unit spacing while moving, and eases smoothly to shoulder-to-shoulder (`+0.75` lateral offset) when stopped near a landmark or summit.
- Controls:
  - Mobile & desktop tap-to-move toward `targetPoint` (clamped via `clampToIsland`).
  - Desktop `W A S D` / Arrow keys (cancels active tap target).
  - Height tracks `getTerrainHeight(x, z)` every frame; updates shared `playerPosRef.current` for HUD compass & camera rig.
- Proximity check: when `phase === 'EXPLORING'`, entering `< LANDMARK_TRIGGER_RADIUS` (2.2 units) of an **unopened** landmark triggers `onReachLandmark(id)` (once per approach); entering `< 2.6` units of `(0, 0)` when `unlockedIds.length === 12` triggers `onReachSummit()`.

- [ ] **Step 3: Implement `components/island/IslandScene.tsx`**

- Smoothly lerps background color, `<fog>`, `ambientLight`, and `directionalLight` toward `getAtmosphereState(unlockedIds.length)` in `useFrame`.
- Renders `<Stars>` from `@react-three/drei` fading in at 12/12 (`night`).
- Camera rig:
  - `TITLE`: slow cinematic orbit around `(0, 2.2, 0)` at radius ~22.
  - `EXPLORING` / `SUMMIT_UNLOCKING`: smooth isometric follow camera behind/above `playerPosRef` with optional gentle horizontal pointer-drag angle offset.
  - `FINALE_CAKE` / `FINALE_FIREWORKS`: smooth close-up framing the couple standing side-by-side in front of the glowing birthday cake.

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: Zero TypeScript errors across `IslandTerrain.tsx`, `ChibiCouple.tsx`, and `IslandScene.tsx`.

- [ ] **Step 5: Commit**

Run: `git add components/island/IslandTerrain.tsx components/island/ChibiCouple.tsx components/island/IslandScene.tsx; git commit -m "feat: implement 3D diorama island terrain, atmosphere, and chibi couple"`

---

### Task 5: 12 Procedural Landmarks & Summit Cake Finale

**Files:**
- Create: `components/island/LandmarksGroup.tsx`
- Create: `components/island/SummitCake.tsx`
- Modify: `components/island/IslandScene.tsx` (mount `LandmarksGroup` and `SummitCake`)

**Interfaces:**
- Consumes: `LANDMARKS`, `getTerrainHeight`, `useIslandStore`, `playLandmarkChime`, `playCandleBlow`, `playFireworkBurst`.
- Produces:
  - `LandmarksGroup({ playerPosRef, onSelectLandmark }: { playerPosRef: React.MutableRefObject<THREE.Vector3>; onSelectLandmark: (id: number) => void })`
  - `SummitCake({ onCakeTapped }: { onCakeTapped: () => void })`

- [ ] **Step 1: Implement `components/island/LandmarksGroup.tsx`**

- Render all 12 distinct landmarks from PRD §4.3 purely with Three.js primitives (grouped by `kind`):
  1. `dock` (wooden planks, mooring posts, blue gift paper bag, small lantern)
  2. `christmas` (tiered cone Christmas tree + yellow star, gift boxes, red/white rose bouquet)
  3. `valentine` (round table with red/white checkered top, 2 chairs, 2 iced coffee cups)
  4. `hill` (mini wooden viewpoint deck, railing, bright flower cluster)
  5. `bike` (2 black bicycles from torus wheels + cylinder frames under a shade tree)
  6. `beach` (beach umbrella/gazebo, pink flower accents, warm glow)
  7. `july` (wooden table with standing mini photo frame + lounge chair)
  8. `gate` (mini traditional carved sandstone tiered gate + palm tree)
  9. `photobooth` (dark booth box, green cylinder curtain, yellow flash lamp, photo strip board)
  10. `mountain` (clustered rocky peak stones, mini summit sign, morning sun glow accent)
  11. `cinema` (mini warm-lit cinema marquee board beside a round cafe table)
  12. `november` (warm brick arch + yellow/cream stacked gift boxes)
- For each **locked** landmark: render a translucent floating golden light pillar + gently bobbing beacon; once unlocked, extinguish the pillar and show a soft warm lantern glow during dusk/night.
- Support direct tap/click on a landmark to open it if the player is within 4.5 units (or walk to it if farther).

- [ ] **Step 2: Implement `components/island/SummitCake.tsx`**

- Positioned at `(0, SUMMIT_HEIGHT, 0)`: circular cream stone altar surrounded by warm-toned flower bouquets and a 2-tier birthday cake with 3 candles.
- When `unlockedIds.length < 12`: render a subtle translucent translucent seal dome around the altar.
- When `unlockedIds.length === 12` and `!isCakeBlown`: seal opens, candle flames flicker warmly with a soft `pointLight`, tapping the cake triggers `onCakeTapped()` -> `playCandleBlow()`, extinguishes flames, spawns rising thin smoke particles, and launches 4 staggered waves of 3D particle fireworks in the night sky over ~3.5s (with `playFireworkBurst()`), then transitions phase to `'FINALE_LETTER'`.

- [ ] **Step 3: Wire `LandmarksGroup` and `SummitCake` into `IslandScene.tsx` and typecheck**

Run: `npx tsc --noEmit`
Expected: Zero TypeScript errors.

- [ ] **Step 4: Commit**

Run: `git add components/island/LandmarksGroup.tsx components/island/SummitCake.tsx components/island/IslandScene.tsx; git commit -m "feat: add 12 procedural landmarks and interactive summit cake finale"`

---

### Task 6: Game HUD, Modals, & `IslandExperience` Wrapper

**Files:**
- Create: `components/island/hud/TitleOverlay.tsx`
- Create: `components/island/hud/GameHud.tsx`
- Create: `components/island/hud/MemoryModal.tsx`
- Create: `components/island/hud/FinaleLetterModal.tsx`
- Create: `components/island/IslandExperience.tsx`

**Interfaces:**
- Consumes: `PublicContent` from `lib/types.ts`, `useAudio` from `components/PersistentAudioPlayer.tsx`, `useIslandStore`, `LANDMARKS`, `FINALE_SPREAD`, `FALLBACK_FINALE_LETTER`, `findCompassTarget`, `unlockAudioContext`, `playLandmarkChime`.
- Produces: `export default function IslandExperience({ content }: { content: PublicContent })`.

- [ ] **Step 1: Implement `TitleOverlay.tsx` and `GameHud.tsx`**

- `TitleOverlay.tsx`: Shown when `phase === 'TITLE'`. Editorial warm glass card over the orbiting 3D island with Cormorant Garamond title **"Untuk Sayangku"**, subtitle **"365 Hari Bersama — 10 Des 2025 sampai 10 Des 2026"**, and button **"Mulai"** (or **"Lanjutkan Perjalanan"** if `unlockedIds.length > 0`). Click calls `unlockAudioContext()`, `audio.play()`, and `setPhase('EXPLORING')`.
- `GameHud.tsx`:
  - Top-left pill: `"{unlockedIds.length} / 12 Kenangan"` — opens a slide-over drawer listing all 12 chapters so unlocked spreads can be re-opened anytime.
  - Bottom-center compass pill: live rotating arrow + distance label pointing to `findCompassTarget(playerPos, unlockedIds)` (updated via throttled RAF/interval from `playerPosRef`).
  - Top-right controls: Mute/Unmute button (syncs `audio.play/pause` + `useIslandStore.sfxMuted`) and Menu dropdown linking to V2 pages (`/hub`, `/book`, `/letters`, `/quiz`, `/plans`), control tips modal, and "Reset Progres" (with confirmation).
  - Toast banner when `phase === 'SUMMIT_UNLOCKING'`: *"Semua 12 kenangan telah terbuka. Puncak pulau menunggumu."*
  - Prompt pill when `phase === 'FINALE_CAKE'`: **"Tap kue untuk meniup lilin"** (also clickable directly as an accessible fallback for blowing the candles!).

- [ ] **Step 2: Implement `MemoryModal.tsx` and `FinaleLetterModal.tsx`**

- `MemoryModal.tsx`: Full-screen 2D dark-warm backdrop, lazy-loaded hi-res WebP (`fullUrl`), interactive zoom toggle + pinch/scroll zoom container so magazine text is crisp on mobile portrait/landscape, chapter header (`roman` + `title` + `dateLabel`), single-line **catatan bisikan** at the bottom, and close button (`closeMemory()`).
- `FinaleLetterModal.tsx`: Two-step modal:
  - Step 1: Spread #13 (*Genap Satu Tahun*, `/spreads/full/13.webp`) with zoom + button **"Baca Surat Untukmu"**.
  - Step 2: Letter from `content.site_settings?.birthday_message?.trim() || content.site_settings?.final_message?.trim() || FALLBACK_FINALE_LETTER`, followed by two buttons: **"Buka Ruang Kenangan & Mini Quiz"** (`<Link href="/hub">`) and **"Keliling Pulau Lagi"** (`setPhase('EXPLORING')`).

- [ ] **Step 3: Implement `IslandExperience.tsx`**

- Syncs `content.site_settings?.music_url || DEFAULT_MUSIC_URL` to `useAudio().setMusicUrl`.
- Renders `<Canvas shadows dpr={[1, 2]} camera={{ fov: 45, near: 0.1, far: 120 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>` wrapped in a lightweight WebGL error boundary fallback.
- Renders `PreviewBanner` when `content.preview` is true, plus `TitleOverlay`, `GameHud`, `MemoryModal`, and `FinaleLetterModal`.

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: Zero TypeScript errors.

- [ ] **Step 5: Commit**

Run: `git add components/island; git commit -m "feat: add HUD, memory lightbox, finale letter modal, and IslandExperience wrapper"`

---

### Task 7: Release Gate Wiring (`/` & `/book`), PWA Setup, & CSP Update

**Files:**
- Modify: `app/page.tsx`
- Create: `components/island/IslandExperienceLoader.tsx` (client boundary with `next/dynamic(..., { ssr: false })`)
- Create: `app/book/page.tsx`
- Create: `app/manifest.ts`
- Create: `public/sw.js`
- Create: `components/pwa/PwaRegister.tsx`
- Modify: `app/layout.tsx`
- Modify: `next.config.mjs`
- Test: `tests/pwa-and-gate.test.ts`

**Interfaces:**
- Consumes: `IslandExperience`, `DeskSurface`, `LockedBook`, `UnifiedBookExperience`, `getPublicContent`, `isPreviewRequest`.
- Produces: `/manifest.webmanifest` (via `app/manifest.ts`), `/sw.js`, `/book` route, gated `/` route.

- [ ] **Step 1: Write the failing test in `tests/pwa-and-gate.test.ts`**

Test assertions:
- `manifest()` from `app/manifest.ts` returns `name: 'Untuk Sayangku'`, `short_name: 'Untuk Sayangku'`, `display: 'standalone'`, `background_color: '#F5F0E8'`, `theme_color: '#1C1A18'`, and icons for `192x192` and `512x512`.
- `next.config.mjs` CSP header contains `worker-src 'self' blob:` and does not add `'unsafe-eval'` in production.
- `public/sw.js` exists and handles `fetch` with network-first for navigation/API and runtime cache-first for `/spreads/`, `/fonts/`, `/audio/`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/pwa-and-gate.test.ts`
Expected: FAIL with missing `app/manifest.ts` and `public/sw.js`.

- [ ] **Step 3: Implement `app/manifest.ts`, `public/sw.js`, `components/pwa/PwaRegister.tsx`, and update `next.config.mjs` & `app/layout.tsx`**

- `app/manifest.ts`: Next.js `MetadataRoute.Manifest` matching PRD §2.4.
- `public/sw.js`: `CACHE_NAME = 'untuk-sayangku-v1'`; `install` calls `skipWaiting()`; `activate` cleans old caches and calls `clients.claim()`; `fetch` uses **network-first** for `request.mode === 'navigate'` and `/api/` (Review Focus #5), and **cache-first runtime caching** for `/spreads/`, `/fonts/`, `/audio/`, `/icons/`.
- `components/pwa/PwaRegister.tsx`: registers `/sw.js` on mount; listens for `beforeinstallprompt` (Android/Chrome) and detects iOS Safari non-standalone to show a dismissible, non-intrusive install pill ("Install di Layar Utama" / "Share -> Add to Home Screen").
- `next.config.mjs`: add `worker-src 'self' blob:` and allow `img-src 'self' data: blob: https:` and `connect-src 'self' https:`.
- `app/layout.tsx`: mount `<PwaRegister />` inside `AudioProvider` and add Apple web-app metadata (`appleWebApp: { capable: true, title: 'Untuk Sayangku', statusBarStyle: 'black-translucent' }`).

- [ ] **Step 4: Wire `app/page.tsx` and create `app/book/page.tsx`**

- `components/island/IslandExperienceLoader.tsx`: `'use client'` wrapper calling `dynamic(() => import('./IslandExperience'), { ssr: false, loading: ... })`.
- `app/page.tsx`: calls `getPublicContent(isPreview)`. If `!content.unlocked && !content.preview`, renders `<DeskSurface polaroids={content.desk_polaroids}><LockedBook unlockIso={content.unlockIso} /></DeskSurface>` (never mounts `IslandExperienceLoader`). Otherwise renders `<IslandExperienceLoader content={content} />`.
- `app/book/page.tsx`: renders `UnifiedBookExperience` with `getPublicContent(isPreview)` so the V2 antique book remains accessible at `/book`.

- [ ] **Step 5: Run test to verify it passes**

Run: `npx tsx --test tests/pwa-and-gate.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

Run: `git add app/page.tsx app/book/page.tsx app/layout.tsx app/manifest.ts components/island/IslandExperienceLoader.tsx components/pwa/PwaRegister.tsx public/sw.js next.config.mjs tests/pwa-and-gate.test.ts; git commit -m "feat: wire release gate for 3D island, preserve /book, and add PWA + CSP"`

---

### Task 8: Full Verification (Tests, Lint, Next Build, & Cloudflare Worker Build)

**Files:**
- Verify all modified and existing files.

- [ ] **Step 1: Run full test suite**

Run: `npm test`
Expected: All existing + new test suites PASS.

- [ ] **Step 2: Run linter and TypeScript check**

Run: `npm run lint; npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Run production Next.js build and OpenNext Cloudflare Worker build**

Run: `npm run build; npm run build:worker`
Expected: Both builds succeed cleanly and produce `.open-next/worker.js` + `.open-next/assets`.
