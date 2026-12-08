import mediaManifest from './locationMediaManifest.json';

export type LocationZoneSlug =
  | '01-kos-sanur'
  | '02-rumah-tegal-sari'
  | '03-katedral-toko-rohani'
  | '04-kampus-undiknas'
  | '05-renon-kpu'
  | '06-panjer-itekes'
  | '07-pantai-sanur-icon'
  | '08-kuliner-studio'
  | '09-pantai-bali-selatan'
  | '10-bedugul'
  | '11-gunung-batur'
  | '12-dermaga-jogja';

export interface LocationMediaItem {
  num: number;
  code: string;
  kind: 'photo' | 'video';
  src: string;
  thumbSrc: string;
  width: number;
  height: number;
  dateLabel: string;
  caption: string;
}

export interface IslandLocation {
  id: number;
  slug: LocationZoneSlug;
  roman: string;
  title: string;
  shortTitle: string;
  areaLabel: string;
  compassLabel: string;
  gpsLabel: string;
  dateRange: string;
  story: string;
  x: number;
  z: number;
  accentColor: string;
  media: LocationMediaItem[];
  coverThumb: string;
  collageSrc: string;
  isSummitFinale?: boolean;
}

const MANIFEST = mediaManifest as Record<LocationZoneSlug, LocationMediaItem[]>;

function getMedia(slug: LocationZoneSlug): LocationMediaItem[] {
  return MANIFEST[slug] ?? [];
}

function getCover(slug: LocationZoneSlug): string {
  const list = getMedia(slug);
  const firstPhoto = list.find((m) => m.kind === 'photo') ?? list[0];
  return firstPhoto?.thumbSrc ?? '/locations/01-kos-sanur/thumb-0053.webp';
}

