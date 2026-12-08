import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const UI_FILES = [
  'components/island/hud/TitleOverlay.tsx',
  'components/island/hud/GameHud.tsx',
  'components/island/hud/LocationGalleryModal.tsx',
  'components/island/hud/MinimapModal.tsx',
  'components/island/hud/CmsCollectionModal.tsx',
  'components/island/hud/LockedIslandOverlay.tsx',
  'components/island/hud/FinaleLetterModal.tsx',
  'components/island/hud/ToastStack.tsx',
  'components/island/IslandExperience.tsx',
  'components/AdminClient.tsx',
  'components/pwa/PwaRegister.tsx',
  'app/manifest.ts',
];

test('Anti-Slop R-02: zero em dashes in island and PWA UI copy', () => {
  for (const rel of UI_FILES) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
    assert.ok(!content.includes('—'), `Found forbidden em dash (—) in ${rel}`);
  }
});

test('Anti-Slop R-04 & R-19: zero generic Sparkles icons and zero animate-pulse loops', () => {
  for (const rel of UI_FILES) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
    assert.ok(!content.includes('Sparkles'), `Found generic Sparkles icon in ${rel}`);
    assert.ok(!content.includes('animate-pulse'), `Found endless animate-pulse in ${rel}`);
  }
});

test('Anti-Slop R-32: all interactive modals support Escape key dismissal', () => {
  for (const rel of [
    'components/island/hud/LocationGalleryModal.tsx',
    'components/island/hud/MinimapModal.tsx',
    'components/island/hud/CmsCollectionModal.tsx',
    'components/island/hud/FinaleLetterModal.tsx',
  ]) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
    assert.ok(content.includes('Escape'), `Missing Escape key handler in ${rel}`);
  }
});

test('V3 Zero-Book Architecture: HomePage renders 3D Island even when locked (no LockedBook)', () => {
  const home = fs.readFileSync(path.join(process.cwd(), 'app/page.tsx'), 'utf8');
  assert.ok(!home.includes('LockedBook'), 'app/page.tsx must not render LockedBook');
  assert.ok(home.includes('IslandExperienceLoader'), 'app/page.tsx must render IslandExperienceLoader');
});

test('Anti-Slop Human: globals.css enforces pointer cursor, visible focus ring, and reduced motion', () => {
  const css = fs.readFileSync(path.join(process.cwd(), 'app/globals.css'), 'utf8');
  assert.ok(css.includes('cursor: pointer'), 'Missing base-layer cursor: pointer');
  assert.ok(css.includes(':focus-visible'), 'Missing :focus-visible rule');
  assert.ok(css.includes('prefers-reduced-motion'), 'Missing prefers-reduced-motion rule');
});

test('Anti-Slop UI R-06, R-10, R-13: blur capped <= 2, no wide-tracked eyebrows, no cyan glow rings, true Bali SVG map', () => {
  let blurCount = 0;
  for (const rel of UI_FILES) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
    const matches = content.match(/backdrop-blur/g);
    blurCount += matches ? matches.length : 0;
    assert.ok(!content.includes('tracking-[0.2'), `Found wide-tracked eyebrow slop in ${rel}`);
  }
  assert.ok(blurCount <= 2, `Excessive glassmorphism: found ${blurCount} backdrop-blur usages (cap <= 2)`);

  const buildLoc = fs.readFileSync(path.join(process.cwd(), 'components/island/buildLocations.ts'), 'utf8');
  assert.ok(!buildLoc.includes('beaconRing'), 'Forbidden glowing cyan beaconRing still in buildLocations.ts');
  assert.ok(buildLoc.includes('penjor'), 'Expected Balinese Penjor markers in buildLocations.ts');

  const minimap = fs.readFileSync(path.join(process.cwd(), 'components/island/hud/MinimapModal.tsx'), 'utf8');
  assert.ok(minimap.includes('BALI_SVG_PATH'), 'MinimapModal must render true Bali SVG silhouette');
});
