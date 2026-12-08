# Product Requirements Document (PRD): Untuk Sayangku (Pulau Diorama 3D V2)

| Metadata | Detail |
| :--- | :--- |
| **Nama Proyek** | Untuk Sayangku - Pulau Diorama Satu Tahun Kita (UNTUKMU V2 3D Overhaul) |
| **Target Rilis (Release Gate)** | 10 Desember 2026, 00:00 WITA (`2026-12-09T16:00:00.000Z`) |
| **Sisa Waktu Pengerjaan** | ~57 jam (7 Desember siang sampai 9 Desember malam WITA) |
| **Target Platform** | Mobile Web (iOS Safari, Android Chrome), Desktop Web, dan PWA Installable |
| **Infrastruktur Existing** | Next.js 16 (App Router), React 18, TypeScript, Tailwind CSS 3.4, Cloudflare Workers (`@opennextjs/cloudflare`), D1 (Drizzle ORM), R2 (`untukmu-media`) |

---

## 1. Tujuan & Ruang Lingkup Produk

Merombak halaman utama (`/`) proyek "Untuk Nona" V2 dari tampilan buku 2D menjadi pengalaman web game 3D interaktif bergaya pulau diorama low-poly untuk merayakan ulang tahun sekaligus anniversary 1 tahun (10 Desember 2025 sampai 10 Desember 2026). Pengalaman 3D ini dirancang ringan untuk dimainkan satu tangan di HP, mendukung instalasi PWA, serta tetap terhubung dengan fitur V2 yang sudah berjalan di produksi.

### In-Scope (Wajib Selesai Sebelum 10 Desember 00:00 WITA)
* Halaman `/` pasca-unlock menampilkan Pulau Diorama 3D dengan karakter pasangan chibi (*follow-the-leader*).
* 12 landmark kronologis dan 1 altar kue ultah di puncak pulau (terkunci sampai 12/12 kenangan dibuka), dibangun 100% dari primitif Three.js.
* Konversi 13 spread `exports_png/` menjadi WebP (thumbnail 3D + hi-res modal 2D dengan fitur zoom) beserta 12 catatan bisikan.
* Transisi pencahayaan dinamis sesuai progres (Pagi hangat -> Senja keemasan -> Malam berbintang).
* Sekuens Finale interaktif: tap kue untuk tiup lilin, kembang api 3D, spread ke-13, dan surat ucapan dari CMS (`site_settings`).
* Integrasi akses ke halaman V2 existing (`/hub`, `/letters`, `/quiz`, `/plans`, dll.) lewat tombol pasca-finale dan menu pojok layar.
* Persistensi progres di `localStorage` via Zustand.
* Musik latar `about_you.mp3` lewat `AudioProvider` existing ditambah 3 efek suara mikro (SFX).
* Setup PWA (`manifest.ts`, `sw.js`, ikon aplikasi) dan penyesuaian header CSP di `next.config.mjs`.

### Out-of-Scope (Dihindari demi Deadline)
* Import aset `.glb` eksternal, rigging tulang kompleks, atau decoder Draco/WASM.
* Joystick virtual di mobile (cukup tap-to-move) dan sistem fisika berat (Rapier/Cannon).
* Migrasi skema tabel baru di Cloudflare D1 (konten landmark dan catatan bisikan ditaruh di config statis TypeScript agar cepat, sedangkan surat finale dan `music_url` tetap ditarik dari `site_settings` D1 agar bisa diedit kapan saja lewat `/admin`).
* Multiplayer real-time atau leaderboard.

---

## 2. Arsitektur Teknis & Integrasi Sistem Existing

### 2.1 Dependensi Baru (Wajib Sesuai React 18)
Karena repo menggunakan **React 18**, jangan menginstal R3F v9 (khusus React 19). Gunakan versi yang stabil di React 18:
* `three` dan `@types/three`
* `@react-three/fiber@^8.17.10`
* `@react-three/drei@^9.114.0`
* `zustand@^5.0.0` (menggunakan middleware `persist`)

