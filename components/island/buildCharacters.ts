import * as THREE from 'three';

interface PersonParts {
  root: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  headGroup: THREE.Group;
}

export interface DetailedCoupleRig {
  root: THREE.Group;
  walkGroup: THREE.Group;
  scooterGroup: THREE.Group;
  animate: (
    dt: number,
    elapsed: number,
    speedRatio: number,
    isScooter: boolean,
    turnRate: number
  ) => void;
}

function buildExpressivePerson(opts: {
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  shoeColor: string;
  isGirl: boolean;
  hasGlasses?: boolean;
}): PersonParts {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: '#F6CFAF', roughness: 0.62 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirtColor, roughness: 0.72 });
  const teeMat = new THREE.MeshStandardMaterial({ color: '#FAF4EA', roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pantsColor, roughness: 0.82 });
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: opts.shoeColor, roughness: 0.8 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#1F1B18' });
  const blushMat = new THREE.MeshBasicMaterial({ color: '#E88B7A', transparent: true, opacity: 0.45 });

  // Torso + layered jacket/dress
  const torso = new THREE.Mesh(
    opts.isGirl
      ? new THREE.CylinderGeometry(0.14, 0.24, 0.5, 12)
      : new THREE.CylinderGeometry(0.17, 0.16, 0.46, 12),
    shirtMat
  );
  torso.position.y = 0.54;
  torso.castShadow = true;
  root.add(torso);

  if (!opts.isGirl) {
    const innerTee = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.04), teeMat);
    innerTee.position.set(0, 0.54, 0.155);
    root.add(innerTee);
  } else {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 14), teeMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.76;
    root.add(collar);
  }

  // Articulated Legs
  const makeLeg = (sideX: number) => {
    const hip = new THREE.Group();
    hip.position.set(sideX, 0.3, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.25, 8), pantsMat);
    leg.position.y = -0.12;
    leg.castShadow = true;
    hip.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.16), shoeMat);
    shoe.position.set(0, -0.26, 0.03);
    hip.add(shoe);
    root.add(hip);
    return hip;
  };
  const legL = makeLeg(-0.08);
  const legR = makeLeg(0.08);

  // Articulated Arms
  const makeArm = (sideX: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideX, 0.72, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.042, 0.24, 8), shirtMat);
    sleeve.position.y = -0.12;
    shoulder.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), skinMat);
    hand.position.y = -0.25;
    shoulder.add(hand);
    root.add(shoulder);
    return shoulder;
  };
  const armL = makeArm(-0.2);
  const armR = makeArm(0.2);

  // Expressive Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.96, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.225, 16, 14), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Eyes + highlights
  for (const ex of [-0.075, 0.075]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeMat);
    eye.position.set(ex, 0.02, 0.205);
    headGroup.add(eye);

    const sparkle = new THREE.Mesh(
      new THREE.SphereGeometry(0.009, 6, 6),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
    );
    sparkle.position.set(ex + 0.008, 0.03, 0.224);
    headGroup.add(sparkle);

    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), blushMat);
    cheek.position.set(ex * 1.45, -0.035, 0.206);
    headGroup.add(cheek);
  }

  // Warm smile curve
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.04, 0.009, 6, 10, Math.PI),
    new THREE.MeshBasicMaterial({ color: '#7D3B2E' })
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.045, 0.21);
  headGroup.add(smile);

  // Glasses for Alex
  if (opts.hasGlasses) {
    const frameMat = new THREE.MeshStandardMaterial({ color: '#242220', metalness: 0.4, roughness: 0.35 });
    for (const gx of [-0.078, 0.078]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 6, 14), frameMat);
      ring.position.set(gx, 0.02, 0.22);
      headGroup.add(ring);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.01), frameMat);
    bridge.position.set(0, 0.02, 0.22);
    headGroup.add(bridge);
  }

  // Hair cap + bangs + long hair for Nona
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.242, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.6),
    hairMat
  );
  hairCap.position.y = 0.02;
  headGroup.add(hairCap);

  if (opts.isGirl) {
    const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.42, 12), hairMat);
    backHair.position.set(0, -0.14, -0.08);
    headGroup.add(backHair);

    const clip = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.028, 0.03),
      new THREE.MeshStandardMaterial({ color: '#F2C567', roughness: 0.35 })
    );
    clip.position.set(0.14, 0.12, 0.16);
    clip.rotation.z = -0.35;
    headGroup.add(clip);
  } else {
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), hairMat);
    tuft.scale.set(1.4, 0.65, 1.0);
    tuft.position.set(-0.04, 0.18, 0.14);
    headGroup.add(tuft);
  }

  root.add(headGroup);
  return { root, legL, legR, armL, armR, headGroup };
}

