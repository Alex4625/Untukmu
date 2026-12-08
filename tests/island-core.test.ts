import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LOCATIONS, FINALE_FALLBACK_LETTER } from '../data/locations';
import {
  PLAYABLE_RADIUS,
  SUMMIT_HEIGHT,
  SUMMIT_POS,
  getTerrainHeight,
  clampToIsland,
  findCompassTarget,
  getAtmosphereState,
  getSpawnPoint,
} from '../lib/islandTerrain';
import { useIslandStore } from '../store/useIslandStore';

test('LOCATIONS has 12 Mini-Bali zones inside playable radius with all 88 media files present on disk', () => {
  assert.equal(LOCATIONS.length, 12);
  assert.ok(FINALE_FALLBACK_LETTER.title.includes('Nona'));

  let totalMedia = 0;
  LOCATIONS.forEach((loc, idx) => {
    assert.equal(loc.id, idx + 1);
    const r = Math.hypot(loc.x, loc.z);
    assert.ok(r <= PLAYABLE_RADIUS, `Location ${loc.slug} outside playable radius (${r})`);
    const y = getTerrainHeight(loc.x, loc.z);
    assert.ok(y >= 0 && y <= SUMMIT_HEIGHT, `Location ${loc.slug} height out of bounds (${y})`);
    assert.ok(loc.media.length >= 2, `Location ${loc.slug} should have at least 2 media items`);
    const collagePath = path.join(process.cwd(), 'public', loc.collageSrc.replace(/^\//, ''));
    assert.ok(fs.existsSync(collagePath), `Missing FigCraft collage: ${collagePath}`);

    for (const item of loc.media) {
      totalMedia++;
      const fullPath = path.join(process.cwd(), 'public', item.src.replace(/^\//, ''));
      const thumbPath = path.join(process.cwd(), 'public', item.thumbSrc.replace(/^\//, ''));
      assert.ok(fs.existsSync(fullPath), `Missing media file: ${fullPath}`);
      assert.ok(fs.existsSync(thumbPath), `Missing thumb file: ${thumbPath}`);
    }
  });

  assert.equal(totalMedia, 88);
  assert.equal(
    Number(getTerrainHeight(SUMMIT_POS.x, SUMMIT_POS.z).toFixed(2)),
    SUMMIT_HEIGHT
  );
});

test('clampToIsland constrains out-of-bounds coordinates and handles origin safely', () => {
  const origin = clampToIsland(0, 0);
  assert.equal(origin.x, 0);
  assert.equal(origin.z, 0);

  const far = clampToIsland(200, 0);
  assert.ok(Math.hypot(far.x, far.z) <= PLAYABLE_RADIUS + 0.0001);
  assert.ok(!Number.isNaN(far.x) && !Number.isNaN(far.z));
});

test('findCompassTarget points to nearest unvisited location and switches to Gunung Batur summit at 12/12', () => {
  const firstTarget = findCompassTarget({ x: LOCATIONS[0].x, z: LOCATIONS[0].z }, []);
  assert.equal(firstTarget.isSummit, false);
  assert.equal(firstTarget.x, LOCATIONS[0].x);

  const afterFirst = findCompassTarget({ x: LOCATIONS[0].x, z: LOCATIONS[0].z }, [1]);
  assert.equal(afterFirst.isSummit, false);
  assert.notEqual(afterFirst.x, LOCATIONS[0].x);

  const allUnlocked = LOCATIONS.map((l) => l.id);
  const summitTarget = findCompassTarget({ x: 0, z: 0 }, allUnlocked);
  assert.equal(summitTarget.isSummit, true);
  assert.equal(summitTarget.x, SUMMIT_POS.x);
  assert.equal(summitTarget.z, SUMMIT_POS.z);
});

test('getAtmosphereState transitions cleanly from morning to dusk to night', () => {
  const morning = getAtmosphereState(0);
  assert.equal(morning.phase, 'morning');
  assert.equal(morning.lanternsOn, false);
  assert.equal(morning.starsOpacity, 0);

  const dusk = getAtmosphereState(6);
  assert.equal(dusk.phase, 'dusk');
  assert.equal(dusk.lanternsOn, true);

  const night = getAtmosphereState(12);
  assert.equal(night.phase, 'night');
  assert.equal(night.lanternsOn, true);
  assert.equal(night.starsOpacity, 1);
});

test('useIslandStore supports unlocks, scooter toggle, fast-travel teleport, and summit finale', () => {
  const store = useIslandStore.getState();
  store.resetProgress();

  assert.equal(useIslandStore.getState().phase, 'TITLE');
  assert.deepEqual(useIslandStore.getState().unlockedIds, []);

  // Scooter <-> Walk toggle
  const initialMode = useIslandStore.getState().transportMode;
  useIslandStore.getState().toggleTransportMode();
  assert.notEqual(useIslandStore.getState().transportMode, initialMode);

  // Fast-travel teleport
  useIslandStore.getState().requestTeleport(10, 12);
  assert.equal(useIslandStore.getState().teleportTarget?.x, 10);
  assert.equal(useIslandStore.getState().teleportTarget?.z, 12);
  useIslandStore.getState().clearTeleport();
  assert.equal(useIslandStore.getState().teleportTarget, null);

  // Open & unlock 12/12
  useIslandStore.getState().openMemory(1);
  assert.deepEqual(useIslandStore.getState().unlockedIds, [1]);
  useIslandStore.getState().closeMemory();
  assert.equal(useIslandStore.getState().phase, 'EXPLORING');

  for (let i = 2; i <= 11; i++) {
    useIslandStore.getState().unlockMemory(i);
  }
  useIslandStore.getState().openMemory(12);
  useIslandStore.getState().closeMemory();
  assert.equal(useIslandStore.getState().unlockedIds.length, 12);
  assert.equal(useIslandStore.getState().phase, 'SUMMIT_UNLOCKING');

  useIslandStore.getState().markCakeBlown();
  assert.equal(useIslandStore.getState().isCakeBlown, true);

  useIslandStore.getState().resetProgress();
  assert.equal(useIslandStore.getState().unlockedIds.length, 0);
  assert.equal(useIslandStore.getState().isCakeBlown, false);
});

test('getSpawnPoint places couple inside playable radius near Kos Jl. Hang Tuah', () => {
  const sp = getSpawnPoint();
  const r = Math.hypot(sp.x, sp.z);
  assert.ok(r <= PLAYABLE_RADIUS, `Spawn outside playable radius: ${r}`);
  const distToKos = Math.hypot(sp.x - LOCATIONS[0].x, sp.z - LOCATIONS[0].z);
  assert.ok(distToKos >= 3.5 && distToKos <= 8.0, `Expected spawn near Kos Hang Tuah, got ${distToKos}`);
});