### 2.2 Alur Data, Release Gate, & Integrasi V2
* **Server Gate (`app/page.tsx` & `getPublicContent`):** Logika kunci server-side dipertahankan utuh. Sebelum `2026-12-09T16:00:00.000Z` (kecuali ada `?preview=unlocked` yang valid), server hanya merender `LockedBook` dan **tidak mengirimkan** data surat finale maupun daftar URL spread ke client.
* **Entry Point Terbuka:** Saat unlocked, `app/page.tsx` merender Client Component baru `IslandExperience` (di-load secara dinamis dengan `next/dynamic` dan `ssr: false` agar aman dari error `window`/`WebGL` di Cloudflare Workers).
* **Koneksi ke Fitur V2:** Rute V2 existing (`/hub`, `/timeline`, `/gallery`, `/letters`, `/memory-box`, `/quiz`, `/plans`) dibiarkan utuh. `UnifiedBookExperience` opsional dapat dipindahkan ke `/book` jika ingin tetap diakses. `AudioProvider` di `app/layout.tsx` menjaga musik tetap menyala mulus saat berpindah dari Pulau 3D ke halaman V2.

### 2.3 Asset Pipeline & Manajemen Memori WebGL
13 gambar spread 16:9 saat ini berukuran total ~22 MB (PNG). Untuk menghindari crash tab Safari iOS karena limit RAM WebGL:
1. **Batch Conversion (Sharp / cwebp CLI):** Konversi semua file di `exports_png/` menjadi dua set WebP:
   * **Versi Thumbnail 3D (`public/spreads/thumb/01.webp` s.d. `13.webp`):** Lebar `512px`, quality `75` (~25-40 KB per file). Dipakai sebagai tekstur penanda visual ringan di papan 3D jika diperlukan.
   * **Versi Hi-Res Modal (`public/spreads/full/01.webp` s.d. `13.webp` atau di-upload ke R2):** Lebar `1440px`, quality `82` (~120-200 KB per file, total ~2 MB). Hanya dimuat secara *lazy load* saat modal 2D untuk landmark terkait dibuka.
2. **Keamanan Aset Sebelum Release Gate:** Jika sangat ketat ingin mencegah URL file ditebak sebelum 10 Desember, simpan 13 WebP di **Cloudflare R2** dan sajikan lewat `/api/media/[...path]` dengan pengecekan tanggal rilis di route handler (atau tetap di R2 dengan key yang hanya dikirim server setelah unlocked).
3. **Optimasi Audio:** Kompres `public/audio/about_you.mp3` ke bitrate `128 kbps` (target 3-4 MB). Untuk 3 SFX mikro (lonceng landmark, tiup lilin, kembang api), gunakan sintesis **Web Audio API** murni di client (0 KB aset tambahan, instan tanpa loading).

### 2.4 Setup PWA & Penyesuaian CSP (`next.config.mjs`)
* **Manifest (`app/manifest.ts`):** Menggunakan konvensi bawaan Next.js App Router (`name: "Untuk Sayangku"`, `short_name: "Untuk Sayangku"`, `display: "standalone"`, `orientation: "any"`, `background_color: "#F5F0E8"`, `theme_color: "#1C1A18"`, ikon 192x192 dan 512x512).
* **Custom Service Worker (`public/sw.js`):** Didaftarkan lewat Client Component `PwaRegister` di `app/layout.tsx`.
  * **Strategi Cache:** *Network-first* untuk dokumen HTML dan API (agar release gate dan update CMS selalu segar); *Cache-first* (runtime caching) untuk `/fonts/`, `/spreads/`, dan `/audio/`. Jangan melakukan precache paksa pada audio dan 13 gambar saat install agar loading perdana di HP instan.
  * **Install Prompt:** Sediakan tombol/banner kecil opsional "Install di Layar Utama" (menangani event `beforeinstallprompt` di Android/Chrome, dan petunjuk singkat "Share -> Add to Home Screen" khusus pengguna iOS Safari).
* **Penyesuaian CSP di `next.config.mjs`:**
  * Tambahkan `worker-src 'self' blob:;` agar Service Worker dan Web Worker Three.js tidak diblokir.
  * Pastikan `img-src 'self' data: blob: https:;` dan `connect-src 'self' https:;` mengizinkan fetch dari R2 dan lokal.
  * Pastikan tidak menggunakan `eval` (aman karena 100% primitif Three.js tanpa shader compiler dinamis berbasis eval).

