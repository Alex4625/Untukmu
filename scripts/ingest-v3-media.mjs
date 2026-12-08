import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUTPUTS_DIR = 'C:\\Users\\Alexander\\.gemini\\antigravity\\brain\\bdb6139a-09f4-4c6c-a529-abcb9b1e6e58\\browser_sandbox\\outputs';
const CACHE_PATH = 'C:\\Users\\Alexander\\.gemini\\antigravity\\brain\\af26aced-d685-47c3-819e-949b854193e6\\scratch\\thumb-cache.json';
const SELECTION_PATH = 'C:\\Users\\Alexander\\.gemini\\antigravity\\brain\\af26aced-d685-47c3-819e-949b854193e6\\scratch\\v3-curated-selection.json';
const PUBLIC_LOC_DIR = path.resolve('public/locations');
const MANIFEST_OUT = path.resolve('data/locationMediaManifest.json');

const MONTHS = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5,
  Jul: 6, Agu: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11,
};

function parseIndoDate(str) {
  const m = str.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4}),\s+(\d{2})\.(\d{2})\.(\d{2})/);
  if (!m) return { ts: 0, dateOnly: str };
  const day = Number(m[1]);
  const mon = MONTHS[m[2]] ?? 0;
  const year = Number(m[3]);
  const dt = new Date(Date.UTC(year, mon, day, Number(m[4]), Number(m[5]), Number(m[6])));
  return { ts: dt.getTime(), dateOnly: `${day} ${m[2]} ${year}` };
}

