import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCATIONS } from '../data/locations';
import {
  isPointInBali,
  signedDistanceToBaliCoast,
  worldToMapPercent,
  BALI_SVG_PATH,
} from '../lib/baliGeography';
import { clampToIsland, getTerrainHeight, SUMMIT_HEIGHT, SUMMIT_POS } from '../lib/islandTerrain';

test('all 12 locations lie strictly inside the true Bali coastline polygon', () => {
  for (const loc of LOCATIONS) {
    const dist = signedDistanceToBaliCoast(loc.x, loc.z);
    assert.ok(dist > 1.0, `Location ${loc.slug} (${loc.x},${loc.z}) too close or outside Bali coast (${dist})`);
    assert.ok(getTerrainHeight(loc.x, loc.z) > 0, `Location ${loc.slug} has zero elevation`);
  }
});

test('relative Bali compass coordinates match real geography', () => {
  const bySlug = Object.fromEntries(LOCATIONS.map((l) => [l.slug, l]));
  // West -> East order
  assert.ok(bySlug['12-dermaga-jogja'].x < bySlug['08-kuliner-studio'].x);
  assert.ok(bySlug['08-kuliner-studio'].x < bySlug['03-katedral-toko-rohani'].x);
  assert.ok(bySlug['03-katedral-toko-rohani'].x < bySlug['05-renon-kpu'].x);
  assert.ok(bySlug['05-renon-kpu'].x < bySlug['01-kos-sanur'].x);
  assert.ok(bySlug['01-kos-sanur'].x < bySlug['07-pantai-sanur-icon'].x);

  // North -> South order
  assert.ok(bySlug['11-gunung-batur'].z < bySlug['10-bedugul'].z);
  assert.ok(bySlug['10-bedugul'].z < bySlug['03-katedral-toko-rohani'].z);
  assert.ok(bySlug['03-katedral-toko-rohani'].z < bySlug['06-panjer-itekes'].z);
  assert.ok(bySlug['06-panjer-itekes'].z < bySlug['02-rumah-tegal-sari'].z);
  assert.ok(bySlug['02-rumah-tegal-sari'].z < bySlug['09-pantai-bali-selatan'].z);
});

test('ocean coordinates return negative coast distance and clamp cleanly onto Bali land', () => {
  assert.equal(isPointInBali(0, 90), false);
  assert.ok(signedDistanceToBaliCoast(0, 90) < 0);

  const clamped = clampToIsland(0, 90);
  assert.equal(isPointInBali(clamped.x, clamped.z), true);

  assert.equal(Number(getTerrainHeight(SUMMIT_POS.x, SUMMIT_POS.z).toFixed(2)), SUMMIT_HEIGHT);
  assert.ok(BALI_SVG_PATH.startsWith('M ') && BALI_SVG_PATH.endsWith(' Z'));
  const pct = worldToMapPercent(SUMMIT_POS.x, SUMMIT_POS.z);
  assert.ok(pct.left > 50 && pct.top < 40);
});