### 2.5 Struktur Direktori Baru yang Diusulkan
```text
src/
├── app/
│   ├── manifest.ts                  # PWA Web App Manifest
│   └── page.tsx                     # Switcher: LockedBook vs IslandExperience
├── components/
│   ├── pwa/
│   │   └── PwaRegister.tsx          # Registrasi sw.js & prompt install ringan
│   └── island/
│       ├── IslandExperience.tsx     # Wrapper utama (Canvas + HUD + Modals)
│       ├── IslandScene.tsx          # Lighting dinamis, Sky/Stars, CameraRig
│       ├── IslandTerrain.tsx        # Geometri pulau spiral, air laut, InstancedMesh vegetasi
│       ├── ChibiCouple.tsx          # Karakter utama + karakter pengikut (lerp)
│       ├── LandmarksGroup.tsx       # 12 landmark prosedural + pilar cahaya + trigger radius
│       ├── SummitCake.tsx           # Altar kue ultah, lilin, interaksi tap, partikel kembang api
│       ├── hud/
│       │   ├── TitleOverlay.tsx     # Layar judul "Untuk Sayangku", 365 Hari, tombol Mulai
│       │   ├── GameHud.tsx          # Counter "X/12", kompas arah, mute, menu V2
│       │   ├── MemoryModal.tsx      # Lightbox 2D full-screen spread WebP + zoom + catatan bisikan
│       │   └── FinaleLetterModal.tsx# Spread ke-13 + surat dari site_settings + tombol ke V2
├── data/
│   └── landmarks.ts                 # Config 12 landmark + finale (koordinat, teks, path WebP)
├── lib/
│   └── sfx.ts                       # Generator 3 SFX mikro via Web Audio API
└── store/
    └── useIslandStore.ts            # Zustand store + persist ke localStorage
```

---

## 3. Desain Pengalaman & Alur Game (Core Loop)

### 3.1 State Machine Pengalaman
1. **`TITLE` (Layar Judul):** Kamera mengorbit pelan mengelilingi pulau diorama. Overlay menampilkan judul **"Untuk Sayangku"** (font Cormorant Garamond), subjudul **"365 Hari Bersama - 10 Des 2025 sampai 10 Des 2026"**, dan tombol **"Mulai"** (atau **"Lanjutkan Perjalanan"** jika progres di `localStorage` > 0). Klik tombol memicu `AudioProvider.play()`, menginisialisasi `AudioContext` untuk SFX, dan mentransisikan kamera ke posisi karakter di Bab I.
2. **`EXPLORING` (Eksplorasi Pulau):** Pemain menggerakkan pasangan chibi menyusuri pulau.
   * **Kontrol Mobile:** Tap titik mana saja di permukaan tanah/jalur pulau -> muncul cincin indikator sentuhan lembut -> karakter berjalan menuju titik tersebut. Drag layar (opsional terbatas) atau kamera otomatis mengikuti di belakang dengan sudut isometrik ringan agar tidak bentrok dengan tap-to-move.
   * **Kontrol Desktop:** Klik kiri di tanah pulau atau tombol `W A S D` / panah keyboard.
   * **Pembatasan Area (Clamping):** Posisi karakter dibatasi dalam radius pulau dan kontur ketinggian `getTerrainHeight(x, z)` sederhana secara matematis (tanpa mesh collider berat) supaya karakter tidak jatuh ke laut dan mulus saat menanjak.
3. **`VIEWING_MEMORY` (Membuka Kenangan):** Dipicu saat karakter masuk radius trigger landmark (`< 2.2 unit`) atau pemain men-tap langsung objek landmark yang sudah dekat.
   * SFX lonceng lembut berbunyi.
   * Karakter pengikut berhenti tepat di samping karakter utama menghadap landmark.
   * Modal 2D full-screen (`MemoryModal`) muncul menampilkan spread WebP hi-res (bisa di-pinch/tap zoom untuk membaca teks majalah di layar HP) dan satu baris **catatan bisikan** di bagian bawah.
   * Landmark ditandai terbuka di Zustand (`unlockedIds`), pilar cahaya di landmark tersebut padam, dan status langsung tersimpan di `localStorage`.
