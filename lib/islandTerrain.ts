import {
  BALI_HALF_W,
  closestPointOnBaliCoast,
  isPointInBali,
  signedDistanceToBaliCoast,
} from './baliGeography';

export const ISLAND_RADIUS = BALI_HALF_W;
export const PLAYABLE_RADIUS = BALI_HALF_W - 4;
export const SUMMIT_HEIGHT = 16.5;
export const LANDMARK_TRIGGER_RADIUS = 4.2;

export const SUMMIT_POS = { x: 46, z: -42 } as const; // Gunung Batur 1717 mdpl (Kintamani)
export const AGUNG_POS = { x: 68, z: -30 } as const; // Gunung Agung 3031m silhouette (Karangasem)
export const BEDUGUL_POS = { x: -6, z: -34 } as const; // Dataran Tinggi Bedugul
export const BUKIT_POS = { x: 6, z: 60 } as const; // Semenanjung Bukit (Uluwatu / Nyang-Nyang)

export function getTerrainHeight(x: number, z: number): number {
  const coastDist = signedDistanceToBaliCoast(x, z);
  if (coastDist <= 0) {
    return 0;
  }

  // Gentle sandy beach rise into flat Denpasar / coastal plains
  const shoreT = Math.min(1, coastDist / 8.5);
  const shoreSmooth = shoreT * shoreT * (3 - 2 * shoreT);
  const basePlain = 1.65 * shoreSmooth;

  // Subtle natural Bali rolling valleys (smooth, zero grid artifacts)
  const undulation = (Math.sin(x * 0.045) * Math.cos(z * 0.05) * 0.35 + 0.25) * shoreSmooth;

  // Gunung Batur 1717 mdpl (Kintamani) with flat summit plateau for Altar Finale
  const dBatur = Math.hypot(x - SUMMIT_POS.x, z - SUMMIT_POS.z);
  let baturBoost = 0;
  if (dBatur <= 4.4) {
    baturBoost = SUMMIT_HEIGHT - (basePlain + undulation);
  } else if (dBatur < 24) {
    const bt = (dBatur - 4.4) / (24 - 4.4);
    const bSmooth = 1 - bt * bt * (3 - 2 * bt);
    baturBoost = (SUMMIT_HEIGHT - (basePlain + undulation)) * Math.pow(bSmooth, 1.4);
  }

  // Gunung Agung scenic eastern volcanic peak (background landmark)
  const dAgung = Math.hypot(x - AGUNG_POS.x, z - AGUNG_POS.z);
  let agungBoost = 0;
  if (dAgung < 22) {
    const at = dAgung / 22;
    const aSmooth = 1 - at * at * (3 - 2 * at);
    agungBoost = 19.5 * Math.pow(aSmooth, 1.65);
  }

  // Dataran Tinggi Bedugul (central-north mountain ridge)
  const dBedugul = Math.hypot(x - BEDUGUL_POS.x, z - BEDUGUL_POS.z);
  let bedugulBoost = 0;
  if (dBedugul <= 5.5) {
    bedugulBoost = 7.4;
  } else if (dBedugul < 25) {
    const gt = (dBedugul - 5.5) / (25 - 5.5);
    const gSmooth = 1 - gt * gt * (3 - 2 * gt);
    bedugulBoost = 7.4 * Math.pow(gSmooth, 1.3);
  }

  // Bukit Peninsula limestone cliff plateau (Uluwatu / Nyang-Nyang)
  const dBukit = Math.hypot(x - BUKIT_POS.x, z - BUKIT_POS.z);
  let bukitBoost = 0;
  if (dBukit < 14 && z > 48) {
    const kt = dBukit / 14;
    const kSmooth = 1 - kt * kt * (3 - 2 * kt);
    bukitBoost = 2.1 * kSmooth;
  }

  const raw = basePlain + undulation + Math.max(baturBoost, agungBoost, bedugulBoost, bukitBoost);
  return Math.max(0, Math.min(22, raw));
}

