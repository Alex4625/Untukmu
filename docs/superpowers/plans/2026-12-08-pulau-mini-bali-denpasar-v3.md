# Pulau Diorama Mini-Bali / Denpasar V3 ("Untuk Sayangku") — Master Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task once curated media is ready and the plan is approved.

**Goal:** Transform "Untuk Sayangku" into a 100% 3D Island experience (zero book concept anywhere) set on an expansive, true-to-compass **Mini-Bali / Denpasar Diorama Island** (radius ~46 units) featuring 10 real relationship locations (Kos Jl. Hang Tuah Sanur, Rumah Tukad Buaji Sesetan, Katedral Paroki Roh Kudus Denpasar, Pantai Sanur, Bedugul, Pantai Tebing Selatan, Gunung Batur, Kota Denpasar, Dermaga Feri Jogja, and Puncak Finale), **Walking + Scooter Tandem ("Boncengan Motor") traversal**, **Interactive Minimap with Fast-Travel**, **Location Photo + Video Galleries** (curated from Google Photos + existing editorial spreads), **In-Island CMS Modals** (Letters, Mini Quiz, Wishlist/Plans), and a **Misty Locked 3D Island** pre-release screen.

**Target Release:** 10 Desember 2026, 00:00 WITA (`2026-12-09T16:00:00.000Z`).

**Tech Stack:** Pure Three.js (`WebGLRenderer` with ACESFilmic tone mapping, zero R3F/React-19 conflict), Next.js 16 App Router, React 18, TypeScript, Tailwind CSS 3.4, Zustand (persisted), Web Audio API, `sharp` (batch WebP), Cloudflare Workers (`@opennextjs/cloudflare`), Cloudflare D1 (Drizzle ORM), Cloudflare R2 (`untukmu-media`), PWA (`manifest.ts` + `sw.js`).

## Global Constraints

- **100% Island, Zero Book Concept:** Remove `LockedBook`, `/book`, and book-centric navigation. Pre-unlock `/` renders a misty, orbiting 3D Island with an editorial countdown overlay (no unlocked CMS or location media sent by server). Legacy routes (`/book`, `/hub`, `/timeline`, `/gallery`, `/letters`, `/memory-box`, `/quiz`, `/plans`, `/final`) redirect cleanly to `/` (with optional query param to open the corresponding in-island modal).
- **Anti-Slop Discipline:** Zero em dashes (`—`), zero generic `Sparkles` icons, zero `animate-pulse` loops, warm editorial paper (`#F5F0E8`) & matte charcoal (`#1C1A18`) + terracotta (`#C96F4B`), 44px minimum tap targets, `Escape` key closes all modals/drawers, explicit image dimensions.
- **Mobile & PWA Performance:** `<canvas>` DPR `[1, 2]`, `shadow-mapSize={[512, 512]}`, photos compressed to WebP (`1440px` full ~90–140 KB, `512px` thumb ~15–25 KB), short videos compressed to MP4 H.264 720p (< 4 MB per clip, stored in Cloudflare R2 or static `public/media/videos/` with `preload="metadata"` so zero video bytes load until opened).
- **Release Gate Integrity:** Server-side `getPublicContent(isPreview)` remains the single source of truth; when locked, zero finale letters, CMS items, or location media payloads leak to the client.

---

## 1. Keputusan Final (`/grill-me`) & Blueprint 12 Zona Mini-Bali

Keputusan desain yang sudah disetujui:
- **12 Zona Utama Mini-Bali** (gabungan geografis yang rapi, tanpa konsep buku dan tanpa spread ilustrasi lama — 100% foto & video asli kalian).
- **Kurasi Media:** 4–6 foto terbaik (bebas duplikat burst) + maksimal 1 video ikonik per zona (**67 Foto WebP + 10 Video MP4** yang langsung ditarik otomatis dari Google Foto `lh3.googleusercontent.com/pw/...=w1440` dan `=m18`).
- **Altar Puncak Finale:** Berada di **Puncak Gunung Batur 1717 mdpl** (Zona 11) — kue ulang tahun 3D, tiup lilin, kembang api, dan surat penutup terbuka setelah mengunjungi 12 zona (dengan tombol pintas opsional).
- **Eksplorasi:** Bebas jelajah 12 zona dalam urutan apa saja via jalan kaki, **Boncengan Motor (tandem scooter)**, atau **Fast-Travel Peta Mini-Bali**.

