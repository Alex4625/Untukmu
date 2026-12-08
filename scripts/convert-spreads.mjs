import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, 'exports_png');
const THUMB_DIR = path.join(ROOT, 'public', 'spreads', 'thumb');
const FULL_DIR = path.join(ROOT, 'public', 'spreads', 'full');
const ICONS_DIR = path.join(ROOT, 'public', 'icons');

fs.mkdirSync(THUMB_DIR, { recursive: true });
fs.mkdirSync(FULL_DIR, { recursive: true });
fs.mkdirSync(ICONS_DIR, { recursive: true });

const files = fs
  .readdirSync(SOURCE_DIR)
  .filter((f) => f.toLowerCase().endsWith('.png'))
  .sort();

if (files.length !== 13) {
  throw new Error(`Expected 13 PNG files in exports_png, found ${files.length}`);
}

let totalThumb = 0;
let totalFull = 0;

for (let i = 0; i < files.length; i++) {
  const id = String(i + 1).padStart(2, '0');
  const inputPath = path.join(SOURCE_DIR, files[i]);
  const thumbOut = path.join(THUMB_DIR, `${id}.webp`);
  const fullOut = path.join(FULL_DIR, `${id}.webp`);

  await sharp(inputPath)
    .resize({ width: 512, withoutEnlargement: true })
    .webp({ quality: 75 })
    .toFile(thumbOut);

  await sharp(inputPath)
    .resize({ width: 1440, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(fullOut);

  const thumbSize = fs.statSync(thumbOut).size;
  const fullSize = fs.statSync(fullOut).size;
  totalThumb += thumbSize;
  totalFull += fullSize;
  console.log(`${id}.webp <- ${files[i]} (thumb: ${(thumbSize / 1024).toFixed(1)} KB, full: ${(fullSize / 1024).toFixed(1)} KB)`);
}

const iconSvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#1C1A18"/>
  <circle cx="256" cy="256" r="196" fill="#2A2420" stroke="#C96F4B" stroke-width="6"/>
  <ellipse cx="256" cy="316" rx="128" ry="44" fill="#6B8E6E"/>
  <path d="M168 308 Q256 176 344 308 Z" fill="#8D5B4C"/>
  <path d="M256 178 C244 156 212 158 212 184 C212 206 256 232 256 232 C256 232 300 206 300 184 C300 158 268 156 256 178 Z" fill="#C96F4B"/>
  <text x="256" y="408" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="44" fill="#F5F0E8">10 · 12</text>
</svg>
`);

for (const size of [192, 512]) {
  const out = path.join(ICONS_DIR, `icon-${size}.png`);
  await sharp(iconSvg).resize(size, size).png().toFile(out);
  console.log(`icon-${size}.png (${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
}

console.log(`Done! Total thumb: ${(totalThumb / 1024).toFixed(1)} KB, Total full: ${(totalFull / (1024 * 1024)).toFixed(2)} MB`);