// Per-item heartfelt captions (zero em dashes, using Nona / Dominika / Sayangkuu)
const CAPTION_OVERRIDES = {
  9: 'Video call hangat dari posko menemani malam.',
  53: 'Keseharian di Kos Jl. Hang Tuah, Sanur.',
  37: 'Menyambut Tahun Baru bersama di Rumah Gang Tegal Sari.',
  47: 'Potret masa kecil Nona yang selalu bikin senyum.',
  70: 'Malam santai penuh cerita di Gang Tegal Sari.',
  119: 'Momen manis di rumah setelah menerima hadiah.',
  278: 'Hari biasa yang terasa spesial di Tegal Sari.',
  367: 'Tawa dan obrolan malam di rumah Nona.',
  482: 'Bersiap dari Rumah Gang Tegal Sari menuju kampus.',
  588: 'Sore tenang di rumah sebelum petualangan berikutnya.',
  777: 'Kembali pulang ke suasana hangat Tegal Sari.',
  1023: 'Pagi cerah di Rumah Gang Tegal Sari.',
  1156: 'Momen ulang tahun Alex 25 November: kejutan hadiah dari Nona di rumah.',
  1157: 'Hadiah ulang tahun Alex 25 November yang penuh kasih dari Nona.',
  5: 'Surprise ulang tahun Nona di Toko Rohani Katedral.',
  12: 'Misa bersama pertama di Katedral Paroki Roh Kudus.',
  31: 'Misa Natal bersama di Katedral Denpasar.',
  165: 'Menemani Nona saat bertugas di Toko Rohani Katedral.',
  396: 'Hari-hari hangat di Toko Rohani Katedral.',
  543: 'Nona sedang bertugas dengan senyum terbaiknya di Toko Rohani.',
  632: 'Misa di Katedral saat Nona menari mengenakan baju adat Manggarai.',
  667: 'Doa dan kebersamaan di halaman Katedral.',
  779: 'Singgah lagi di Toko Rohani Katedral.',
  999: 'Cerita kecil di sela kesibukan Toko Rohani.',
  1110: 'Momen paling berharga: tukar cincin di Katedral Paroki Roh Kudus.',
  1127: 'Misa dan tugas koor OMK di Katedral.',
  1221: 'Kembali bersyukur bersama di Katedral menjelang genap satu tahun.',
  18: 'Keseharian Nona di Kampus UNDIKNAS Denpasar.',
  76: 'Sore hari di lingkungan Kampus UNDIKNAS.',
  153: 'Di ruang kelas Kampus UNDIKNAS Sidakarya.',
  488: 'Tiba di Kampus UNDIKNAS dengan penuh semangat.',
  1111: 'Aula UNDIKNAS: purna tugas organisasi dan bernyanyi di panggung.',
  1119: 'Merayakan apresiasi dan hadiah di Aula Kampus UNDIKNAS.',
  773: 'Olahraga sore yang seru di Lapangan Renon.',
  787: 'Foto seru di Photobooth Plaza Renon.',
  795: 'Jalan santai berdua di Plaza Renon.',
  812: 'Menemani aktivitas di KPU Kota Denpasar, Jl. Raya Puputan.',
  1025: 'Menyusuri Jl. Raya Puputan seusai siaran radio.',
  1028: 'Nonton bioskop bersama di Plaza Renon.',
  1040: 'Momen lain di KPU Kota Denpasar.',
  1: 'Awal kisah di Panjer saat Nona memberi hadiah untuk Alex.',
  2: 'Senyum hangat di Panjer pada Desember pertama kita.',
  11: 'Singgah bersama di Tukad Pakerisan, Panjer.',
  1196: 'Merayakan sidang skripsi Kak Nadia di ITEKES Bali Denpasar.',
  1207: 'Kebersamaan penuh bangga di kampus ITEKES Bali.',
  1211: 'Suasana meriah perayaan sidang skripsi Kak Nadia di ITEKES Bali.',
  158: 'Menikmati angin laut malam di Pantai Sanur.',
  288: 'Serunya gowes sepeda menyusuri pesisir Pantai Sanur.',
  289: 'Istirahat sejenak di jalur sepeda Pantai Sanur.',
  305: 'Tawa ringan di pinggir pantai Sanur sore itu.',
  321: 'Senja lembut di pesisir timur Sanur.',
  530: 'Hangout seru di Icon Bali Mall, Sanur.',
  536: 'Momen manis di Icon Bali Mall sebelum pulang.',
  59: 'Memberikan buket bunga untuk Nona di Toko Bunga Syifa Florist.',
  92: 'Momen Valentine dengan senyum paling manis.',
  372: 'Berfoto rapi di Sempat Studio.',
  384: 'Berburu kuliner Babi Guling Pan Ana.',
  505: 'Makan siang hangat di Bakmi Akiu Barito.',
  516: 'Petualangan kuliner babi guling sampai ke Tabanan.',
  521: 'Menikmati sajian khas Tabanan berdua.',
  78: 'Panorama luas Samudra Hindia dari Pantai Nyang-Nyang.',
  81: 'Deburan ombak dan angin bebas di Pantai Nyang-Nyang.',
  125: 'Jalan santai menikmati ombak di Pantai Kuta.',
  415: 'Berdiri di antara tebing kapur megah Bali Selatan.',
  465: 'Celah karang dan cahaya sore di pantai selatan.',
  713: 'Menunggu matahari turun di atas batu karang Bali Selatan.',
  738: 'Siluet hangat di pantai karang senja.',
  184: 'Tiba di udara sejuk pegunungan The Blooms Garden, Bedugul.',
  226: 'Dikelilingi taman bunga warna-warni di Bedugul.',
  264: 'Berfoto di spot ikonik The Blooms Garden.',
  336: 'Suasana damai di Biara Gereja Katolik St. Yoseph Karmel, Bedugul.',
  339: 'Langkah tenang menyusuri halaman Biara Karmel Bedugul.',
  350: 'Hawa dingin dan pepohonan rindang di Biara Karmel.',
  364: 'Doa hening di dataran tinggi Bedugul sebelum turun ke kota.',
  845: 'Langkah pendakian menuju puncak Gunung Batur 1717 mdpl.',
  846: 'Menaklukkan jalur berbatu Gunung Batur bersama.',
  862: 'Cahaya pagi mulai menyapa kaldera dan Danau Batur.',
  888: 'Berdua di atas awan pada ketinggian 1717 mdpl.',
  913: 'Senyum lega setelah mencapai puncak tertinggi.',
  928: 'Kenangan sunrise Kintamani yang tak tergantikan.',
  933: 'Rasa syukur setelah menyelesaikan pendakian Gunung Batur.',
  606: 'Momen hangat saat tiba di Yogyakarta untuk company visit.',
  616: 'Pagi hari penuh cerita di kota Yogyakarta.',
  621: 'Menyusuri sudut-sudut berkesan selama di Jogja.',
  623: 'Potongan video perjalanan tak terlupakan di Yogyakarta.',
  624: 'Cerita kebersamaan di tengah agenda company visit Jogja.',
  628: 'Malam syahdu di Yogyakarta sebelum kembali ke Bali.',
  630: 'Penutup manis perjalanan lintas selat Yogyakarta.',
};

const files = fs.readdirSync(OUTPUTS_DIR).filter((f) => f.endsWith('.json')).sort();
const byId = new Map();
for (const file of files) {
  const raw = JSON.parse(fs.readFileSync(path.join(OUTPUTS_DIR, file), 'utf8'));
  for (const entry of (raw?.value?.items || [])) {
    if (typeof entry !== 'string' || !entry.includes('|')) continue;
    const [id, meta] = entry.split('|');
    if (!id || !id.startsWith('AF1Qip') || byId.has(id)) continue;
    const parts = meta.split(' - ');
    const type = parts[0]?.trim() || 'Foto';
    const dateTime = parts.slice(2).join(' - ').trim();
    const parsed = parseIndoDate(dateTime);
    byId.set(id, { id, type, dateTime, ...parsed });
  }
}

const allItems = Array.from(byId.values()).sort((a, b) => a.ts - b.ts);
allItems.forEach((it, idx) => {
  it.n = idx + 1;
  it.code = String(idx + 1).padStart(4, '0');
});
const byNum = new Map(allItems.map((it) => [it.n, it]));
const thumbCache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
const selection = JSON.parse(fs.readFileSync(SELECTION_PATH, 'utf8'));