| # | Slug Zona | Nama Lokasi di Pulau 3D | Arah Mata Angin | Pilihan Final V3 (Foto + Video) |
|---|---|---|---|---|
| **01** | `01-kos-sanur` | **Kos Jl. Hang Tuah, Sanur** | Timur (Titik Awal) | Foto `#0009, #0053` |
| **02** | `02-rumah-tegal-sari` | **Rumah Tukad Buaji, Gang Tegal Sari, Sesetan** | Selatan-Tengah | Foto `#0037, #0047, #0070, #0119, #0278, #0367, #0482, #0588, #0777, #1023, #1157` + Video `#1156` (Ultah Alex 25 Nov) |
| **03** | `03-katedral-toko-rohani` | **Katedral Paroki Roh Kudus & Toko Rohani** | Pusat Denpasar | Foto `#0005, #0012, #0031, #0165, #0396, #0543, #0632, #0667, #0779, #0999, #1127, #1221` + Video `#1110` (Tukar Cincin) |
| **04** | `04-kampus-undiknas` | **Kampus UNDIKNAS Denpasar (Sidakarya)** | Tenggara | Foto `#0018, #0076, #0153, #0488, #1111, #1119` |
| **05** | `05-renon-kpu` | **Kawasan Renon: Lapangan, Plaza Renon & KPU** | Tengah-Timur | Foto `#0787, #0795, #0812, #1025, #1028, #1040` + Video `#0773` (Lapangan Renon) |
| **06** | `06-panjer-itekes` | **Panjer, Tukad Pakerisan & ITEKES Bali** | Tengah-Selatan | Foto `#0001, #0002, #0011, #1196, #1207` + Video `#1211` (Sidang Kak Nadia) |
| **07** | `07-pantai-sanur-icon` | **Pantai Sanur & Icon Bali Mall** | Pesisir Timur | Foto `#0158, #0289, #0305, #0321, #0530, #0536` + Video `#0288` (Main Sepeda) |
| **08** | `08-kuliner-studio` | **Kuliner, Toko Bunga & Studio Denpasar-Tabanan** | Tengah-Barat | Foto `#0059, #0092, #0372, #0384, #0505, #0521` + Video `#0516` (Babi Guling Tabanan) |
| **09** | `09-pantai-bali-selatan` | **Pantai Bali Selatan (Kuta, Nyang-Nyang & Tebing)** | Ujung Selatan | Foto `#0078, #0125, #0415, #0465, #0713, #0738` + Video `#0081` (Nyang-Nyang) |
| **10** | `10-bedugul` | **Dataran Tinggi Bedugul (Blooms & Biara Karmel)** | Utara-Barat | Foto `#0184, #0226, #0264, #0336, #0350, #0364` + Video `#0339` (Biara Karmel) |
| **11** | `11-gunung-batur` | **Gunung Batur 1717 mdpl & Altar Finale** | Timur Laut (Puncak) | Foto `#0846, #0862, #0888, #0913, #0928, #0933` + Video `#0845` (Pendakian Batur) |
| **12** | `12-dermaga-jogja` | **Dermaga Barat: Trip Yogyakarta** | Ujung Barat | Foto `#0606, #0616, #0621, #0624, #0628, #0630` + Video `#0623` (Trip Jogja) |

---

## 2. World Architecture: Mini-Bali / Denpasar Diorama (Radius 46 Units)

