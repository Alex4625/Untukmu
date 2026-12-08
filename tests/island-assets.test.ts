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