4. **`SUMMIT_UNLOCKING` (Transisi 12/12):** Saat modal kenangan ke-12 ditutup:
   * Langit bertransisi penuh ke malam biru tua berbintang, lentera di sepanjang pulau menyala.
   * Segel cahaya di altar puncak terbuka dan kue ultah memancarkan cahaya hangat.
   * Toast/banner halus muncul: *"Semua 12 kenangan telah terbuka. Puncak pulau menunggumu."* disertai arah panah kompas menuju puncak.
5. **`FINALE_CAKE` & `FINALE_FIREWORKS`:** Saat pasangan chibi tiba di puncak:
   * Kamera fokus dekat ke pasangan chibi yang berdiri berdampingan di depan kue ulang tahun.
   * Muncul prompt interaktif **"Tap kue untuk meniup lilin"**.
   * Saat di-tap: SFX hembusan berbunyi, nyala api lilin padam disertai asap partikel tipis, lalu 3 sampai 5 gelombang kembang api 3D meledak di langit malam dengan SFX lembut selama ~3,5 detik.
6. **`FINALE_LETTER`:** Setelah kembang api, muncul `FinaleLetterModal` yang menampilkan spread ke-13 (*Genap Satu Tahun*), lalu tombol lanjut untuk membaca surat ucapan dari `site_settings`. Di bagian bawah surat terdapat dua tombol: **"Buka Ruang Kenangan & Mini Quiz"** (mengarah ke `/hub` atau rute V2) dan **"Keliling Pulau Lagi"**.

### 3.2 HUD & Fitur Bantuan Navigasi
* **Pojok Kiri Atas:** Pill penghitung progres (`"7 / 12 Kenangan"`) yang bisa di-tap untuk membuka laci daftar 12 bab (sekaligus cara cepat melihat ulang foto yang sudah terbuka tanpa jalan balik).
* **Tengah Bawah / Dekat Karakter:** Panah kompas tipis dan label jarak yang selalu menunjuk ke landmark belum terbuka terdekat (atau ke puncak saat 12/12), memastikan pemain tidak pernah tersesat atau frustrasi.
* **Pojok Kanan Atas:** Tombol Mute/Unmute musik & SFX, serta tombol Menu (berisi tautan ke fitur V2, tombol "Bantuan Kontrol", dan opsi "Reset Progres").

---

## 4. Spesifikasi Dunia 3D, Visual, & Konten

### 4.1 Karakter Pasangan Chibi (Prosedural)
Dibangun murni dari primitif Three.js dalam komponen `<ChibiCouple/>`:
* **Karakter Utama (Pacarmu):** Kepala bola krem hangat, mata titik gelap, rambut sebahu dengan poni tipis (gabungan setengah bola + blok sisi), baju warna krem/putih hangat, celana gelap. Digerakkan langsung oleh input pemain dengan animasi jalan *bobbing* ringan (`Math.sin(t * 10)`).
* **Karakter Pengikut (Kamu):** Kepala bola, rambut ikal pendek (kluster 5-6 bola kecil gelap di atas kepala), kemeja/kaos warna biru tua atau terakota lembut. Di dalam `useFrame`, posisi mengejar karakter utama dengan `Vector3.lerp` menjaga jarak minimum `~0.9 unit` saat berjalan, dan bergeser ke posisi bahu-membahu (`offset` samping) saat berhenti di dekat landmark atau puncak.

### 4.2 Transisi Pencahayaan & Atmosfer Dinamis
Palet warna mengikuti nuansa editorial hangat (krem `#F5F0E8`, terakota `#C96F4B`, kayu hangat `#8D5B4C`, hijau zaitun lembut `#6B8E6E`, arang `#1C1A18`). Nilai warna langit, kabut (`fog`), `ambientLight`, dan `directionalLight` diinterpolasi mulus berdasarkan rasio `progress = unlockedIds.length / 12`:

| Fase | Rentang Progres | Warna Langit / Fog | Pencahayaan Utama | Elemen Tambahan |
| :--- | :--- | :--- | :--- | :--- |
| **Pagi Hangat** | 0/12 sampai 4/12 | Krem biru lembut (`#DCE8EC` -> `#F5EFE6`) | Matahari pagi hangat, ambient cerah (`intensity: 0.85`) | Air laut biru toska tenang, bayangan lembut |
| **Senja Keemasan** | 5/12 sampai 11/12 | Gradien persik ke terakota (`#E89D72`) | Cahaya miring keemasan (`#FFAE70`), ambient sedang (`0.6`) | Lentera di landmark mulai menyala redup |
| **Malam Berbintang** | 12/12 selesai | Biru malam pekat (`#141B2D`) | Ambient biru lembut (`0.45`, agar tetap terbaca di HP), `pointLight` hangat di puncak & lentera | `<Stars/>` dari drei aktif, pilar cahaya puncak bersinar |

