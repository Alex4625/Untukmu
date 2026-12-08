import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_CAMERA_ZOOM,
  MAX_CAMERA_ZOOM,
  clampCameraZoom,
  projectMoveVector,
  computeCompassHeadingDeg,
} from '../lib/cameraControls';

test('clampCameraZoom keeps zoom within safe gameplay bounds', () => {
  assert.equal(clampCameraZoom(0.1), MIN_CAMERA_ZOOM);
  assert.equal(clampCameraZoom(4.5), MAX_CAMERA_ZOOM);
  assert.equal(clampCameraZoom(1.2), 1.2);
  assert.equal(clampCameraZoom(Number.NaN), 1.0);
});

test('projectMoveVector aligns forward movement with cameraYaw', () => {
  const north = projectMoveVector(0, -1, 0);
  assert.ok(Math.abs(north.x) < 1e-6);
  assert.ok(Math.abs(north.z - -1) < 1e-6);

  const west = projectMoveVector(0, -1, Math.PI / 2);
  assert.ok(Math.abs(west.x - -1) < 1e-6);
  assert.ok(Math.abs(west.z) < 1e-6);

  const south = projectMoveVector(0, -1, Math.PI);
  assert.ok(Math.abs(south.x) < 1e-6);
  assert.ok(Math.abs(south.z - 1) < 1e-6);
});

test('computeCompassHeadingDeg points 0 deg ahead and 90 deg right relative to cameraYaw', () => {
  const ahead = computeCompassHeadingDeg({ x: 0, z: 0 }, { x: 0, z: -10 }, 0);
  assert.ok(Math.abs(ahead) < 1e-4);

  const right = computeCompassHeadingDeg({ x: 0, z: 0 }, { x: 10, z: 0 }, 0);
  assert.ok(Math.abs(right - 90) < 1e-4);

  // Rotate camera 90 deg counter-clockwise (facing West): target at -X is now straight ahead (0 deg)
  const aheadWest = computeCompassHeadingDeg({ x: 0, z: 0 }, { x: -10, z: 0 }, Math.PI / 2);
  assert.ok(Math.abs(aheadWest) < 1e-4 || Math.abs(aheadWest - 360) < 1e-4);
});
