export const MIN_CAMERA_ZOOM = 0.55;
export const MAX_CAMERA_ZOOM = 2.4;
export const DEFAULT_CAMERA_ZOOM = 1.0;
export const MIN_CAMERA_PITCH = 0.36;
export const MAX_CAMERA_PITCH = 1.05;
export const DEFAULT_CAMERA_PITCH = 0.66;

export function clampCameraZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return DEFAULT_CAMERA_ZOOM;
  return Math.max(MIN_CAMERA_ZOOM, Math.min(MAX_CAMERA_ZOOM, zoom));
}

export function clampCameraPitch(pitch: number): number {
  if (!Number.isFinite(pitch)) return DEFAULT_CAMERA_PITCH;
  return Math.max(MIN_CAMERA_PITCH, Math.min(MAX_CAMERA_PITCH, pitch));
}

// Projects screen-space input (inputX right, inputZ down/back) into world XZ relative to cameraYaw.
// When cameraYaw = 0, camera sits at +Z looking toward -Z (North), so inputZ = -1 moves along -Z.
export function projectMoveVector(
  inputX: number,
  inputZ: number,
  cameraYaw: number
): { x: number; z: number } {
  const cos = Math.cos(cameraYaw);
  const sin = Math.sin(cameraYaw);
  return {
    x: inputX * cos + inputZ * sin,
    z: -inputX * sin + inputZ * cos,
  };
}

// Returns clockwise degrees [0, 360) for a HUD compass needle pointing from player to target
// relative to current camera forward direction (0 deg = straight ahead on screen).
export function computeCompassHeadingDeg(
  player: { x: number; z: number },
  target: { x: number; z: number },
  cameraYaw: number
): number {
  const dx = target.x - player.x;
  const dz = target.z - player.z;
  // Angle from world -Z (North) clockwise toward +X (East)
  const worldAngle = Math.atan2(dx, -dz);
  // Camera forward points along (-sin(yaw), -cos(yaw)), whose clockwise angle from -Z is -cameraYaw
  const relativeRad = worldAngle + cameraYaw;
  const deg = (relativeRad * 180) / Math.PI;
  return ((deg % 360) + 360) % 360;
}