### 4.3 Pemetaan 12 Landmark + Puncak Finale
Pulau berbentuk bukit bertingkat dengan jalur setapak spiral menanjak dari tepi pantai (elevasi `y = 0`) hingga puncak (`y = 5.5`). Pohon cemara, semak bulat, batu pantai, dan bunga liar di-render menggunakan `InstancedMesh` (maksimal ~150 instance) agar draw calls rendah.

| Bab | Judul & File Spread | Zona di Pulau | Desain Objek 3D (Primitif Three.js) | Catatan Bisikan (Modal 2D) |
| :--- | :--- | :--- | :--- | :--- |
| **I** | Desember Pertama (`01_2025-12-10_awal-cerita`) | Dermaga Pantai (Start, `y=0.1`) | Papan dermaga kayu, tiang tambat, **paper bag kado biru**, lentera kecil | Masih ingat rasanya deg-degan pas kasih kado biru pertama itu, takut kamu kurang suka. |
| **II** | Natal & Buket Januari (`02_2025-12-25_natal-januari`) | Tepi Desa Bawah (`y=0.4`) | Pohon Natal kerucut bertingkat + bintang kuning, kotak kado, **buket mawar merah putih** | Senyum kamu waktu pegang buket bunga akhir Januari itu salah satu favoritku sampai sekarang. |
| **III** | Februari ke Maret (`03_2026-02-14_valentine-maret`) | Taman Bunga Bawah (`y=0.7`) | Meja bundar **taplak kotak merah putih**, dua kursi kecil, dua gelas es kopi | Makan malam Valentine di meja kotak-kotak merah putih, dan tiga pose kacamata kamu yang selalu bikin gemas. |
| **IV** | Bukit & Hari Cerah (`04_2026-04-03_liburan-april`) | Lereng Hijau Pertama (`y=1.1`) | Gardu pandang kayu mini, pagar pengaman, rumpun bunga warna cerah | Udara bukit waktu itu memang sejuk, tapi yang paling bikin betah tetap jalan berdua sama kamu. |
| **V** | Sepeda Sore di Bulan Mei (`05_2026-05-01_gowes-mei`) | Jalur Datar Tengah (`y=1.5`) | **Dua sepeda hitam** (torus roda + silinder rangka) diparkir di bawah pohon rindang | Sore sederhana naik sepeda berdua, tapi ketawanya awet sampai sekarang. |
| **VI** | Senja Pantai & Kebaya (`06_2026-06-17_pantai-kebaya`) | Semenanjung Pasir (`y=1.2`) | Payung pantai atau gazebo kecil, aksen bunga merah muda, pencahayaan hangat | Dari angin pantai sore sampai lihat kamu pakai kebaya hitam, dua-duanya selalu kelihatan cocok banget di kamu. |
| **VII** | Cerita Bulan Juli (`07_2026-07-11_juli-bersama`) | Area Santai Tengah (`y=2.0`) | **Meja kayu** dengan **bingkai foto mini** berdiri di atasnya dan kursi santai | Bulan yang penuh hal-hal kecil tapi hangat, dari bingkai foto di meja kayu sampai foto bareng di cermin. |
| **VIII** | Adat & Pantai Agustus (`08_2026-08-10_agustus-adat-pantai`) | Tebing Pesisir (`y=2.4`) | **Gapura ukiran adat mini** (boks bertingkat batu krem) berdampingan dengan pohon kelapa | Bangga banget bisa jalan bareng pakai busana adat, lalu lanjut cari angin di pantai pakai baju kuning cerah itu. |
| **IX** | Kotak Photobooth (`09_2026-09-04_photobooth`) | Alun-Alun Kecil (`y=2.9`) | **Bilik photobooth** kotak gelap, tirai silinder hijau, lampu flash kuning, papan strip foto | Susah banget milih pose di kotak sempit, tapi semua strip fotonya tetap kusimpan rapi. |
| **X** | Puncak Pagi Hari (`10_2026-09-13_pendakian-sunrise`) | Lereng Berbatu (`y=3.5`) | Susunan batu tebing gunung, papan penanda puncak mini, aksen cahaya matahari pagi | Dingin-dingin naik gunung pakai jaket merah, tapi semua capeknya langsung lunas pas lihat matahari terbit bareng kamu. |
| **XI** | Kafe & Tiket Bioskop (`11_2026-10-12_oktober-kita`) | Teras Atas (`y=4.1`) | **Papan bioskop mini** berlampu kuning hangat di samping meja kafe bundar | Tiket bioskopnya mungkin cuma kertas kecil, tapi waktu duduk berdua sama kamu itu selalu berarti besar. |
| **XII** | Adat & Kue November (`12_2026-11-22_november-perayaan`) | Kaki Tangga Puncak (`y=4.7`) | Lengkungan **dinding bata hangat** dengan tumpukan kotak kado aksen kuning dan krem | Menjelang genap setahun, terima kasih sudah selalu ada di tiap perayaan kecil maupun besar kita. |
| **XIII** | Genap Satu Tahun (`13_2026-12-01_satu-tahun`) | Puncak Pulau (Finale, `y=5.5`) | Altar bundar, **kue ulang tahun** berlilin menyala, dikelilingi buket bunga warna hangat | Memicu sekuens Finale: tiup lilin -> kembang api -> spread ke-13 -> surat ucapan. |

