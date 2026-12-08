export const BALI_WORLD_WIDTH = 220;
export const BALI_WORLD_DEPTH = 150;
export const BALI_HALF_W = BALI_WORLD_WIDTH / 2;
export const BALI_HALF_D = BALI_WORLD_DEPTH / 2;

// Clockwise simplified silhouette of Bali Island in world XZ units (X: West -> East, Z: North -> South).
// Scale: ~220 units across (~145 km West-East) with readable Denpasar urban core and Bukit Peninsula neck.
export const BALI_COASTLINE: ReadonlyArray<readonly [number, number]> = [
  [-98, -24], // Gilimanuk Northwest tip
  [-84, -36], // West Buleleng
  [-56, -46], // Pemuteran / Seririt
  [-22, -54], // Lovina / Singaraja
  [16, -58],  // North Buleleng
  [48, -56],  // Tejakula / Kintamani North
  [76, -42],  // Tianyar / Tulamben
  [92, -26],  // Amed East tip
  [86, -12],  // Candidasa / Karangasem
  [66, 0],    // Padangbai / Kusamba
  [54, 14],   // Ketewel / North Sanur
  [49, 25],   // Sanur East coast
  [36, 35],   // Serangan / Benoa East
  [20, 44],   // Tanjung Benoa neck (East side)
  [25, 58],   // Nusa Dua / Bukit East
  [12, 68],   // Pandawa / Melasti South
  [-6, 66],   // Uluwatu / Nyang-Nyang West Bukit
  [-9, 52],   // Jimbaran / Bukit North-West
  [0, 42],    // Kuta / Seminyak neck (West side)
  [-12, 29],  // Canggu / Tanah Lot
  [-36, 16],  // Tabanan coast
  [-66, 4],   // Negara / Jembrana coast
  [-94, -13], // Gilimanuk Southwest bay
];

export function isPointInBali(x: number, z: number): boolean {
  let inside = false;
  const pts = BALI_COASTLINE;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const zi = pts[i][1];
    const xj = pts[j][0];
    const zj = pts[j][1];
    const intersect =
      zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function closestPointOnSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): { x: number; z: number; distSq: number } {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq)) : 0;
  const cx = ax + abx * t;
  const cz = az + abz * t;
  const dx = px - cx;
  const dz = pz - cz;
  return { x: cx, z: cz, distSq: dx * dx + dz * dz };
}

export function closestPointOnBaliCoast(x: number, z: number): { x: number; z: number; dist: number } {
  const pts = BALI_COASTLINE;
  let bestX = pts[0][0];
  let bestZ = pts[0][1];
  let bestDistSq = Infinity;

  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const hit = closestPointOnSegment(x, z, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
    if (hit.distSq < bestDistSq) {
      bestDistSq = hit.distSq;
      bestX = hit.x;
      bestZ = hit.z;
    }
  }
  return { x: bestX, z: bestZ, dist: Math.sqrt(bestDistSq) };
}

// Positive inside Bali landmass, negative in the ocean.
export function signedDistanceToBaliCoast(x: number, z: number): number {
  const { dist } = closestPointOnBaliCoast(x, z);
  return isPointInBali(x, z) ? dist : -dist;
}

export function worldToMapPercent(x: number, z: number): { left: number; top: number } {
  const left = ((x + BALI_HALF_W) / BALI_WORLD_WIDTH) * 100;
  const top = ((z + BALI_HALF_D) / BALI_WORLD_DEPTH) * 100;
  return {
    left: Math.max(2, Math.min(98, left)),
    top: Math.max(2, Math.min(98, top)),
  };
}

// SVG path string in viewBox "0 0 220 150" matching worldToMapPercent 1:1.
export const BALI_SVG_PATH =
  BALI_COASTLINE.map(
    ([x, z], i) => `${i === 0 ? 'M' : 'L'} ${(x + BALI_HALF_W).toFixed(1)} ${(z + BALI_HALF_D).toFixed(1)}`
  ).join(' ') + ' Z';
