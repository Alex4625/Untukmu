'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { LOCATIONS } from '@/data/locations';
import {
  BALI_WORLD_DEPTH,
  BALI_WORLD_WIDTH,
  isPointInBali,
  signedDistanceToBaliCoast,
} from '@/lib/baliGeography';
import {
  DEFAULT_CAMERA_PITCH,
  clampCameraPitch,
  clampCameraZoom,
  projectMoveVector,
} from '@/lib/cameraControls';
import {
  AGUNG_POS,
  BEDUGUL_POS,
  LANDMARK_TRIGGER_RADIUS,
  SUMMIT_HEIGHT,
  SUMMIT_POS,
  clampToIsland,
  getAtmosphereState,
  getSpawnPoint,
  getTerrainHeight,
} from '@/lib/islandTerrain';
import { playCandleBlow, playFireworkBurst, playLandmarkChime } from '@/lib/sfx';
import { useIslandStore } from '@/store/useIslandStore';
import { buildDetailedCoupleRig } from './buildCharacters';
import { buildAllLocations, type LocationNode } from './buildLocations';
import {
  createIslandTextures,
  createSignpostTexture,
  type IslandTextureSet,
} from './proceduralTextures';

export interface IslandCanvasProps {
  joystickRef: MutableRefObject<{ x: number; y: number }>;
  playerPosRef: MutableRefObject<{ x: number; z: number }>;
  cameraYawRef: MutableRefObject<number>;
  blowCandleRef?: MutableRefObject<(() => void) | null>;
  isLocked?: boolean;
}

const WALK_SPEED = 7.5;
const SCOOTER_SPEED = 24.0;
const FIREWORK_COLORS = ['#F2C567', '#E57A60', '#8FB8DE', '#F5E7CE', '#D96B8C'];

function buildBaliTerrainMesh(textures: IslandTextureSet): THREE.Mesh {
  const width = BALI_WORLD_WIDTH + 24;
  const depth = BALI_WORLD_DEPTH + 24;
  const geo = new THREE.PlaneGeometry(width, depth, 144, 100);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cSand = new THREE.Color('#E8D3AD');
  const cGrass = new THREE.Color('#6E9757');
  const cHighland = new THREE.Color('#477045');
  const cVolcanic = new THREE.Color('#665F57');
  const cSummit = new THREE.Color('#CBA66A');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const coastDist = signedDistanceToBaliCoast(x, z);
    const h = coastDist <= 0 ? -1.4 : getTerrainHeight(x, z);
    pos.setY(i, h);

    const dBatur = Math.hypot(x - SUMMIT_POS.x, z - SUMMIT_POS.z);
    const dAgung = Math.hypot(x - AGUNG_POS.x, z - AGUNG_POS.z);
    const dBedugul = Math.hypot(x - BEDUGUL_POS.x, z - BEDUGUL_POS.z);

    if (coastDist < 3.6 || h < 0.55) {
      tmp.copy(cSand);
    } else if (dBatur < 4.6) {
      tmp.copy(cSummit);
    } else if ((dBatur < 20 || dAgung < 18) && h > 4.5) {
      const blend = Math.min(1, (h - 4.5) / 7.5);
      tmp.copy(cGrass).lerp(cVolcanic, blend);
    } else if (dBedugul < 21 && h > 3.2) {
      const blend = Math.min(1, (h - 3.2) / 4.2);
      tmp.copy(cGrass).lerp(cHighland, blend);
    } else {
      const shade = 0.94 + Math.sin(x * 0.08) * Math.cos(z * 0.08) * 0.06;
      tmp.copy(cGrass).multiplyScalar(shade);
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: textures.terrainDetail,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function buildBaliHighways(
  parent: THREE.Group,
  textures: IslandTextureSet
): THREE.PointLight[] {
  // Real Bali road corridors connecting all 12 locations
  const routes: Array<Array<[number, number]>> = [
    // Sanur -> Kos Hang Tuah -> Renon -> Katedral -> Kuliner/Tabanan -> Gilimanuk
    [[44, 21], [34, 16], [24, 10], [18, 14], [-8, 6], [-48, -4], [-88, -22]],
    // Katedral -> Panjer -> Rumah Tegal Sari -> Bukit Peninsula / Pantai Selatan
    [[18, 14], [16, 21], [14, 30], [10, 44], [6, 60]],
    // Kos Hang Tuah -> UNDIKNAS -> Rumah Tegal Sari
    [[34, 16], [26, 27], [14, 30]],
    // Katedral -> Bedugul Highlands
    [[18, 14], [6, -10], [-6, -34]],
    // Renon -> Kintamani / Gunung Batur 1717m
    [[24, 10], [36, -16], [46, -42]],
  ];

  const roadMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: textures.stoneRoad,
    roughness: 0.94,
  });
  const lampPostMat = new THREE.MeshStandardMaterial({ color: '#3E332A', roughness: 0.85 });
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: '#FFE5A8',
    emissive: '#FFBE63',
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });

  const streetLights: THREE.PointLight[] = [];

  for (const pts of routes) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i];
      const [x2, z2] = pts[i + 1];
      const dist = Math.hypot(x2 - x1, z2 - z1);
      const steps = Math.max(4, Math.ceil(dist / 2.6));
      for (let s = 0; s < steps; s++) {
        const t = (s + 0.5) / steps;
        const x = x1 + (x2 - x1) * t;
        const z = z1 + (z2 - z1) * t;
        if (!isPointInBali(x, z)) continue;
        const y = getTerrainHeight(x, z);
        if (y < 0.25) continue;

        const tile = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.08, 8), roadMat);
        tile.position.set(x, y + 0.03, z);
        tile.receiveShadow = true;
        parent.add(tile);

        if (s === Math.floor(steps / 2) && streetLights.length < 12) {
          const lx = x + 1.45;
          const lz = z + 1.0;
          if (isPointInBali(lx, lz)) {
            const ly = getTerrainHeight(lx, lz);
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 2.1, 6), lampPostMat);
            post.position.set(lx, ly + 1.05, lz);
            parent.add(post);

            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), lampBulbMat);
            bulb.position.set(lx, ly + 2.16, lz);
            parent.add(bulb);

            const pl = new THREE.PointLight('#FFBE6B', 0, 8.5, 2);
            pl.position.set(lx, ly + 2.25, lz);
            parent.add(pl);
            streetLights.push(pl);
          }
        }
      }
    }
  }
  return streetLights;
}

