import * as THREE from 'three';
import { LOCATIONS, type IslandLocation } from '@/data/locations';
import { getTerrainHeight } from '@/lib/islandTerrain';
import { createSignpostTexture, type IslandTextureSet } from './proceduralTextures';

export interface LocationNode {
  location: IslandLocation;
  root: THREE.Group;
  penjor: THREE.Group;
  lanternBulb: THREE.Mesh;
  lanternLight: THREE.PointLight;
  easel: THREE.Group;
  signSprite: THREE.Sprite;
  signVisited: boolean;
  ferryBoat?: THREE.Group;
}

function mat(
  color: string,
  roughness = 0.82,
  extra?: THREE.MeshStandardMaterialParameters
) {
  return new THREE.MeshStandardMaterial({ color, roughness, flatShading: true, ...extra });
}

function buildLocationProp(
  loc: IslandLocation,
  textures: IslandTextureSet
): { prop: THREE.Group; ferryBoat?: THREE.Group } {
  const g = new THREE.Group();
  let ferryBoat: THREE.Group | undefined;

  const roofMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: textures.roofTile,
    roughness: 0.78,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: textures.baliBrick,
    roughness: 0.85,
  });

  switch (loc.slug) {
    case '01-kos-sanur': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 2.4), mat('#D8CEBE'));
      base.position.y = 0.08;
      g.add(base);

      const body = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.3, 1.95), mat('#F4E9D8', 0.76));
      body.position.y = 1.22;
      body.castShadow = true;
      g.add(body);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 0.95, 4), roofMat);
      roof.position.y = 2.82;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      g.add(roof);

      const balcony = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.65), mat('#8A5A3A'));
      balcony.position.set(0, 1.25, 1.15);
      g.add(balcony);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.34, 0.05), mat('#6E472D'));
      rail.position.set(0, 1.46, 1.44);
      g.add(rail);

      const door = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.0, 0.08), mat('#5C3822'));
      door.position.set(-0.48, 0.64, 0.98);
      g.add(door);

      for (const wx of [0.46, -0.46]) {
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.52, 0.08),
          mat('#FFE4A8', 0.35, { emissive: '#FFBE6B', emissiveIntensity: 0.45 })
        );
        win.position.set(wx, 1.82, 0.98);
        g.add(win);
      }

      const gift = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.42), mat('#3C6EA8', 0.5));
      gift.position.set(0.76, 0.34, 1.12);
      g.add(gift);
      break;
    }

    case '02-rumah-tegal-sari': {
      const yard = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.14, 3.4), mat('#D7CBB8'));
      yard.position.set(0, 0.07, 0.25);
      g.add(yard);

      const house = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.75, 2.05), mat('#F5EAD8', 0.78));
      house.position.set(0, 0.95, -0.38);
      house.castShadow = true;
      g.add(house);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.05, 4), roofMat);
      roof.position.set(0, 2.3, -0.38);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      g.add(roof);

      for (const sx of [-0.78, 0.78]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.65, 0.45), brickMat);
        pillar.position.set(sx, 0.9, 1.32);
        pillar.castShadow = true;
        g.add(pillar);
      }
      const gateRoof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.58, 4), roofMat);
      gateRoof.position.set(0, 1.98, 1.32);
      gateRoof.rotation.y = Math.PI / 4;
      g.add(gateRoof);

      const porchLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.46, 0.08),
        mat('#FFE4A8', 0.3, { emissive: '#FFBE6B', emissiveIntensity: 0.55 })
      );
      porchLight.position.set(0.65, 1.15, 0.66);
      g.add(porchLight);

      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.26, 8), mat('#A85237'));
      pot.position.set(1.32, 0.25, 1.0);
      g.add(pot);
      const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), mat('#E46E78'));
      bloom.position.set(1.32, 0.52, 1.0);
      g.add(bloom);
      break;
    }

    case '03-katedral-toko-rohani': {
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 4.2), mat('#DFD4C0'));
      plaza.position.set(0.4, 0.08, 0.2);
      g.add(plaza);

      const nave = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.35, 2.5), brickMat);
      nave.position.set(-0.35, 1.25, -0.2);
      nave.castShadow = true;
      g.add(nave);

      const sandstoneTrim = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.34, 2.65), mat('#EAE0CD'));
      sandstoneTrim.position.set(-0.35, 2.45, -0.2);
      g.add(sandstoneTrim);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.45, 1.25, 4), roofMat);
      roof.position.set(-0.35, 3.22, -0.2);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      g.add(roof);

      const tower = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.85, 1.0), brickMat);
      tower.position.set(-0.35, 1.98, 1.22);
      tower.castShadow = true;
      g.add(tower);

      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.05, 4), mat('#EAE0CD'));
      spire.position.set(-0.35, 4.4, 1.22);
      spire.rotation.y = Math.PI / 4;
      g.add(spire);

      const crossV = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.78, 0.11),
        mat('#F2C567', 0.28, { emissive: '#F2C567', emissiveIntensity: 0.5 })
      );
      crossV.position.set(-0.35, 5.2, 1.22);
      g.add(crossV);
      const crossH = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.11, 0.11),
        mat('#F2C567', 0.28, { emissive: '#F2C567', emissiveIntensity: 0.5 })
      );
      crossH.position.set(-0.35, 5.36, 1.22);
      g.add(crossH);

      // Adjacent Toko Rohani pavilion
      const shop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 1.4), mat('#F5EBDC'));
      shop.position.set(1.9, 0.72, 0.38);
      shop.castShadow = true;
      g.add(shop);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.18, 1.62), mat('#C96F4B'));
      awning.position.set(1.9, 1.45, 0.38);
      g.add(awning);
      const shopWin = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.58, 0.08),
        mat('#FFE7B3', 0.3, { emissive: '#FFC26E', emissiveIntensity: 0.45 })
      );
      shopWin.position.set(1.9, 0.82, 1.1);
      g.add(shopWin);
      break;
    }

    case '04-kampus-undiknas': {
      const main = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.05, 1.85), mat('#F2EFE8'));
      main.position.y = 1.02;
      main.castShadow = true;
      g.add(main);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.38, 2.0), mat('#2B4E6E'));
      trim.position.y = 2.18;
      g.add(trim);

      for (const px of [-1.05, -0.35, 0.35, 1.05]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.75, 8), mat('#DBD3C4'));
        col.position.set(px, 0.88, 1.02);
        g.add(col);
      }
      const steps = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.72), mat('#CFC5B6'));
      steps.position.set(0, 0.11, 1.24);
      g.add(steps);
      break;
    }

    case '05-renon-kpu': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.48, 2.6), mat('#6E675F'));
      base.position.y = 0.24;
      g.add(base);

      const mid = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.45, 1.55), mat('#7C7268'));
      mid.position.y = 1.18;
      mid.castShadow = true;
      g.add(mid);

      const spire1 = new THREE.Mesh(new THREE.ConeGeometry(1.02, 1.3, 4), mat('#5E564E'));
      spire1.position.y = 2.52;
      spire1.rotation.y = Math.PI / 4;
      g.add(spire1);

      const spire2 = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.18, 4), mat('#4C453E'));
      spire2.position.y = 3.45;
      spire2.rotation.y = Math.PI / 4;
      g.add(spire2);

      const plaza = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.32, 1.3), mat('#EFE0C9'));
      plaza.position.set(2.15, 0.66, 0.42);
      plaza.castShadow = true;
      g.add(plaza);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.28, 0.1), mat('#C96F4B'));
      sign.position.set(2.15, 1.45, 1.06);
      g.add(sign);
      break;
    }

    case '06-panjer-itekes': {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.85, 1.7), mat('#F5F2ED'));
      wing.position.set(0, 0.92, -0.2);
      wing.castShadow = true;
      g.add(wing);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, 1.85), mat('#3B7E78'));
      cap.position.set(0, 1.96, -0.2);
      g.add(cap);

      const gift = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.46), mat('#4A7FB5'));
      gift.position.set(-0.72, 0.19, 1.02);
      g.add(gift);
      const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), mat('#5F9368'));
      plant.position.set(0.78, 0.44, 0.98);
      g.add(plant);
      break;
    }

    case '07-pantai-sanur-icon': {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 2.05), mat('#B98A5C'));
      deck.position.y = 0.12;
      g.add(deck);
      for (const [px, pz] of [[-0.92, -0.76], [0.92, -0.76], [-0.92, 0.76], [0.92, 0.76]]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 1.45, 8), mat('#7C5435'));
        post.position.set(px, 0.88, pz);
        g.add(post);
      }
      const thatch = new THREE.Mesh(new THREE.ConeGeometry(2.0, 0.98, 4), mat('#C9A06F'));
      thatch.position.y = 2.05;
      thatch.rotation.y = Math.PI / 4;
      thatch.castShadow = true;
      g.add(thatch);

      const w1 = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 6, 14), mat('#2B2A29'));
      w1.position.set(1.62, 0.28, 0.7);
      g.add(w1);
      const w2 = w1.clone();
      w2.position.set(2.3, 0.28, 0.7);
      g.add(w2);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.06), mat('#D96B52'));
      bar.position.set(1.96, 0.5, 0.7);
      g.add(bar);
      break;
    }

    case '08-kuliner-studio': {
      const stall = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.45, 1.6), mat('#F4E6D0'));
      stall.position.y = 0.72;
      stall.castShadow = true;
      g.add(stall);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.2, 2.0), roofMat);
      canopy.position.set(0, 1.56, 0.14);
      canopy.rotation.x = 0.14;
      g.add(canopy);

      const flowerColors = ['#E86D7A', '#F2C14E', '#C47AC0', '#F28B50'];
      flowerColors.forEach((col, i) => {
        const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), mat(col));
        b.position.set(-0.8 + i * 0.54, 0.36, 1.12);
        g.add(b);
      });
      break;
    }

    case '09-pantai-bali-selatan': {
      const cliff1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.65, 1), mat('#E9E2D4'));
      cliff1.scale.set(1.3, 1.75, 0.98);
      cliff1.position.set(-1.0, 1.25, -0.4);
      cliff1.castShadow = true;
      g.add(cliff1);

      const cliff2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.28, 1), mat('#DDD4C3'));
      cliff2.scale.set(1.15, 1.42, 0.92);
      cliff2.position.set(1.15, 0.95, -0.1);
      cliff2.castShadow = true;
      g.add(cliff2);

      const darkRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), mat('#46423E'));
      darkRock.scale.set(1.45, 0.56, 1.15);
      darkRock.position.set(0.15, 0.26, 1.22);
      g.add(darkRock);
      break;
    }

    case '10-bedugul': {
      for (const sx of [-1.1, 1.1]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.48, 0.68), mat('#787168'));
        tower.position.set(sx, 1.24, 0.9);
        tower.castShadow = true;
        g.add(tower);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.74, 4), mat('#615A52'));
        cap.position.set(sx, 2.85, 0.9);
        cap.rotation.y = Math.PI / 4;
        g.add(cap);
      }

      const chapel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.42, 1.48), mat('#F4EDE2'));
      chapel.position.set(0, 0.71, -1.08);
      chapel.castShadow = true;
      g.add(chapel);
      const cRoof = new THREE.Mesh(new THREE.ConeGeometry(1.62, 1.0, 4), roofMat);
      cRoof.position.set(0, 1.9, -1.08);
      cRoof.rotation.y = Math.PI / 4;
      g.add(cRoof);

      const colors = ['#E66376', '#F4BE4F', '#8E6BC2', '#E88547'];
      colors.forEach((col, i) => {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), mat(col));
        bush.position.set(-1.4 + i * 0.94, 0.24, 1.82);
        g.add(bush);
      });
      break;
    }

    case '11-gunung-batur': {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), mat('#5C564E'));
      rock.scale.set(1.35, 0.78, 1.02);
      rock.position.set(-1.9, 0.36, -1.25);
      g.add(rock);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.5, 8), mat('#6E492D'));
      post.position.set(-1.9, 0.75, 1.2);
      g.add(post);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.44, 0.09), mat('#F4E8D4'));
      board.position.set(-1.9, 1.4, 1.2);
      g.add(board);

      const lake = new THREE.Mesh(
        new THREE.CircleGeometry(2.3, 20),
        new THREE.MeshStandardMaterial({ color: '#4CA7B8', roughness: 0.18, metalness: 0.16 })
      );
      lake.rotation.x = -Math.PI / 2;
      lake.position.set(-3.5, -1.35, -3.2);
      g.add(lake);
      break;
    }

    case '12-dermaga-jogja': {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.26, 1.6), mat('#8E6240'));
      pier.position.set(-1.25, 0.16, 0);
      pier.castShadow = true;
      g.add(pier);

      for (const px of [-2.95, -1.45, 0.1]) {
        for (const pz of [-0.66, 0.66]) {
          const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.25, 8), mat('#5E3E26'));
          piling.position.set(px, -0.35, pz);
          g.add(piling);
        }
      }

      ferryBoat = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.58, 1.28), mat('#2B5D82', 0.55));
      hull.position.y = 0.29;
      ferryBoat.add(hull);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.7, 1.02), mat('#F8F5EF', 0.45));
      cabin.position.y = 0.88;
      ferryBoat.add(cabin);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.18, 1.06), mat('#D96B43', 0.45));
      stripe.position.y = 0.74;
      ferryBoat.add(stripe);
      ferryBoat.position.set(-4.5, -0.42, 0);
      g.add(ferryBoat);
      break;
    }
  }

  return { prop: g, ferryBoat };
}