fs.mkdirSync(PUBLIC_LOC_DIR, { recursive: true });

const jobs = [];
for (const group of selection.curatedSummary) {
  for (const num of group.picks) {
    const item = byNum.get(num);
    const baseUrl = thumbCache[item.id];
    if (!baseUrl) throw new Error(`Missing baseUrl for #${num}`);
    jobs.push({ zoneId: group.zoneId, item, baseUrl });
  }
}

console.log(`Starting media ingest for ${jobs.length} curated items...`);
let completed = 0;
let cursor = 0;
const resultsByZone = Object.fromEntries(selection.curatedSummary.map((g) => [g.zoneId, []]));

async function downloadBuffer(url) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      if (attempt === 5) throw new Error(`Failed HTTP ${res.status} for ${url}`);
    } catch (err) {
      if (attempt === 5) throw err;
    }
    await new Promise((r) => setTimeout(r, 500 * attempt));
  }
}

async function worker() {
  while (cursor < jobs.length) {
    const job = jobs[cursor++];
    const { zoneId, item, baseUrl } = job;
    const zoneDir = path.join(PUBLIC_LOC_DIR, zoneId);
    fs.mkdirSync(zoneDir, { recursive: true });

    const code = item.code;
    const isVideo = item.type === 'Video';
    const thumbFile = path.join(zoneDir, `thumb-${code}.webp`);
    const thumbPublic = `/locations/${zoneId}/thumb-${code}.webp`;

    if (isVideo) {
      const mp4File = path.join(zoneDir, `${code}.mp4`);
      const mp4Public = `/locations/${zoneId}/${code}.mp4`;
      if (!fs.existsSync(mp4File)) {
        const mp4Buf = await downloadBuffer(`${baseUrl}=m18`);
        fs.writeFileSync(mp4File, mp4Buf);
      }
      if (!fs.existsSync(thumbFile)) {
        const posterBuf = await downloadBuffer(`${baseUrl}=w720`);
        await sharp(posterBuf)
          .rotate()
          .resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(thumbFile);
      }
      const meta = await sharp(thumbFile).metadata();
      resultsByZone[zoneId].push({
        num: item.n,
        code: `#${code}`,
        kind: 'video',
        src: mp4Public,
        thumbSrc: thumbPublic,
        width: meta.width || 640,
        height: meta.height || 480,
        dateLabel: item.dateOnly,
        caption: CAPTION_OVERRIDES[item.n] || `Momen video pada ${item.dateOnly}.`,
      });
    } else {
      const fullFile = path.join(zoneDir, `${code}.webp`);
      const fullPublic = `/locations/${zoneId}/${code}.webp`;
      if (!fs.existsSync(fullFile) || !fs.existsSync(thumbFile)) {
        const imgBuf = await downloadBuffer(`${baseUrl}=w1440`);
        await sharp(imgBuf)
          .rotate()
          .resize({ width: 1440, height: 1440, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 82 })
          .toFile(fullFile);
        await sharp(imgBuf)
          .rotate()
          .resize({ width: 512, height: 512, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 78 })
          .toFile(thumbFile);
      }
      const meta = await sharp(fullFile).metadata();
      resultsByZone[zoneId].push({
        num: item.n,
        code: `#${code}`,
        kind: 'photo',
        src: fullPublic,
        thumbSrc: thumbPublic,
        width: meta.width || 1200,
        height: meta.height || 900,
        dateLabel: item.dateOnly,
        caption: CAPTION_OVERRIDES[item.n] || `Kenangan pada ${item.dateOnly}.`,
      });
    }

    completed++;
    if (completed % 15 === 0 || completed === jobs.length) {
      console.log(`Processed ${completed}/${jobs.length} items...`);
    }
  }
}

await Promise.all(Array.from({ length: 8 }, () => worker()));

// Sort items chronologically inside each zone
for (const zoneId of Object.keys(resultsByZone)) {
  resultsByZone[zoneId].sort((a, b) => a.num - b.num);
}

fs.writeFileSync(MANIFEST_OUT, JSON.stringify(resultsByZone, null, 2), 'utf8');

// Compute total disk size
let totalBytes = 0;
let photoBytes = 0;
let videoBytes = 0;
for (const zoneId of Object.keys(resultsByZone)) {
  const dir = path.join(PUBLIC_LOC_DIR, zoneId);
  for (const f of fs.readdirSync(dir)) {
    const sz = fs.statSync(path.join(dir, f)).size;
    totalBytes += sz;
    if (f.endsWith('.mp4')) videoBytes += sz;
    else photoBytes += sz;
  }
}

console.log(`Manifest written to ${MANIFEST_OUT}`);
console.log(`Total size: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB (Photos/Thumbs: ${(photoBytes / (1024 * 1024)).toFixed(2)} MB, Videos: ${(videoBytes / (1024 * 1024)).toFixed(2)} MB)`);