export function clampToIsland(x: number, z: number): { x: number; z: number } {
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    return { x: 18, z: 14 };
  }
  if (isPointInBali(x, z)) {
    return { x, z };
  }
  // Project outside point back inside the closest Bali coastline edge by 1.2 units
  const edge = closestPointOnBaliCoast(x, z);
  const dx = edge.x - x;
  const dz = edge.z - z;
  const len = Math.hypot(dx, dz);
  if (len < 1e-6) return { x: edge.x, z: edge.z };
  const nudgedX = edge.x + (dx / len) * 1.2;
  const nudgedZ = edge.z + (dz / len) * 1.2;
  if (isPointInBali(nudgedX, nudgedZ)) {
    return { x: nudgedX, z: nudgedZ };
  }
  return { x: edge.x, z: edge.z };
}

export interface CompassTarget {
  x: number;
  z: number;
  label: string;
  distance: number;
  isSummit: boolean;
}

export interface AtmosphereState {
  phase: 'morning' | 'dusk' | 'night';
  progress: number;
  skyColor: string;
  fogColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  lanternsOn: boolean;
  starsOpacity: number;
}

export function getAtmosphereState(unlockedCount: number): AtmosphereState {
  const clamped = Math.max(0, Math.min(12, unlockedCount));
  const progress = clamped / 12;

  if (clamped >= 12) {
    return {
      phase: 'night',
      progress: 1,
      skyColor: '#141B2D',
      fogColor: '#182136',
      ambientIntensity: 0.5,
      sunColor: '#9FB8E8',
      sunIntensity: 0.4,
      lanternsOn: true,
      starsOpacity: 1,
    };
  }

  if (clamped >= 5) {
    return {
      phase: 'dusk',
      progress,
      skyColor: '#E8A278',
      fogColor: '#EBB692',
      ambientIntensity: 0.66,
      sunColor: '#FFB375',
      sunIntensity: 1.08,
      lanternsOn: true,
      starsOpacity: 0,
    };
  }

  return {
    phase: 'morning',
    progress,
    skyColor: '#DCE9EE',
    fogColor: '#EFE9DE',
    ambientIntensity: 0.88,
    sunColor: '#FFF4DA',
    sunIntensity: 1.28,
    lanternsOn: false,
    starsOpacity: 0,
  };
}

export interface CompassLandmarkRef {
  id: number;
  roman: string;
  title: string;
  x: number;
  z: number;
}

export function findCompassTargetFromList(
  playerPos: { x: number; z: number },
  unlockedIds: number[],
  landmarks: CompassLandmarkRef[]
): CompassTarget {
  const unlockedSet = new Set(unlockedIds);
  const remaining = landmarks.filter((lm) => !unlockedSet.has(lm.id));

  if (remaining.length === 0) {
    const distance = Math.hypot(SUMMIT_POS.x - playerPos.x, SUMMIT_POS.z - playerPos.z);
    return {
      x: SUMMIT_POS.x,
      z: SUMMIT_POS.z,
      label: 'Puncak Gunung Batur · Kue Ulang Tahun',
      distance,
      isSummit: true,
    };
  }

  let nearest = remaining[0];
  let bestDist = Math.hypot(nearest.x - playerPos.x, nearest.z - playerPos.z);

  for (let i = 1; i < remaining.length; i++) {
    const candidate = remaining[i];
    const dist = Math.hypot(candidate.x - playerPos.x, candidate.z - playerPos.z);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = candidate;
    }
  }

  return {
    x: nearest.x,
    z: nearest.z,
    label: `${nearest.roman}. ${nearest.title}`,
    distance: bestDist,
    isSummit: false,
  };
}

import { LOCATIONS } from '../data/locations';

export function findCompassTarget(
  playerPos: { x: number; z: number },
  unlockedIds: number[]
): CompassTarget {
  return findCompassTargetFromList(playerPos, unlockedIds, LOCATIONS);
}

export function getSpawnPoint(): { x: number; z: number } {
  // Spawn right outside Kos Jl. Hang Tuah, Sanur (34, 16)
  return clampToIsland(39.5, 17.5);
}