export const LOCATIONS: IslandLocation[] = [
  {
    id: 1,
    slug: '01-kos-sanur',
    roman: 'I',
    title: 'Kos Jl. Hang Tuah, Sanur',
    shortTitle: 'Kos Hang Tuah',
    areaLabel: 'Sanur, Denpasar Timur',
    compassLabel: 'Timur Denpasar',
    gpsLabel: '8.6778°S, 115.2615°E',
    dateRange: 'Des 2025 - Jan 2026',
    story:
      'Titik berangkat banyak perjalanan kita di Bali. Dari panggilan video larut malam di posko sampai hari-hari santai di Jalan Hang Tuah sebelum menjemput Nona.',
    x: 34,
    z: 16,
    accentColor: '#4A7FB5',
    media: getMedia('01-kos-sanur'),
    coverThumb: getCover('01-kos-sanur'),
    collageSrc: '/collages/01-kos-sanur.webp',
  },
  {
    id: 2,
    slug: '02-rumah-tegal-sari',
    roman: 'II',
    title: 'Rumah Tukad Buaji, Gang Tegal Sari',
    shortTitle: 'Rumah Tegal Sari',
    areaLabel: 'Sesetan, Denpasar Selatan',
    compassLabel: 'Denpasar Selatan',
    gpsLabel: '8.7045°S, 115.2210°E',
    dateRange: 'Jan - Nov 2026',
    story:
      'Rumah hangat Nona di Gang Tegal Sari, Sesetan. Tempat kita merayakan Tahun Baru, melihat potret masa kecil Nona, bersiap menuju kampus, sampai kejutan ulang tahun Alex 25 November.',
    x: 14,
    z: 30,
    accentColor: '#C96F4B',
    media: getMedia('02-rumah-tegal-sari'),
    coverThumb: getCover('02-rumah-tegal-sari'),
    collageSrc: '/collages/02-rumah-tegal-sari.webp',
  },
  {
    id: 3,
    slug: '03-katedral-toko-rohani',
    roman: 'III',
    title: 'Katedral Paroki Roh Kudus & Toko Rohani',
    shortTitle: 'Katedral & Toko Rohani',
    areaLabel: 'Renon, Denpasar',
    compassLabel: 'Pusat Denpasar',
    gpsLabel: '8.6736°S, 115.2292°E',
    dateRange: 'Des 2025 - Des 2026',
    story:
      'Jantung dari cerita kita setahun ini: surprise ulang tahun Nona di Toko Rohani, Misa Natal bersama, Nona menari dalam balutan baju adat Manggarai, koor OMK, hingga momen tukar cincin yang paling berharga.',
    x: 18,
    z: 14,
    accentColor: '#B8543C',
    media: getMedia('03-katedral-toko-rohani'),
    coverThumb: getCover('03-katedral-toko-rohani'),
    collageSrc: '/collages/03-katedral-toko-rohani.webp',
  },
  {
    id: 4,
    slug: '04-kampus-undiknas',
    roman: 'IV',
    title: 'Kampus UNDIKNAS Denpasar',
    shortTitle: 'Kampus UNDIKNAS',
    areaLabel: 'Jl. Bedugul, Sidakarya',
    compassLabel: 'Tenggara Denpasar',
    gpsLabel: '8.6989°S, 115.2422°E',
    dateRange: 'Des 2025 - Nov 2026',
    story:
      'Saksi perjuangan dan langkah hebat Nona di perkuliahan. Dari ruang kelas sehari-hari sampai berdiri bangga bernyanyi di Aula UNDIKNAS saat menyelesaikan amanah organisasi.',
    x: 26,
    z: 27,
    accentColor: '#3B6E8C',
    media: getMedia('04-kampus-undiknas'),
    coverThumb: getCover('04-kampus-undiknas'),
    collageSrc: '/collages/04-kampus-undiknas.webp',
  },
  {
    id: 5,
    slug: '05-renon-kpu',
    roman: 'V',
    title: 'Lapangan Renon, Plaza Renon & KPU',
    shortTitle: 'Renon & KPU',
    areaLabel: 'Jl. Raya Puputan, Renon',
    compassLabel: 'Renon, Denpasar',
    gpsLabel: '8.6717°S, 115.2339°E',
    dateRange: 'Agu - Des 2026',
    story:
      'Kawasan paling ramai oleh tawa kita: olahraga sore di Lapangan Renon, photobooth dan nonton bioskop di Plaza Renon, pulang siaran radio di Jl. Raya Puputan, hingga aktivitas di KPU Kota Denpasar.',
    x: 24,
    z: 10,
    accentColor: '#5B8A5A',
    media: getMedia('05-renon-kpu'),
    coverThumb: getCover('05-renon-kpu'),
    collageSrc: '/collages/05-renon-kpu.webp',
  },
  {
    id: 6,
    slug: '06-panjer-itekes',
    roman: 'VI',
    title: 'Panjer, Tukad Pakerisan & ITEKES Bali',
    shortTitle: 'Panjer & ITEKES',
    areaLabel: 'Panjer, Denpasar Selatan',
    compassLabel: 'Panjer, Denpasar',
    gpsLabel: '8.6865°S, 115.2255°E',
    dateRange: 'Des 2025 - Des 2026',
    story:
      'Tempat kisah Desember kita bermula saat Nona memberi hadiah pertama untuk Alex, singgah di Tukad Pakerisan, hingga ikut merayakan sidang skripsi Kak Nadia di ITEKES Bali.',
    x: 16,
    z: 21,
    accentColor: '#8B6F9E',
    media: getMedia('06-panjer-itekes'),
    coverThumb: getCover('06-panjer-itekes'),
    collageSrc: '/collages/06-panjer-itekes.webp',
  },
  {
    id: 7,
    slug: '07-pantai-sanur-icon',
    roman: 'VII',
    title: 'Pantai Sanur & Icon Bali Mall',
    shortTitle: 'Pantai Sanur',
    areaLabel: 'Pesisir Timur Sanur',
    compassLabel: 'Pesisir Timur',
    gpsLabel: '8.6915°S, 115.2640°E',
    dateRange: 'Mar - Jul 2026',
    story:
      'Angin laut pagi dan sore yang paling dekat dengan kita. Mengayuh sepeda menyusuri jalur pesisir Pantai Sanur, lalu mampir bersantai di Icon Bali Mall.',
    x: 44,
    z: 21,
    accentColor: '#3E8E9E',
    media: getMedia('07-pantai-sanur-icon'),
    coverThumb: getCover('07-pantai-sanur-icon'),
    collageSrc: '/collages/07-pantai-sanur-icon.webp',
  },
  {
    id: 8,
    slug: '08-kuliner-studio',
    roman: 'VIII',
    title: 'Kuliner, Toko Bunga & Studio',
    shortTitle: 'Kuliner & Tabanan',
    areaLabel: 'Denpasar Barat - Tabanan',
    compassLabel: 'Barat Denpasar',
    gpsLabel: '8.5440°S, 115.1252°E',
    dateRange: 'Jan - Jul 2026',
    story:
      'Semua rute kecil yang bikin perut dan hati kenyang: buket bunga dari Syifa Florist, Bakmi Akiu Barito, Babi Guling Pan Ana sampai Tabanan, dan sesi foto rapi di Sempat Studio.',
    x: -8,
    z: 6,
    accentColor: '#D48A45',
    media: getMedia('08-kuliner-studio'),
    coverThumb: getCover('08-kuliner-studio'),
    collageSrc: '/collages/08-kuliner-studio.webp',
  },
  {
    id: 9,
    slug: '09-pantai-bali-selatan',
    roman: 'IX',
    title: 'Pantai Bali Selatan (Kuta, Nyang-Nyang & Tebing)',
    shortTitle: 'Pantai Selatan',
    areaLabel: 'Semenanjung Bukit, Uluwatu',
    compassLabel: 'Ujung Selatan',
    gpsLabel: '8.8365°S, 115.0910°E',
    dateRange: 'Feb - Agu 2026',
    story:
      'Dari ramainya Pantai Kuta, jalan panjang menuju Pantai Nyang-Nyang, hingga berdiri di antara tebing kapur dan batu karang menunggu matahari tenggelam.',
    x: 6,
    z: 60,
    accentColor: '#D97B48',
    media: getMedia('09-pantai-bali-selatan'),
    coverThumb: getCover('09-pantai-bali-selatan'),
    collageSrc: '/collages/09-pantai-bali-selatan.webp',
  },
  {
    id: 10,
    slug: '10-bedugul',
    roman: 'X',
    title: 'Dataran Tinggi Bedugul (Blooms & Biara Karmel)',
    shortTitle: 'Bedugul',
    areaLabel: 'Baturiti, Tabanan Utara',
    compassLabel: 'Pegunungan Utara',
    gpsLabel: '8.3080°S, 115.1680°E',
    dateRange: 'Apr - Mei 2026',
    story:
      'Udara dingin pegunungan yang menyegarkan: hamparan bunga warna-warni The Blooms Garden dan suasana hening penuh doa di Biara Katolik St. Yoseph Karmel.',
    x: -6,
    z: -34,
    accentColor: '#5F9368',
    media: getMedia('10-bedugul'),
    coverThumb: getCover('10-bedugul'),
    collageSrc: '/collages/10-bedugul.webp',
  },
  {
    id: 11,
    slug: '11-gunung-batur',
    roman: 'XI',
    title: 'Gunung Batur 1717 mdpl & Altar Finale',
    shortTitle: 'Gunung Batur 1717m',
    areaLabel: 'Kintamani, Bangli',
    compassLabel: 'Timur Laut (Puncak)',
    gpsLabel: '8.2422°S, 115.3752°E',
    dateRange: '13 - 14 Sep 2026',
    story:
      'Langkah demi langkah mendaki dini hari sampai melihat matahari terbit di atas awan dan Danau Batur. Di puncak tertinggi pulau ini juga kue ulang tahun dan Kotak Surat untuk Nona menunggu.',
    x: 46,
    z: -42,
    accentColor: '#D6A146',
    media: getMedia('11-gunung-batur'),
    coverThumb: getCover('11-gunung-batur'),
    collageSrc: '/collages/11-gunung-batur.webp',
    isSummitFinale: true,
  },
  {
    id: 12,
    slug: '12-dermaga-jogja',
    roman: 'XII',
    title: 'Dermaga Barat: Pelabuhan Gilimanuk (Trip Jogja)',
    shortTitle: 'Gilimanuk · Jogja',
    areaLabel: 'Jembrana, Ujung Barat Bali',
    compassLabel: 'Ujung Barat',
    gpsLabel: '8.1636°S, 114.4383°E',
    dateRange: '26 - 29 Jul 2026',
    story:
      'Dermaga barat Pelabuhan Gilimanuk yang mengingatkan pada perjalanan jauh menyeberangi Selat Bali menuju Yogyakarta untuk company visit.',
    x: -88,
    z: -22,
    accentColor: '#487C9C',
    media: getMedia('12-dermaga-jogja'),
    coverThumb: getCover('12-dermaga-jogja'),
    collageSrc: '/collages/12-dermaga-jogja.webp',
  },
];

export const FINALE_FALLBACK_LETTER = {
  title: 'Untuk Nona, Dominika, Sayangkuu',
  subtitle: '10 Desember 2026 · Genap Satu Tahun Bersama',
  body: [
    'Selamat ulang tahun, Sayangkuu. Dari sudut Panjer, Gang Tegal Sari, Katedral dan Toko Rohani, sampai puncak Gunung Batur 1717 mdpl, semua tempat di Pulau Bali ini nyata karena ada kamu di dalamnya.',
    'Terima kasih sudah selalu menjadi rumah yang hangat, rekan doa di Katedral, teman gowes di Sanur, dan pasangan terbaik di setiap langkah kecil maupun besar kita setahun ini.',
    'Semoga di usia barumu, segala doa dan harapan baikmu dimudahkan, senyummu selalu terjaga, dan kita terus punya ribuan kilometer baru untuk dijelajahi bersama. Selamat ulang tahun, Nona.',
  ],
  signature: 'Dengan seluruh kasih, Alex',
};