export function buildAllLocations(
  parent: THREE.Group,
  textureLoader: THREE.TextureLoader,
  textures: IslandTextureSet
): LocationNode[] {
  const nodes: LocationNode[] = [];

  for (const loc of LOCATIONS) {
    const y = getTerrainHeight(loc.x, loc.z);
    const root = new THREE.Group();
    root.position.set(loc.x, y, loc.z);
    root.rotation.y = Math.atan2(-loc.x, -loc.z) * 0.35;

    const { prop, ferryBoat } = buildLocationProp(loc, textures);
    root.add(prop);

    // Authentic Balinese Penjor (curved bamboo celebration pole) marking unvisited zones
    const penjor = new THREE.Group();
    penjor.position.set(-2.4, 0, -1.3);
    const bambooMat = mat('#A5894E', 0.8);
    const janurMat = mat('#E8D38A', 0.72);
    for (let s = 0; s < 5; s++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045 - s * 0.005, 0.055 - s * 0.005, 1.05, 6),
        bambooMat
      );
      seg.position.set(s * 0.14, 0.52 + s * 0.96, 0);
      seg.rotation.z = -0.14 * s;
      penjor.add(seg);
    }
    const ornament = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 5), janurMat);
    ornament.rotation.z = Math.PI;
    ornament.position.set(0.95, 4.55, 0);
    penjor.add(ornament);
    root.add(penjor);

    const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.75, 6), mat('#4C3828'));
    lanternPost.position.set(2.25, 0.88, 1.5);
    root.add(lanternPost);

    const lanternBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshStandardMaterial({
        color: '#FFE5A3',
        emissive: '#FFBA5A',
        emissiveIntensity: 0.9,
        roughness: 0.3,
      })
    );
    lanternBulb.position.set(2.25, 1.8, 1.5);
    root.add(lanternBulb);

    const lanternLight = new THREE.PointLight('#FFBE6B', 0, 8.5, 2);
    lanternLight.position.set(2.25, 1.95, 1.5);
    root.add(lanternLight);

    // 3D Wooden Photo Easel displaying the location's real cover photo once visited
    const easel = new THREE.Group();
    easel.position.set(-2.25, 0, 1.55);
    easel.rotation.y = 0.32;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.2, 0.09), mat('#6E492D'));
    frame.position.y = 1.12;
    easel.add(frame);

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.18, 6), mat('#5A3B23'));
    legL.position.set(-0.54, 0.56, 0);
    easel.add(legL);
    const legR = legL.clone();
    legR.position.x = 0.54;
    easel.add(legR);

    const photoTex = textureLoader.load(loc.coverThumb);
    photoTex.colorSpace = THREE.SRGBColorSpace;
    const canvasPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 1.02),
      new THREE.MeshBasicMaterial({ map: photoTex })
    );
    canvasPlane.position.set(0, 1.12, 0.055);
    easel.add(canvasPlane);
    easel.visible = false;
    root.add(easel);

    // Floating 3D Location Signpost Sprite (auto-fades by distance in IslandCanvas)
    const signTex = createSignpostTexture(`${loc.roman}. ${loc.shortTitle}`, false);
    const signSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: signTex, transparent: true, depthTest: false })
    );
    signSprite.scale.set(4.2, 0.82, 1);
    signSprite.position.set(0, loc.slug === '03-katedral-toko-rohani' ? 6.2 : 4.1, 0);
    root.add(signSprite);

    parent.add(root);
    nodes.push({
      location: loc,
      root,
      penjor,
      lanternBulb,
      lanternLight,
      easel,
      signSprite,
      signVisited: false,
      ferryBoat,
    });
  }

  return nodes;
}