function buildCoconutPalm(trunkMat: THREE.Material, leafMat: THREE.Material): THREE.Group {
  const palm = new THREE.Group();
  for (let s = 0; s < 4; s++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 - s * 0.01, 0.11 - s * 0.01, 0.62, 6),
      trunkMat
    );
    seg.position.set(s * 0.07, 0.3 + s * 0.56, 0);
    seg.rotation.z = -0.09 * s;
    palm.add(seg);
  }
  const crown = new THREE.Group();
  crown.position.set(0.26, 2.4, 0);
  for (let f = 0; f < 6; f++) {
    const frond = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.05, 0.25), leafMat);
    const angle = (f / 6) * Math.PI * 2;
    frond.position.set(Math.cos(angle) * 0.48, -0.08, Math.sin(angle) * 0.48);
    frond.rotation.y = -angle;
    frond.rotation.z = -0.35;
    crown.add(frond);
  }
  palm.add(crown);
  return palm;
}

function buildBaliVegetation(parent: THREE.Group) {
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#7A5437', roughness: 0.9, flatShading: true });
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: '#588C4B', roughness: 0.85, flatShading: true });
  const leafMats = ['#4B7947', '#5C8B52', '#6A985A'].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.88, flatShading: true })
  );

  let seed = 7823;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  let placed = 0;
  for (let tries = 0; tries < 520 && placed < 155; tries++) {
    const x = (rand() - 0.5) * 204;
    const z = (rand() - 0.5) * 136;
    const coastDist = signedDistanceToBaliCoast(x, z);
    if (coastDist < 1.8) continue;

    let tooClose = false;
    for (const loc of LOCATIONS) {
      if (Math.hypot(x - loc.x, z - loc.z) < 6.5) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;

    const y = getTerrainHeight(x, z);
    if (y > 11.5) continue;

    if (coastDist < 7.5) {
      const palm = buildCoconutPalm(trunkMat, palmLeafMat);
      palm.scale.setScalar(0.85 + rand() * 0.45);
      palm.rotation.y = rand() * Math.PI * 2;
      palm.position.set(x, y, z);
      parent.add(palm);
      placed++;
      continue;
    }

    const tree = new THREE.Group();
    const scale = 0.8 + rand() * 0.65;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 1.0, 6), trunkMat);
    trunk.position.y = 0.5;
    tree.add(trunk);

    const dBedugul = Math.hypot(x - BEDUGUL_POS.x, z - BEDUGUL_POS.z);
    if (dBedugul < 24 || y > 4.2) {
      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.48, 6), leafMats[0]);
      cone1.position.y = 1.42;
      tree.add(cone1);
      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.12, 6), leafMats[1]);
      cone2.position.y = 2.2;
      tree.add(cone2);
    } else {
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7, 0), leafMats[placed % leafMats.length]);
      crown.position.y = 1.38;
      tree.add(crown);
    }

    tree.scale.setScalar(scale);
    tree.position.set(x, y, z);
    parent.add(tree);
    placed++;
  }
}