- **Terrain & Road Network (`lib/islandTerrain.ts`):**
  - Expanded radius `46` units (`PLAYABLE_RADIUS = 43.5`), gentle Bali-inspired elevation contour:
    - **East Coast (`x > +22`):** Sandy Sanur shoreline, boardwalk, **Kos Jl. Hang Tuah** (2-story warm boarding house with balcony, AC unit, parked scooter, blue gift accent) & **Pantai Sanur** (bicycle rack, sea-turtle mural wall, wooden gazebo).
    - **Center (`x ~ 0, z ~ 4`):** Paved Denpasar road hub featuring **Katedral Paroki Roh Kudus** (distinctive Balinese red-brick & carved sandstone church facade, tall bell tower + cross, courtyard, and mini Gua Maria stone grotto).
    - **South (`z > +22`):** **Rumah Tukad Buaji, Gang Tegal Sari, Sesetan** (cozy Balinese family home compound with tiled roof, yard wall, flower pots, warm porch light) leading south to **Pantai Tebing Kapur** (white limestone cliffs + dark tidal sunset rocks).
    - **Center-West (`x ~ -16, z ~ 2`):** **Spot Hangout Denpasar** (photobooth cabin with green curtain, mini cinema marquee, round Valentine cafe table, bamboo pavilion).
    - **Far West Coast (`x < -30`):** **Dermaga Barat (Pelabuhan Gilimanuk)** — wooden pier jutting into the sea with a miniature white-and-blue **ferry boat** bobbing gently in the water + mini Tugu/Malioboro signpost!
    - **North (`z < -22`):** Highland green slopes for **The Blooms Garden Bedugul** (mini Candi Bentar gate, colorful terraced flower beds, heart arch).
    - **Northeast Peak (`x ~ +18, z ~ -24, y = 9.5`):** **Gunung Batur 1717 mdpl** (volcanic rocky peak, morning sunrise signpost, view over a miniature caldera lake).
    - **Central Celebration Peak (`x = 0, z = -6, y = 7.5`):** **Altar Puncak Perayaan 1 Tahun** (sealed until 9/9 locations discovered; unlocks starry night, glowing lanterns, interactive birthday cake, 3D fireworks, Spread XIII, and CMS letter).
  - **Connected Asphalt/Stone Road Ribbon:** Smooth spline roads connecting Sanur ↔ Katedral ↔ Sesetan ↔ Kota Denpasar ↔ Dermaga Barat ↔ Bedugul ↔ Gunung Batur so riding the scooter feels like cruising around Bali together!

---

## 3. Implementation Tasks (Executed After Curated Media Is Ready)

### Task 1: Media Ingestion Pipeline (`scripts/ingest-curated-media.mjs`)
- Create `scripts/ingest-curated-media.mjs`: scans `curated_media/01-kos-sanur` .. `10-puncak-finale`, converts all photos (`jpg`/`jpeg`/`png`/`heic`/`webp`) via `sharp` into `public/locations/<slug>/full/*.webp` (1440px, q82) + `thumb/*.webp` (512px, q75), copies/validates short MP4 videos to `public/locations/<slug>/videos/*.mp4` (or uploads to R2 if > 4 MB), and auto-generates `data/locationMedia.ts` manifest.
- Unit test `tests/location-media.test.ts` validating all media paths & size budgets.

### Task 2: Expanded Mini-Bali Terrain, 10 Real Locations Config, & Updated Store
- Upgrade `lib/islandTerrain.ts`: `ISLAND_RADIUS = 46`, `PLAYABLE_RADIUS = 43.5`, multi-peak elevation function (`getTerrainHeight(x, z)` supporting central celebration peak + northeast Mt. Batur peak + northern Bedugul highlands + southern limestone cliffs + flat Sanur/Sesetan/Denpasar plains).
- Replace `data/landmarks.ts` with `data/locations.ts` (9 explorable Bali/Denpasar locations + 1 Summit Finale, exact compass coordinates, dates, whispers, curated media manifest, linked editorial spread).
- Update `store/useIslandStore.ts`: add `transportMode: 'walk' | 'scooter'` (default `'walk'`), `minimapOpen: boolean`, `activeCmsModal: 'letters' | 'quiz' | 'plans' | null`, `teleportTarget: { x: number; z: number } | null` for minimap fast-travel.
- Update `tests/island-core.test.ts` covering expanded terrain math, multi-peak heights, spawn at Kos Jl. Hang Tuah Sanur, scooter speed/mode toggle, and 9/9 summit unlock.