---

## 5. Skema State & Konten Surat Finale

### 5.1 Zustand Store (`useIslandStore.ts`)
Disimpan otomatis ke `localStorage` dengan key `untuk-sayangku-island-v1`:
```typescript
interface IslandState {
  phase: 'TITLE' | 'EXPLORING' | 'VIEWING_MEMORY' | 'SUMMIT_UNLOCKING' | 'FINALE_CAKE' | 'FINALE_FIREWORKS' | 'FINALE_LETTER';
  unlockedIds: number[];        // Array ID 1..12 yang sudah dibuka
  activeMemoryId: number | null;// ID modal yang sedang tampil
  isCakeBlown: boolean;         // Status lilin sudah ditiup
  sfxMuted: boolean;            // Sinkron dengan status mute audio global
  unlockMemory: (id: number) => void;
  setPhase: (phase: IslandState['phase']) => void;
  setActiveMemory: (id: number | null) => void;
  markCakeBlown: () => void;
  resetProgress: () => void;
}
```

### 5.2 Sumber Teks Surat Finale (Integrasi CMS D1)
Komponen `FinaleLetterModal` membaca teks dari `site_settings.birthday_message` (atau `final_message`) yang dikirim oleh `getPublicContent`, sehingga bisa diubah kapan saja lewat `/admin` tanpa deploy ulang. Jika field di database kosong, tampilkan draf fallback berikut:

> **Untuk sayangku,**
>
> Selamat ulang tahun, dan selamat satu tahun untuk kita.
>
> Rasanya baru kemarin kita mulai jalan bareng dari Desember lalu, tapi ternyata sudah 365 hari terlewati dengan begitu banyak cerita. Dari momen-momen sederhana yang kelihatannya kecil, sampai perjalanan dan hari-hari penting yang kita rayakan berdua.
>
> Terima kasih banyak ya sudah selalu mendampingi aku selama setahun ini. Terima kasih sudah sabar, sudah mau berjalan di sampingku di hari-hari yang tenang maupun hari-hari yang capek, dan sudah bikin setiap waktu terasa jauh lebih hangat karena ada kamu.
>
> Di usiamu yang baru ini, doaku sederhana tapi tulus: semoga kamu selalu diberi kesehatan, hati yang tenang, dan langkah yang dimudahkan untuk semua hal baik yang sedang kamu kejar. Semoga apa pun yang menanti kita di tahun kedua dan seterusnya, kita tetap saling menggenggam, saling mendukung, dan terus tumbuh bareng.
>
> Sekali lagi, selamat ulang tahun ya, sayangku. Terima kasih sudah hadir dan jadi rumah paling nyaman buatku.

---

## 6. Target Performa & Kriteria Penerimaan (Acceptance Criteria)

