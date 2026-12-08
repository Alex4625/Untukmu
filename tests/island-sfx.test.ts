import test from 'node:test';
import assert from 'node:assert/strict';
import {
  unlockAudioContext,
  playLandmarkChime,
  playCandleBlow,
  playFireworkBurst
} from '../lib/sfx';

test('SFX functions safely no-op in SSR/Node and when muted without throwing', () => {
  assert.doesNotThrow(() => unlockAudioContext());
  assert.doesNotThrow(() => playLandmarkChime(false));
  assert.doesNotThrow(() => playLandmarkChime(true));
  assert.doesNotThrow(() => playCandleBlow(false));
  assert.doesNotThrow(() => playCandleBlow(true));
  assert.doesNotThrow(() => playFireworkBurst(false));
  assert.doesNotThrow(() => playFireworkBurst(true));
});