### Task 3: 3D Mini-Bali Architecture, Road Network, & Boncengan Motor (Scooter Mode)
- Upgrade `components/island/buildLandmarks.ts` -> `components/island/buildLocations.ts`: build bespoke low-poly 3D landmarks for **Kos Jl. Hang Tuah Sanur**, **Rumah Tukad Buaji Sesetan**, **Katedral Paroki Roh Kudus & Gua Maria**, **Pantai Sanur**, **The Blooms Garden Bedugul**, **Pantai Tebing Selatan**, **Gunung Batur + Danau Batur**, **Kota Denpasar**, and **Dermaga Feri Gilimanuk–Jogja**.
- Upgrade `components/island/IslandCanvas.tsx`:
  - Render expanded island geometry, road network spline, miniature caldera lake, ferry boat at west pier, clouds, sun/moon arc, and dusk/night fireflies.
  - Add **Boncengan Motor (Scooter Mode)**: procedural low-poly retro cream/terracotta Vespa-style scooter (`moveSpeed = 10.5` vs walking `5.2`); when toggled to `scooter`, both chibi characters sit tandem on the scooter (Kamu riding in front, Nona sitting behind!) with subtle headlight beam at dusk/night!
  - Support **Minimap Fast-Travel**: smoothly moves couple to selected unlocked location.
  - Support **Locked Mode (`isLocked: boolean`)**: when `isLocked === true`, renders the same 3D island wrapped in soft twilight/morning mist slowly orbiting with zero landmark triggers or unlocked content.

### Task 4: Location Gallery Modal (Photos + Videos + Editorial Spread), Minimap, & In-Island CMS Modals
- Upgrade `components/island/hud/MemoryModal.tsx` -> `LocationGalleryModal.tsx`:
  - Shows location title, address/zone, date range, whisper note, horizontal thumbnail strip, main viewer supporting **photos (stepped zoom 100%/150%/200%)**, **HTML5 `<video controls playsInline preload="metadata">`**, and the linked **editorial spread**.
- Create `components/island/hud/MinimapModal.tsx`: clean stylized Bali/Denpasar compass map showing player position, all 10 pins (locked vs unlocked), and 1-tap fast-travel to unlocked locations.
- Create `components/island/hud/CmsCollectionModal.tsx`: renders existing D1 CMS content (`letters`, `quiz_questions`, `plans`, `memory_cards`) directly as clean editorial modals inside the 3D Island (zero page navigation away from the island!).
- Upgrade `components/island/hud/GameHud.tsx`: add **Jalan / Boncengan Motor** toggle button, **Peta Lokasi (Minimap)** button, and in-island menu items for Surat, Mini Quiz, and Wishlist.

### Task 5: 100% Island Release Gate (Remove Book Concept Everywhere)
- Create `components/island/LockedIslandOverlay.tsx`: editorial countdown overlay ("10 Desember 2026 · 00:00 WITA") floating cleanly over the orbiting misty 3D island (`IslandCanvas` with `isLocked={true}`).
- Update `app/page.tsx`: render `IslandExperienceLoader` in both locked (`isLocked={true}`) and unlocked (`isLocked={false}`) states — completely removing `LockedBook` and `DeskSurface` from `/`.
- Redirect legacy book/chapter routes (`/book`, `/hub`, `/timeline`, `/gallery`, `/letters`, `/memory-box`, `/quiz`, `/plans`, `/final`) cleanly to `/` (keeping `/admin` and `/api/*` untouched!).

### Task 6: Full Verification (Tests, Typecheck, Cloudflare Worker Build, & Live Browser QA)
- Run `npm test`, `npx tsc --noEmit`, `npm run build`, `npm run build:worker`.
- Live browser click-through (desktop + mobile 375×812) verifying: locked misty island countdown, unlocked island entry at Kos Sanur, Walking ↔ Boncengan Motor toggle, Minimap fast-travel, Location Gallery (photo zoom + video playback + Escape), In-Island CMS modals (Surat/Quiz/Wishlist), and 9/9 Summit Cake finale.