export function buildDetailedCoupleRig(): DetailedCoupleRig {
  const root = new THREE.Group();

  // Soft grounded contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.82, 20),
    new THREE.MeshBasicMaterial({ color: '#1C1A18', transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  // 1. Walking couple (hand-in-hand)
  const walkGroup = new THREE.Group();
  const alexWalk = buildExpressivePerson({
    shirtColor: '#365F85',
    pantsColor: '#2B3038',
    hairColor: '#241E1A',
    shoeColor: '#EFECE6',
    isGirl: false,
    hasGlasses: true,
  });
  alexWalk.root.position.x = -0.28;

  const nonaWalk = buildExpressivePerson({
    shirtColor: '#C96F4B',
    pantsColor: '#4A3B34',
    hairColor: '#1E1512',
    shoeColor: '#E8D5B8',
    isGirl: true,
  });
  nonaWalk.root.position.x = 0.28;

  // Inner hands gently angled together
  alexWalk.armR.rotation.z = 0.28;
  nonaWalk.armL.rotation.z = -0.28;
  walkGroup.add(alexWalk.root, nonaWalk.root);
  root.add(walkGroup);

  // 2. Detailed Vintage Vespa Tandem Scooter
  const scooterGroup = new THREE.Group();
  const bodyTilt = new THREE.Group();
  scooterGroup.add(bodyTilt);

  const creamMat = new THREE.MeshStandardMaterial({ color: '#F5E9D6', roughness: 0.35, metalness: 0.12 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: '#C96F4B', roughness: 0.42, metalness: 0.08 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#DCE0E3', roughness: 0.22, metalness: 0.78 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: '#5A3724', roughness: 0.78 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#23211F', roughness: 0.9 });

  // Curved lower footboard + rear Vespa fender cowl
  const footboard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 1.1), creamMat);
  footboard.position.set(0, 0.28, 0.02);
  footboard.castShadow = true;
  bodyTilt.add(footboard);

  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.4, 0.78), creamMat);
  rearBody.position.set(0, 0.46, -0.34);
  rearBody.castShadow = true;
  bodyTilt.add(rearBody);

  // Front leg shield + terracotta accent stripe
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.68, 0.16), terracottaMat);
  shield.position.set(0, 0.62, 0.52);
  shield.rotation.x = -0.14;
  shield.castShadow = true;
  bodyTilt.add(shield);

  const mudguard = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 12, 1, false, 0, Math.PI), terracottaMat);
  mudguard.rotation.z = Math.PI / 2;
  mudguard.position.set(0, 0.24, 0.62);
  bodyTilt.add(mudguard);

  // Chrome handlebar, mirrors, round headlight & red taillight
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.68, 8), chromeMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.98, 0.48);
  bodyTilt.add(handlebar);

  for (const mx of [-0.26, 0.26]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), chromeMat);
    stem.position.set(mx, 1.06, 0.48);
    bodyTilt.add(stem);
    const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 10), chromeMat);
    mirror.rotation.x = Math.PI / 2;
    mirror.position.set(mx, 1.14, 0.48);
    bodyTilt.add(mirror);
  }

  const headlightBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 14), chromeMat);
  headlightBezel.rotation.x = Math.PI / 2;
  headlightBezel.position.set(0, 0.96, 0.56);
  bodyTilt.add(headlightBezel);

  const headlightGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.09, 14),
    new THREE.MeshBasicMaterial({ color: '#FFF6CF' })
  );
  headlightGlow.position.set(0, 0.96, 0.615);
  bodyTilt.add(headlightGlow);

  const taillight = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.09, 0.06),
    new THREE.MeshStandardMaterial({ color: '#D94136', emissive: '#D94136', emissiveIntensity: 0.7 })
  );
  taillight.position.set(0, 0.56, -0.75);
  bodyTilt.add(taillight);

  // Leather tandem seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.92), leatherMat);
  seat.position.set(0, 0.68, -0.2);
  bodyTilt.add(seat);

  // Spoked wheels
  const makeWheel = (zPos: number) => {
    const wg = new THREE.Group();
    wg.position.set(0, 0.22, zPos);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 16), tireMat);
    tire.rotation.y = Math.PI / 2;
    wg.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), chromeMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    bodyTilt.add(wg);
    return wg;
  };
  const wheelFront = makeWheel(0.6);
  const wheelBack = makeWheel(-0.56);

  // Riders: Alex driving in front, Nona boncengan behind
  const alexRide = buildExpressivePerson({
    shirtColor: '#365F85',
    pantsColor: '#2B3038',
    hairColor: '#241E1A',
    shoeColor: '#EFECE6',
    isGirl: false,
    hasGlasses: true,
  });
  alexRide.root.position.set(0, 0.42, 0.06);
  alexRide.armL.rotation.x = -0.9;
  alexRide.armR.rotation.x = -0.9;

  const nonaRide = buildExpressivePerson({
    shirtColor: '#C96F4B',
    pantsColor: '#4A3B34',
    hairColor: '#1E1512',
    shoeColor: '#E8D5B8',
    isGirl: true,
  });
  nonaRide.root.position.set(0, 0.46, -0.36);
  nonaRide.armL.rotation.x = -0.65;
  nonaRide.armR.rotation.x = -0.65;

  bodyTilt.add(alexRide.root, nonaRide.root);
  root.add(scooterGroup);

  return {
    root,
    walkGroup,
    scooterGroup,
    animate: (dt, elapsed, speedRatio, isScooter, turnRate) => {
      walkGroup.visible = !isScooter;
      scooterGroup.visible = isScooter;

      if (isScooter) {
        wheelFront.rotation.x += dt * 16 * speedRatio;
        wheelBack.rotation.x += dt * 16 * speedRatio;
        const targetBank = Math.max(-0.24, Math.min(0.24, -turnRate * 0.16));
        bodyTilt.rotation.z += (targetBank - bodyTilt.rotation.z) * Math.min(1, dt * 8);
        bodyTilt.position.y = speedRatio > 0.05 ? Math.sin(elapsed * 22) * 0.018 : Math.sin(elapsed * 4) * 0.008;
      } else {
        const swing = speedRatio > 0.05 ? Math.sin(elapsed * 10.5) * 0.52 * speedRatio : 0;
        alexWalk.legL.rotation.x = swing;
        alexWalk.legR.rotation.x = -swing;
        alexWalk.armL.rotation.x = -swing * 0.7;

        nonaWalk.legL.rotation.x = -swing;
        nonaWalk.legR.rotation.x = swing;
        nonaWalk.armR.rotation.x = swing * 0.7;

        const idleBreath = Math.sin(elapsed * 2.6) * 0.025;
        alexWalk.headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.08;
        nonaWalk.headGroup.rotation.y = -Math.sin(elapsed * 1.1) * 0.08;
        walkGroup.position.y = speedRatio > 0.05 ? Math.abs(Math.sin(elapsed * 10.5)) * 0.09 : idleBreath;
      }
    },
  };
}
