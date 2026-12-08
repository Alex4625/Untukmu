import * as THREE from 'three';

export interface IslandTextureSet {
  terrainDetail: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  baliBrick: THREE.CanvasTexture;
  stoneRoad: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function makeRepeatingTexture(canvas: HTMLCanvasElement, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createIslandTextures(): IslandTextureSet {
  // Smooth organic meadow variation with soft radial blotches (zero dot-grid or stripe artifacts)
  const [tCanvas, tCtx] = makeCanvas(256, 256);
  tCtx.fillStyle = '#F2F2F0';
  tCtx.fillRect(0, 0, 256, 256);
  let seed = 9137;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 48; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 18 + rand() * 34;
    const grad = tCtx.createRadialGradient(x, y, 2, x, y, r);
    const tint = i % 2 === 0 ? 'rgba(255,255,252,0.08)' : 'rgba(65,85,52,0.06)';
    grad.addColorStop(0, tint);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    tCtx.fillStyle = grad;
    tCtx.beginPath();
    tCtx.arc(x, y, r, 0, Math.PI * 2);
    tCtx.fill();
  }
  const terrainDetail = makeRepeatingTexture(tCanvas, 14, 10);

  // Balinese terracotta roof tiles
  const [rCanvas, rCtx] = makeCanvas(128, 128);
  rCtx.fillStyle = '#B85B3E';
  rCtx.fillRect(0, 0, 128, 128);
  for (let row = 0; row < 8; row++) {
    const y = row * 16;
    rCtx.fillStyle = 'rgba(72, 26, 14, 0.24)';
    rCtx.fillRect(0, y + 13, 128, 3);
    for (let col = 0; col < 8; col++) {
      const x = col * 16 + (row % 2 === 0 ? 0 : 8);
      rCtx.fillStyle = col % 2 === 0 ? 'rgba(255, 220, 195, 0.14)' : 'rgba(95, 34, 18, 0.12)';
      rCtx.fillRect(x % 128, y, 14, 13);
    }
  }
  const roofTile = makeRepeatingTexture(rCanvas, 3, 3);

  // Balinese carved red brick wall
  const [bCanvas, bCtx] = makeCanvas(128, 128);
  bCtx.fillStyle = '#AE5239';
  bCtx.fillRect(0, 0, 128, 128);
  bCtx.strokeStyle = 'rgba(235, 214, 188, 0.26)';
  bCtx.lineWidth = 2;
  for (let row = 0; row < 8; row++) {
    const y = row * 16;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(128, y);
    bCtx.stroke();
    const offset = row % 2 === 0 ? 0 : 16;
    for (let col = 0; col < 4; col++) {
      const x = (col * 32 + offset) % 128;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x, y + 16);
      bCtx.stroke();
    }
  }
  const baliBrick = makeRepeatingTexture(bCanvas, 2, 2);

  // Warm sandstone road surface
  const [sCanvas, sCtx] = makeCanvas(64, 64);
  sCtx.fillStyle = '#D7C5A5';
  sCtx.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 60; i++) {
    sCtx.fillStyle = i % 2 === 0 ? 'rgba(255,248,235,0.18)' : 'rgba(130,108,82,0.12)';
    sCtx.fillRect((i * 19) % 64, (i * 29) % 64, 5, 4);
  }
  const stoneRoad = makeRepeatingTexture(sCanvas, 1, 1);

  // Subtle shimmering ocean wave pattern
  const [wCanvas, wCtx] = makeCanvas(128, 128);
  wCtx.fillStyle = '#4791AD';
  wCtx.fillRect(0, 0, 128, 128);
  wCtx.strokeStyle = 'rgba(235, 248, 255, 0.18)';
  wCtx.lineWidth = 2;
  for (let y = 10; y < 128; y += 20) {
    wCtx.beginPath();
    for (let x = 0; x <= 128; x += 8) {
      const wy = y + Math.sin((x / 128) * Math.PI * 2) * 2.5;
      if (x === 0) wCtx.moveTo(x, wy);
      else wCtx.lineTo(x, wy);
    }
    wCtx.stroke();
  }
  const waterRipple = makeRepeatingTexture(wCanvas, 28, 22);

  return {
    terrainDetail,
    roofTile,
    baliBrick,
    stoneRoad,
    waterRipple,
    dispose: () => {
      terrainDetail.dispose();
      roofTile.dispose();
      baliBrick.dispose();
      stoneRoad.dispose();
      waterRipple.dispose();
    },
  };
}

export function createSignpostTexture(label: string, visited: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 96);
  ctx.clearRect(0, 0, 512, 96);

  // Crisp editorial wooden/paper signboard (restrained 10px radius, zero bloated pill)
  ctx.beginPath();
  ctx.roundRect(12, 12, 488, 72, 10);
  ctx.fillStyle = visited ? '#1C1A18' : '#F5F0E8';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = visited ? '#2F6E4E' : '#9E5233';
  ctx.stroke();

  // Subtle left state tab (functional: visited vs unvisited)
  ctx.fillStyle = visited ? '#49A374' : '#C96F4B';
  ctx.fillRect(14, 14, 12, 68);

  ctx.font = '700 28px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillStyle = visited ? '#F5F0E8' : '#1C1A18';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 42, 49, 444);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