function buildSummitCake(): {
  group: THREE.Group;
  flame: THREE.Mesh;
  flameLight: THREE.PointLight;
} {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.25, 0.6, 18),
    new THREE.MeshStandardMaterial({ color: '#F7ECE0', roughness: 0.55 })
  );
  base.position.y = 0.3;
  base.castShadow = true;
  group.add(base);

  const topTier = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.85, 0.46, 18),
    new THREE.MeshStandardMaterial({ color: '#E8A58C', roughness: 0.5 })
  );
  topTier.position.y = 0.82;
  topTier.castShadow = true;
  group.add(topTier);

  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.52, 10),
    new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.4 })
  );
  candle.position.y = 1.3;
  group.add(candle);

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.3, 10),
    new THREE.MeshBasicMaterial({ color: '#FFD466' })
  );
  flame.position.y = 1.68;
  group.add(flame);

  const flameLight = new THREE.PointLight('#FFB94D', 2.4, 12, 2);
  flameLight.position.y = 1.85;
  group.add(flameLight);

  group.position.set(SUMMIT_POS.x, SUMMIT_HEIGHT, SUMMIT_POS.z);
  return { group, flame, flameLight };
}

export function IslandCanvas({
  joystickRef,
  playerPosRef,
  cameraYawRef,
  blowCandleRef,
  isLocked = false,
}: IslandCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const textures = createIslandTextures();
    const scene = new THREE.Scene();
    const initSky = isLocked ? '#1B2438' : '#DCE9EE';
    scene.background = new THREE.Color(initSky);
    scene.fog = new THREE.FogExp2(isLocked ? '#1E2940' : '#EFE9DE', isLocked ? 0.006 : 0.0026);

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.2,
      580
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight('#FFF8EE', '#5D7B52', isLocked ? 0.55 : 0.9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(isLocked ? '#9DB6E6' : '#FFF4DA', isLocked ? 0.55 : 1.3);
    sunLight.position.set(60, 85, 50);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 260;
    const dCam = 115;
    sunLight.shadow.camera.left = -dCam;
    sunLight.shadow.camera.right = dCam;
    sunLight.shadow.camera.top = dCam;
    sunLight.shadow.camera.bottom = -dCam;
    scene.add(sunLight);

    // Wide Bali Sea & Indian Ocean plane
    const oceanMat = new THREE.MeshStandardMaterial({
      color: isLocked ? '#1E3C57' : '#509BB8',
      map: textures.waterRipple,
      roughness: 0.26,
      metalness: 0.14,
    });
    const ocean = new THREE.Mesh(new THREE.CircleGeometry(360, 64), oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.18;
    ocean.receiveShadow = true;
    scene.add(ocean);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    worldGroup.add(buildBaliTerrainMesh(textures));
    const streetLights = buildBaliHighways(worldGroup, textures);
    buildBaliVegetation(worldGroup);

    // Subtle floating golden motes
    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const a = (i / moteCount) * Math.PI * 2;
      const r = 10 + (i % 24) * 3.8;
      motePos[i * 3] = Math.cos(a) * r;
      motePos[i * 3 + 1] = 3.5 + (i % 8) * 1.4;
      motePos[i * 3 + 2] = Math.sin(a) * r * 0.7;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: '#FFF2C8', size: 0.35, transparent: true, opacity: 0.55 })
    );
    scene.add(motes);

    // High drifting tropical clouds over Bali mountains
    const clouds: Array<{ mesh: THREE.Group; angle: number; radius: number; speed: number; y: number }> = [];
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.95,
      transparent: true,
      opacity: isLocked ? 0.34 : 0.8,
    });
    for (let i = 0; i < 14; i++) {
      const c = new THREE.Group();
      const p1 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), cloudMat);
      const p2 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3, 0), cloudMat);
      p2.position.set(2.6, -0.3, 0.3);
      const p3 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), cloudMat);
      p3.position.set(-2.4, -0.4, -0.3);
      c.add(p1, p2, p3);
      const angle = (i / 14) * Math.PI * 2;
      const radius = 45 + (i % 4) * 26;
      const y = 30 + (i % 4) * 4.5;
      c.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius * 0.72);
      scene.add(c);
      clouds.push({ mesh: c, angle, radius, speed: 0.008 + (i % 3) * 0.003, y });
    }

    // Stars
    const starPos = new Float32Array(220 * 3);
    for (let i = 0; i < 220; i++) {
      const th = (i * 2.39996) % (Math.PI * 2);
      const rad = 110 + (i % 45) * 3.0;
      starPos[i * 3] = Math.cos(th) * rad;
      starPos[i * 3 + 1] = 48 + (i % 28) * 2.5;
      starPos[i * 3 + 2] = Math.sin(th) * rad;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#FFF4DC',
      size: 0.9,
      transparent: true,
      opacity: isLocked ? 0.85 : 0,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    const textureLoader = new THREE.TextureLoader();
    const locationNodes: LocationNode[] = buildAllLocations(worldGroup, textureLoader, textures);

    const cake = buildSummitCake();
    cake.group.visible = false;
    worldGroup.add(cake.group);

    const couple = buildDetailedCoupleRig();
    const spawn = getSpawnPoint();
    playerPosRef.current = { x: spawn.x, z: spawn.z };
    couple.root.position.set(spawn.x, getTerrainHeight(spawn.x, spawn.z), spawn.z);
    couple.root.visible = !isLocked;
    worldGroup.add(couple.root);

    // Fireworks pool
    const fireworks: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3; life: number }> = [];
    const spawnFireworkBurst = () => {
      const origin = new THREE.Vector3(
        SUMMIT_POS.x + (Math.random() - 0.5) * 9,
        SUMMIT_HEIGHT + 5.5 + Math.random() * 4.5,
        SUMMIT_POS.z + (Math.random() - 0.5) * 9
      );
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const pMat = new THREE.MeshBasicMaterial({ color });
      for (let i = 0; i < 18; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), pMat);
        m.position.copy(origin);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const spd = 3.0 + Math.random() * 3.8;
        const vel = new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * spd,
          Math.cos(phi) * spd + 1.6,
          Math.sin(phi) * Math.sin(theta) * spd
        );
        scene.add(m);
        fireworks.push({ mesh: m, vel, life: 1.5 });
      }
      playFireworkBurst();
    };

    const triggerBlowCandle = () => {
      const state = useIslandStore.getState();
      if (state.phase !== 'FINALE_CAKE') return;
      playCandleBlow();
      state.markCakeBlown();
      state.setPhase('FINALE_FIREWORKS');
      state.pushToast({
        kind: 'success',
        title: 'Lilin ditiup! Selamat ulang tahun, Nona.',
        detail: 'Membuka Kotak Surat spesial untukmu...',
      });
      spawnFireworkBurst();
      setTimeout(spawnFireworkBurst, 600);
      setTimeout(spawnFireworkBurst, 1200);
      setTimeout(() => {
        useIslandStore.getState().setPhase('FINALE_LETTER');
      }, 2100);
    };

    if (blowCandleRef) {
      blowCandleRef.current = triggerBlowCandle;
    }

    // Orbit, pitch & pinch-zoom camera state
    let cameraYaw = 0;
    let cameraPitch = DEFAULT_CAMERA_PITCH;
    let lastResetSeq = useIslandStore.getState().resetCameraSeq;

    const activePointers = new Map<number, { x: number; y: number }>();
    let dragMovedDist = 0;
    let lastPinchDist = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (isLocked) return;
      renderer.domElement.setPointerCapture(e.pointerId);
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        dragMovedDist = 0;
      } else if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isLocked || !activePointers.has(e.pointerId)) return;
      const prev = activePointers.get(e.pointerId)!;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 1) {
        dragMovedDist += Math.hypot(dx, dy);
        cameraYaw -= dx * 0.0065;
        cameraPitch = clampCameraPitch(cameraPitch + dy * 0.0045);
        cameraYawRef.current = cameraYaw;
      } else if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (lastPinchDist > 0) {
          useIslandStore.getState().adjustCameraZoom((lastPinchDist - dist) * 0.004);
        }
        lastPinchDist = dist;
        dragMovedDist = 20;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = 0;
    };

    const onWheel = (e: WheelEvent) => {
      if (isLocked) return;
      const state = useIslandStore.getState();
      if (state.phase !== 'EXPLORING') return;
      e.preventDefault();
      state.setCameraZoom(clampCameraZoom(state.cameraZoom + e.deltaY * 0.0012));
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => keys.add(e.key.toLowerCase());
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onCanvasClick = (e: MouseEvent) => {
      if (isLocked || dragMovedDist > 7) return;
      const state = useIslandStore.getState();
      if (state.phase === 'TITLE' || state.minimapOpen || state.activeCmsModal) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      if (state.phase === 'FINALE_CAKE' && cake.group.visible) {
        const hits = raycaster.intersectObject(cake.group, true);
        if (hits.length > 0) {
          triggerBlowCandle();
          return;
        }
      }

      if (state.phase === 'EXPLORING') {
        for (const node of locationNodes) {
          const hits = raycaster.intersectObject(node.root, true);
          if (hits.length > 0) {
            const wasNew = !state.unlockedIds.includes(node.location.id);
            playLandmarkChime();
            state.openMemory(node.location.id);
            if (wasNew) {
              state.pushToast({
                kind: 'success',
                title: `Zona ${node.location.roman} terbuka: ${node.location.shortTitle}`,
                detail: `${node.location.areaLabel} (${state.unlockedIds.length + 1}/12 zona)`,
              });
            }
            return;
          }
        }
      }
    };
    renderer.domElement.addEventListener('click', onCanvasClick);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const targetSky = new THREE.Color(initSky);
    const targetFog = new THREE.Color(isLocked ? '#1E2940' : '#EFE9DE');
    const desiredCamPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();
    let heading = -Math.PI * 0.65;
    let lastTeleportSeq = 0;
    let summitPanTimer = 0;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      textures.waterRipple.offset.x = elapsed * 0.015;
      textures.waterRipple.offset.y = elapsed * 0.01;
      motes.rotation.y = elapsed * 0.025;

      for (const c of clouds) {
        c.angle += c.speed * dt;
        c.mesh.position.set(Math.cos(c.angle) * c.radius, c.y, Math.sin(c.angle) * c.radius * 0.72);
      }

      if (isLocked) {
        const orbitAngle = elapsed * 0.07;
        camera.position.set(Math.cos(orbitAngle) * 125, 52, Math.sin(orbitAngle) * 105);
        camera.lookAt(12, 4, 4);
        for (const sl of streetLights) sl.intensity = 1.6;
        for (const node of locationNodes) {
          node.penjor.visible = true;
          node.signSprite.visible = false;
          node.lanternLight.intensity = 1.6;
          if (node.ferryBoat) node.ferryBoat.position.y = -0.42 + Math.sin(elapsed * 1.6) * 0.1;
        }
        renderer.render(scene, camera);
        return;
      }

      const state = useIslandStore.getState();

      if (state.resetCameraSeq !== lastResetSeq) {
        lastResetSeq = state.resetCameraSeq;
        cameraYaw = 0;
        cameraPitch = DEFAULT_CAMERA_PITCH;
        cameraYawRef.current = 0;
      }

      if (state.teleportTarget && state.teleportTarget.seq !== lastTeleportSeq) {
        lastTeleportSeq = state.teleportTarget.seq;
        const clamped = clampToIsland(state.teleportTarget.x, state.teleportTarget.z);
        playerPosRef.current = clamped;
        couple.root.position.set(clamped.x, getTerrainHeight(clamped.x, clamped.z), clamped.z);
        state.clearTeleport();
      }

      const atmo = getAtmosphereState(state.unlockedIds.length);
      targetSky.set(atmo.skyColor);
      targetFog.set(atmo.fogColor);
      (scene.background as THREE.Color).lerp(targetSky, dt * 1.5);
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.lerp(targetFog, dt * 1.5);
      hemiLight.intensity += (atmo.ambientIntensity - hemiLight.intensity) * dt * 2;
      sunLight.intensity += (atmo.sunIntensity - sunLight.intensity) * dt * 2;
      starMat.opacity += (atmo.starsOpacity - starMat.opacity) * dt * 1.5;

      const streetIntensity = atmo.lanternsOn ? 1.5 : 0;
      for (const sl of streetLights) sl.intensity = streetIntensity;

      const unlockedSet = new Set(state.unlockedIds);
      let nearestVisitedId: number | null = null;
      let nearestVisitedDist = LANDMARK_TRIGGER_RADIUS + 2.0;

      for (const node of locationNodes) {
        const isVisited = unlockedSet.has(node.location.id);
        node.penjor.visible = !isVisited;
        node.easel.visible = isVisited;
        node.lanternLight.intensity = atmo.lanternsOn || isVisited ? 1.5 : 0.25;

        if (!isVisited) {
          node.penjor.rotation.z = Math.sin(elapsed * 1.6 + node.location.id) * 0.04;
        }
        if (isVisited !== node.signVisited) {
          node.signVisited = isVisited;
          const oldMap = node.signSprite.material.map;
          node.signSprite.material.map = createSignpostTexture(
            `${node.location.roman}. ${node.location.shortTitle}`,
            isVisited
          );
          node.signSprite.material.needsUpdate = true;
          oldMap?.dispose();
        }

        const dist = Math.hypot(
          playerPosRef.current.x - node.location.x,
          playerPosRef.current.z - node.location.z
        );

        const showSign = state.phase === 'EXPLORING' && dist < 34;
        node.signSprite.visible = showSign;
        if (showSign) {
          node.signSprite.material.opacity = Math.max(0, Math.min(1, (34 - dist) / 10));
        }

        if (node.ferryBoat) {
          node.ferryBoat.position.y = -0.42 + Math.sin(elapsed * 1.8) * 0.12;
        }

        if (state.phase === 'EXPLORING' && !state.minimapOpen && !state.activeCmsModal) {
          if (!isVisited && dist < LANDMARK_TRIGGER_RADIUS) {
            playLandmarkChime();
            state.openMemory(node.location.id);
            state.pushToast({
              kind: 'success',
              title: `Zona ${node.location.roman} terbuka: ${node.location.shortTitle}`,
              detail: `${node.location.areaLabel} (${state.unlockedIds.length + 1}/12 zona)`,
            });
          } else if (isVisited && dist < nearestVisitedDist) {
            nearestVisitedDist = dist;
            nearestVisitedId = node.location.id;
          }
        }
      }
      state.setNearbyUnlockedId(nearestVisitedId);

      const showCake =
        state.unlockedIds.length >= 12 ||
        state.phase === 'SUMMIT_UNLOCKING' ||
        state.phase === 'FINALE_CAKE' ||
        state.phase === 'FINALE_FIREWORKS' ||
        state.phase === 'FINALE_LETTER';
      cake.group.visible = showCake;
      if (showCake) {
        cake.flame.visible = !state.isCakeBlown;
        cake.flameLight.intensity = state.isCakeBlown ? 0 : 2.3 + Math.sin(elapsed * 9) * 0.35;
        cake.flame.scale.setScalar(1 + Math.sin(elapsed * 11) * 0.08);
      }

      let rawX = joystickRef.current.x;
      let rawZ = joystickRef.current.y;
      if (keys.has('w') || keys.has('arrowup')) rawZ -= 1;
      if (keys.has('s') || keys.has('arrowdown')) rawZ += 1;
      if (keys.has('a') || keys.has('arrowleft')) rawX -= 1;
      if (keys.has('d') || keys.has('arrowright')) rawX += 1;

      const isScooter = state.transportMode === 'scooter';
      const canMove =
        state.phase === 'EXPLORING' && !state.minimapOpen && !state.activeCmsModal;
      const mag = Math.hypot(rawX, rawZ);
      let speedRatio = 0;
      let turnRate = 0;

      if (canMove && mag > 0.08) {
        const clampedMag = Math.min(1, mag);
        const worldDir = projectMoveVector(rawX / mag, rawZ / mag, cameraYaw);
        const speed = (isScooter ? SCOOTER_SPEED : WALK_SPEED) * clampedMag;
        const nextPos = clampToIsland(
          playerPosRef.current.x + worldDir.x * speed * dt,
          playerPosRef.current.z + worldDir.z * speed * dt
        );
        playerPosRef.current = nextPos;
        const targetHeading = Math.atan2(worldDir.x, worldDir.z);
        let diff = targetHeading - heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        turnRate = diff;
        heading += diff * Math.min(1, dt * 10);
        speedRatio = clampedMag;

        const terrainY = getTerrainHeight(nextPos.x, nextPos.z);
        couple.root.position.set(nextPos.x, terrainY, nextPos.z);
        couple.root.rotation.y = heading;

        if (state.unlockedIds.length >= 12 && !state.isCakeBlown) {
          const distSummit = Math.hypot(nextPos.x - SUMMIT_POS.x, nextPos.z - SUMMIT_POS.z);
          if (distSummit < 5.0) {
            state.setPhase('FINALE_CAKE');
          }
        }
      } else {
        const ty = getTerrainHeight(playerPosRef.current.x, playerPosRef.current.z);
        couple.root.position.y += (ty - couple.root.position.y) * Math.min(1, dt * 10);
      }

      couple.animate(dt, elapsed, speedRatio, isScooter, turnRate);

      if (state.phase === 'SUMMIT_UNLOCKING') {
        summitPanTimer += dt;
        desiredCamPos.set(SUMMIT_POS.x + 10, SUMMIT_HEIGHT + 8, SUMMIT_POS.z + 13);
        desiredLookAt.set(SUMMIT_POS.x, SUMMIT_HEIGHT + 1.2, SUMMIT_POS.z);
        camera.position.lerp(desiredCamPos, dt * 2.5);
        camera.lookAt(desiredLookAt);
        if (summitPanTimer > 2.2) {
          summitPanTimer = 0;
          state.setPhase('FINALE_CAKE');
        }
      } else if (state.phase === 'TITLE') {
        const tAngle = elapsed * 0.08;
        camera.position.set(Math.cos(tAngle) * 115, 48, Math.sin(tAngle) * 95);
        camera.lookAt(14, 3, 6);
      } else if (
        state.phase === 'FINALE_CAKE' ||
        state.phase === 'FINALE_FIREWORKS' ||
        state.phase === 'FINALE_LETTER'
      ) {
        desiredCamPos.set(SUMMIT_POS.x + 6, SUMMIT_HEIGHT + 4.5, SUMMIT_POS.z + 7.8);
        desiredLookAt.set(SUMMIT_POS.x, SUMMIT_HEIGHT + 1.0, SUMMIT_POS.z);
        camera.position.lerp(desiredCamPos, dt * 3.2);
        camera.lookAt(desiredLookAt);
      } else {
        const baseRadius = (isScooter ? 19.5 : 15.0) * state.cameraZoom;
        const horiz = Math.cos(cameraPitch) * baseRadius;
        const vert = Math.sin(cameraPitch) * baseRadius + 1.8;
        desiredCamPos.set(
          couple.root.position.x + Math.sin(cameraYaw) * horiz,
          couple.root.position.y + vert,
          couple.root.position.z + Math.cos(cameraYaw) * horiz
        );
        desiredLookAt.set(
          couple.root.position.x,
          couple.root.position.y + 1.0,
          couple.root.position.z
        );
        camera.position.lerp(desiredCamPos, Math.min(1, dt * 8));
        camera.lookAt(desiredLookAt);
      }

      for (let i = fireworks.length - 1; i >= 0; i--) {
        const fw = fireworks[i];
        fw.life -= dt;
        fw.vel.y -= 5.2 * dt;
        fw.mesh.position.addScaledVector(fw.vel, dt);
        fw.mesh.scale.setScalar(Math.max(0.01, fw.life));
        if (fw.life <= 0) {
          scene.remove(fw.mesh);
          fw.mesh.geometry.dispose();
          fireworks.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      if (blowCandleRef) blowCandleRef.current = null;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      textures.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isLocked, joystickRef, playerPosRef, cameraYawRef, blowCandleRef]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
      aria-label="Pulau Bali 3D Untuk Nona"
    />
  );
}