### Performa & Optimasi WebGL
* **Frame Rate:** Stabil di >= 30 FPS pada HP kelas menengah (Android Chrome & iPhone Safari), >= 60 FPS di desktop.
* **Batasan Canvas:** `dpr={[1, 2]}`, matikan shadow map beresolusi tinggi di mobile (gunakan `shadows="percentage"` atau soft contact shadow / `shadow-mapSize={[512, 512]}` agar GPU HP tidak panas).
* **Beban Awal (Initial Load):** Bundle awal layar judul + pulau prosedural < 1,5 MB (gzipped), tanpa memuat 13 spread hi-res sekaligus di awal.

### Checklist QA Sebelum Rilis
1. **Keamanan Release Gate:** Akses `/` sebelum 10 Desember 2026 00:00 WITA menampilkan `LockedBook`. Inspect Network tab memastikan JSON konten surat dan daftar spread tidak terkirim ke browser.
2. **Preview Admin:** Akses `/?preview=unlocked` (dengan sesi admin valid) langsung masuk ke layar judul Pulau 3D untuk pengecekan akhir.
3. **Alur Audio iOS Safari:** Tap tombol "Mulai" berhasil memutar `about_you.mp3` dan membangunkan `AudioContext` untuk SFX tanpa perlu tap kedua. Musik tidak terputus saat pindah dari Pulau 3D ke `/quiz` atau `/letters`.
4. **Keterbacaan Spread di HP:** Membuka salah satu landmark di layar HP menampilkan modal WebP 16:9 yang tajam, responsif di orientasi portrait maupun landscape, dan bisa di-zoom.
5. **Persistensi & Finale:** Buka 3 landmark -> refresh browser -> progres tetap `3 / 12`. Buka semua 12 landmark -> langit berubah jadi malam berbintang -> tap kue di puncak memadamkan lilin, memicu kembang api, menampilkan spread ke-13, lalu surat dari CMS.
6. **PWA:** Di Android Chrome muncul opsi install aplikasi; di iOS Safari "Add to Home Screen" menampilkan ikon dan judul "Untuk Sayangku" dalam mode standalone tanpa address bar.

---

## 7. Rencana Eksekusi 57 Jam (7 - 9 Desember 2026)

| Blok Waktu | Fokus Pekerjaan | Output / Milestone |
| :--- | :--- | :--- |
| **Senin, 7 Des (Sore - Malam)** | **Setup & Fondasi 3D** | Install R3F v8 + drei v9 + Zustand. Jalankan script batch konversi 13 `exports_png/` ke WebP (thumb & full). Buat `useIslandStore.ts`, `landmarks.ts`, dan `IslandExperience` dasar terpasang di `/` dengan `dynamic(..., { ssr: false })` tetap di belakang release gate. |
| **Selasa, 8 Des (Pagi - Siang)** | **Pulau, Karakter, & Kontrol** | Bangun `IslandTerrain` (kontur spiral + air laut + `InstancedMesh` pohon/bunga), fungsi `getTerrainHeight(x, z)`, `ChibiCouple` (*follow-the-leader*), dan kontrol tap-to-move (HP) + WASD/klik (desktop) beserta kamera pengikut. |
| **Selasa, 8 Des (Sore - Malam)** | **12 Landmark, Modal, & Pencahayaan** | Buat komponen 12 landmark primitif + pilar cahaya, `MemoryModal` (hi-res WebP + zoom + catatan bisikan), HUD counter + panah kompas, dan transisi waktu dinamis (Pagi -> Senja -> Malam). |
| **Rabu, 9 Des (Pagi - Siang)** | **Finale, Audio SFX, & PWA** | Bangun `SummitCake` (tap tiup lilin + partikel kembang api), `FinaleLetterModal` (spread ke-13 + integrasi `site_settings` D1 + tombol ke halaman V2), `lib/sfx.ts` (3 SFX Web Audio), `app/manifest.ts`, `public/sw.js`, dan update CSP di `next.config.mjs`. |
| **Rabu, 9 Des (Sore - 21:00 WITA)** | **Deploy Staging, QA HP Asli, & Poles CMS** | Deploy ke Cloudflare Workers, tes langsung via `?preview=unlocked` di iPhone dan Android (cek FPS, audio, pinch zoom, install PWA), rapikan surat finale di `/admin`, dan pastikan release gate kembali aktif sebelum tengah malam. |