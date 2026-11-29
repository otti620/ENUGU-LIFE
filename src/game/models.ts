import * as THREE from 'three';
import { CharacterStyle, VehicleId } from '../types/game';
import {
  createBillboardTexture,
  createBuildingFacadeTexture,
  createEnuguBusLiveryTexture,
} from './textures';

export interface VehicleRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMeshes: THREE.Mesh[];
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
}

function makeWheel(radius: number, width: number, rimColor = 0xd4d4d8): THREE.Group {
  const wheel = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.88,
    metalness: 0.05,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    roughness: 0.22,
    metalness: 0.85,
  });

  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 16), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  wheel.add(tire);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.03, 12),
    rimMat,
  );
  hub.rotation.z = Math.PI / 2;
  wheel.add(hub);

  const lugCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width + 0.06, 8),
    new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.4, metalness: 0.7 }),
  );
  lugCap.rotation.z = Math.PI / 2;
  wheel.add(lugCap);

  return wheel;
}

function addContactShadow(group: THREE.Group, w: number, l: number, shadowTex: THREE.Texture) {
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(w, l),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.025;
  group.add(plane);
}

export function createPlayerVehicle(
  id: VehicleId,
  anisotropy: number,
  shadowTex: THREE.Texture,
): VehicleRig {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const headlightMeshes: THREE.Mesh[] = [];

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.4,
    roughness: 0.15,
    metalness: 0.1,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe4e4e7,
    roughness: 0.16,
    metalness: 0.92,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  if (id === 'sedan') {
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f766e,
      roughness: 0.22,
      metalness: 0.55,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.7,
      metalness: 0.2,
    });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.52, 4.05), paintMat);
    chassis.position.y = 0.62;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    group.add(chassis);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.16, 1.15), paintMat);
    hood.position.set(0, 0.9, -1.35);
    hood.rotation.x = 0.06;
    group.add(hood);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.54, 2.05), glassMat);
    cabin.position.set(0, 1.14, 0.12);
    cabin.castShadow = true;
    group.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.1, 1.72), paintMat);
    roof.position.set(0, 1.44, 0.16);
    roof.castShadow = true;
    group.add(roof);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 0.1), chromeMat);
    grille.position.set(0, 0.64, -2.04);
    group.add(grille);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.16, 0.18), trimMat);
    frontBumper.position.set(0, 0.36, -2.06);
    group.add(frontBumper);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.16, 0.18), trimMat);
    rearBumper.position.set(0, 0.36, 2.06);
    group.add(rearBumper);

    [-0.96, 0.96].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), paintMat);
      mirror.position.set(mx, 1.0, -0.58);
      group.add(mirror);
    });

    [-0.64, 0.64].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), headlightMat);
      hl.position.set(hx, 0.68, -2.04);
      group.add(hl);
      headlightMeshes.push(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), taillightMat);
      tl.position.set(hx, 0.72, 2.04);
      group.add(tl);
    });

    [
      [-0.92, 0.34, -1.26],
      [0.92, 0.34, -1.26],
      [-0.92, 0.34, 1.26],
      [0.92, 0.34, 1.26],
    ].forEach(([wx, wy, wz]) => {
      const w = makeWheel(0.34, 0.22, 0xe2e8f0);
      w.position.set(wx, wy, wz);
      group.add(w);
      wheels.push(w);
    });

    addContactShadow(group, 2.45, 4.6, shadowTex);
  } else if (id === 'danfo') {
    const liveryTex = createEnuguBusLiveryTexture(anisotropy);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      map: liveryTex,
      roughness: 0.32,
      metalness: 0.14,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
    });
    const roofMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      roughness: 0.32,
      metalness: 0.12,
      clearcoat: 0.65,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.72,
      metalness: 0.15,
    });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.34, 4.35), darkTrimMat);
    chassis.position.y = 0.48;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    group.add(chassis);

    const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(2.02, 1.02, 4.38), bodyMat);
    lowerHull.position.y = 1.08;
    lowerHull.castShadow = true;
    lowerHull.receiveShadow = true;
    group.add(lowerHull);

    const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.62, 4.02), glassMat);
    cabinGlass.position.set(0, 1.82, -0.02);
    cabinGlass.castShadow = true;
    group.add(cabinGlass);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 4.18), roofMat);
    roof.position.set(0, 2.2, 0);
    roof.castShadow = true;
    group.add(roof);

    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 2.4), chromeMat);
    rack.position.set(0, 2.36, 0.25);
    rack.castShadow = true;
    group.add(rack);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.2, 0.22), chromeMat);
    frontBumper.position.set(0, 0.42, -2.22);
    group.add(frontBumper);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.2, 0.22), chromeMat);
    rearBumper.position.set(0, 0.42, 2.22);
    group.add(rearBumper);

    [-1.08, 1.08].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.1), darkTrimMat);
      mirror.position.set(mx, 1.56, -1.78);
      group.add(mirror);
    });

    [-0.68, 0.68].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), headlightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(hx, 0.85, -2.2);
      group.add(hl);
      headlightMeshes.push(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.06), taillightMat);
      tl.position.set(hx, 0.88, 2.2);
      group.add(tl);
    });

    const wheelPositions: [number, number, number][] = [
      [-0.98, 0.36, -1.38],
      [0.98, 0.36, -1.38],
      [-0.98, 0.36, 1.38],
      [0.98, 0.36, 1.38],
    ];
    wheelPositions.forEach(([wx, wy, wz]) => {
      const w = makeWheel(0.36, 0.26);
      w.position.set(wx, wy, wz);
      group.add(w);
      wheels.push(w);
    });

    addContactShadow(group, 2.7, 5.2, shadowTex);
  } else if (id === 'keke') {
    const yellowMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      roughness: 0.3,
      metalness: 0.15,
      clearcoat: 0.7,
    });
    const greenTrimMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.45,
      metalness: 0.2,
    });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.75,
      metalness: 0.1,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.6,
      metalness: 0.4,
    });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.16, 2.25), frameMat);
    floor.position.y = 0.32;
    floor.castShadow = true;
    group.add(floor);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.85, 0.72), yellowMat);
    nose.position.set(0, 0.78, -0.78);
    nose.castShadow = true;
    group.add(nose);

    const greenStripe = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.74), greenTrimMat);
    greenStripe.position.set(0, 0.65, -0.78);
    group.add(greenStripe);

    const rearTub = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.65, 1.2), yellowMat);
    rearTub.position.set(0, 0.68, 0.48);
    rearTub.castShadow = true;
    group.add(rearTub);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 0.08), glassMat);
    windshield.position.set(0, 1.42, -0.68);
    windshield.rotation.x = 0.22;
    group.add(windshield);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 2.0), canopyMat);
    roof.position.set(0, 1.76, 0.18);
    roof.castShadow = true;
    group.add(roof);

    [
      [-0.6, 1.32, 0.98],
      [0.6, 1.32, 0.98],
      [-0.44, 1.35, -0.62],
      [0.44, 1.35, -0.62],
    ].forEach(([px, py, pz]) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 8), frameMat);
      pillar.position.set(px, py, pz);
      group.add(pillar);
    });

    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 12), headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(0, 0.86, -1.15);
    group.add(hl);
    headlightMeshes.push(hl);

    [-0.5, 0.5].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.06), taillightMat);
      tl.position.set(tx, 0.72, 1.09);
      group.add(tl);
    });

    const frontWheel = makeWheel(0.28, 0.18);
    frontWheel.position.set(0, 0.28, -0.92);
    group.add(frontWheel);
    wheels.push(frontWheel);

    [-0.68, 0.68].forEach((wx) => {
      const rw = makeWheel(0.28, 0.2);
      rw.position.set(wx, 0.28, 0.72);
      group.add(rw);
      wheels.push(rw);
    });

    addContactShadow(group, 1.9, 2.8, shadowTex);
  } else if (id === 'okada') {
    const redMat = new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      roughness: 0.26,
      metalness: 0.35,
      clearcoat: 0.8,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.65,
      metalness: 0.4,
    });
    const dispatchBoxMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      roughness: 0.4,
      metalness: 0.08,
    });

    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.78), darkMat);
    engine.position.set(0, 0.5, 0);
    engine.castShadow = true;
    group.add(engine);

    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.58), redMat);
    tank.position.set(0, 0.84, -0.25);
    tank.castShadow = true;
    group.add(tank);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.68), darkMat);
    seat.position.set(0, 0.82, 0.22);
    group.add(seat);

    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 8), chromeMat);
    fork.position.set(0, 0.72, -0.68);
    fork.rotation.x = 0.3;
    group.add(fork);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 8), chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.06, -0.54);
    group.add(bar);

    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), headlightMat);
    hl.position.set(0, 0.94, -0.74);
    group.add(hl);
    headlightMeshes.push(hl);

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.46, 0.52), dispatchBoxMat);
    box.position.set(0, 1.08, 0.72);
    box.castShadow = true;
    group.add(box);

    const riderTorso = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.52, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 }),
    );
    riderTorso.position.set(0, 1.18, 0.12);
    riderTorso.rotation.x = 0.22;
    riderTorso.castShadow = true;
    group.add(riderTorso);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 12, 12),
      new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.2, clearcoat: 0.9 }),
    );
    helmet.position.set(0, 1.56, 0.02);
    group.add(helmet);

    const fw = makeWheel(0.32, 0.14);
    fw.position.set(0, 0.32, -0.78);
    group.add(fw);
    wheels.push(fw);

    const rw = makeWheel(0.32, 0.16);
    rw.position.set(0, 0.32, 0.72);
    group.add(rw);
    wheels.push(rw);

    addContactShadow(group, 1.1, 2.3, shadowTex);
  } else {
    const suvBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x18181b,
      roughness: 0.24,
      metalness: 0.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.65,
      metalness: 0.2,
    });

    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.78, 4.48), suvBodyMat);
    lower.position.y = 0.86;
    lower.castShadow = true;
    lower.receiveShadow = true;
    group.add(lower);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.66, 2.75), glassMat);
    cabin.position.set(0, 1.54, 0.28);
    cabin.castShadow = true;
    group.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 2.82), suvBodyMat);
    roof.position.set(0, 1.9, 0.28);
    group.add(roof);

    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.12), headlightMat);
    ledBar.position.set(0, 2.0, -1.04);
    group.add(ledBar);
    headlightMeshes.push(ledBar);

    const bullBar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.16), chromeMat);
    bullBar.position.set(0, 0.68, -2.28);
    group.add(bullBar);

    const spare = makeWheel(0.38, 0.24, 0xfacc15);
    spare.rotation.y = Math.PI / 2;
    spare.position.set(0, 1.05, 2.34);
    group.add(spare);

    [-0.76, 0.76].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 12), headlightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(hx, 0.92, -2.25);
      group.add(hl);
      headlightMeshes.push(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), taillightMat);
      tl.position.set(hx, 0.92, 2.25);
      group.add(tl);
    });

    [-1.12, 1.12].forEach((sx) => {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 2.3), trimMat);
      step.position.set(sx, 0.42, 0.1);
      group.add(step);
    });

    [
      [-1.06, 0.42, -1.42],
      [1.06, 0.42, -1.42],
      [-1.06, 0.42, 1.42],
      [1.06, 0.42, 1.42],
    ].forEach(([wx, wy, wz]) => {
      const w = makeWheel(0.42, 0.3, 0xf59e0b);
      w.position.set(wx, wy, wz);
      group.add(w);
      wheels.push(w);
    });

    addContactShadow(group, 2.8, 5.2, shadowTex);
  }

  return { group, wheels, headlightMeshes, headlightMat, taillightMat };
}

export interface CharacterRig {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
}

export function createPlayerCharacter(
  shadowTex: THREE.Texture,
  style?: CharacterStyle,
): CharacterRig {
  const group = new THREE.Group();

  const skinHex = style?.skinHex ?? 0x5c3a21;
  const outfit = style?.outfitStyle ?? 'emerald_tee';
  const hairStyle = style?.hairStyle ?? 'fade';
  const hatStyle = style?.hatStyle ?? 'yellow_cap';

  const outfitMap: Record<
    string,
    { shirt: number; pants: number; sleeve: number; extraGold?: boolean }
  > = {
    emerald_tee: { shirt: 0x059669, pants: 0x1e293b, sleeve: skinHex },
    ankara_orange: { shirt: 0xea580c, pants: 0x292524, sleeve: 0xc2410c },
    corporate_suit: { shirt: 0x1e293b, pants: 0x0f172a, sleeve: 0x1e293b },
    agbada_gold: { shirt: 0xca8a04, pants: 0xeab308, sleeve: 0xca8a04, extraGold: true },
    hoodie_navy: { shirt: 0x1d4ed8, pants: 0x334155, sleeve: 0x1d4ed8 },
  };
  const palette = outfitMap[outfit] ?? outfitMap.emerald_tee;

  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.62 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: palette.shirt, roughness: 0.72 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: palette.sleeve, roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: palette.pants, roughness: 0.82 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });

  const makeLeg = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.78, 0);
    const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.66, 0.22), pantsMat);
    legMesh.position.y = -0.34;
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.3), shoeMat);
    shoe.position.set(0, -0.71, -0.04);
    pivot.add(shoe);
    return pivot;
  };

  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);
  group.add(leftLeg, rightLeg);

  const torsoW = palette.extraGold ? 0.62 : 0.5;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoW, 0.66, 0.3), shirtMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  group.add(torso);

  if (outfit === 'corporate_suit') {
    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.42, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }),
    );
    tie.position.set(0, 1.16, -0.16);
    group.add(tie);
  } else if (outfit === 'agbada_gold') {
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.55, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.45 }),
    );
    trim.position.set(0, 1.12, 0);
    group.add(trim);
  }

  const bag = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.26, 0.32),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 }),
  );
  bag.position.set(0.27, 0.98, 0.04);
  group.add(bag);

  const makeArm = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.38, 0);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.16), sleeveMat);
    upper.position.y = -0.15;
    upper.castShadow = true;
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), skinMat);
    hand.position.y = -0.4;
    pivot.add(upper, hand);
    return pivot;
  };

  const leftArm = makeArm(palette.extraGold ? -0.39 : -0.34);
  const rightArm = makeArm(palette.extraGold ? 0.39 : 0.34);
  group.add(leftArm, rightArm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), skinMat);
  head.position.y = 1.66;
  head.castShadow = true;
  group.add(head);

  // Hair rendering
  if (hairStyle === 'fade') {
    const fade = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.1, 12), hairMat);
    fade.position.y = 1.78;
    group.add(fade);
  } else if (hairStyle === 'afro') {
    const afro = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), hairMat);
    afro.position.set(0, 1.76, 0.03);
    group.add(afro);
  } else if (hairStyle === 'braids') {
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), hairMat);
    top.position.set(0, 1.74, 0.02);
    group.add(top);
    [-0.14, -0.05, 0.05, 0.14].forEach((bx) => {
      const braid = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.34, 6), hairMat);
      braid.position.set(bx, 1.56, 0.16);
      group.add(braid);
    });
  }

  // Optional Cap / Traditional Igbo Red Cap (Okpu Nze)
  if (hatStyle === 'yellow_cap') {
    const capMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
    const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12), capMat);
    capCrown.position.y = 1.82;
    group.add(capCrown);

    const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.22), capMat);
    capBrim.position.set(0, 1.78, -0.18);
    group.add(capBrim);
  } else if (hatStyle === 'traditional_red') {
    const redCapMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.18, 14), redCapMat);
    crown.position.y = 1.83;
    const feather = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.22, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }),
    );
    feather.position.set(0.18, 1.94, 0.02);
    feather.rotation.z = -0.35;
    group.add(crown, feather);
  }

  addContactShadow(group, 0.85, 0.85, shadowTex);

  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

export function createPedestrianMesh(
  shirtHex: number,
  isHawker: boolean,
  shadowTex: THREE.Texture,
): CharacterRig {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.66 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

  const makeLeg = (x: number) => {
    const p = new THREE.Group();
    p.position.set(x, 0.72, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.68, 0.18), pantsMat);
    leg.position.y = -0.34;
    leg.castShadow = true;
    p.add(leg);
    return p;
  };
  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);
  group.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.6, 0.24), shirtMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  group.add(torso);

  const makeArm = (x: number) => {
    const p = new THREE.Group();
    p.position.set(x, 1.3, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.48, 0.14), skinMat);
    arm.position.y = -0.22;
    p.add(arm);
    return p;
  };
  const leftArm = makeArm(-0.29);
  const rightArm = makeArm(0.29);
  group.add(leftArm, rightArm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), skinMat);
  head.position.y = 1.54;
  head.castShadow = true;
  group.add(head);

  if (isHawker) {
    // Street hawker carrying snack/Okpa tray on head
    const tray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.26, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 }),
    );
    tray.position.y = 1.75;
    group.add(tray);

    const goods = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.18, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 }),
    );
    goods.position.y = 1.86;
    group.add(goods);
  }

  addContactShadow(group, 0.72, 0.72, shadowTex);
  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

export function createTrafficVehicle(
  kind: 'shuttle' | 'keke' | 'sedan' | 'suv',
  anisotropy: number,
  shadowTex: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.2 });

  if (kind === 'shuttle') {
    const livery = createEnuguBusLiveryTexture(anisotropy, 'ABAKPA • OGUI • OKPARA');
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 1.05, 4.3),
      new THREE.MeshStandardMaterial({ map: livery, roughness: 0.4 }),
    );
    body.position.y = 1.02;
    body.castShadow = true;
    group.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.62, 3.95), glassMat);
    cabin.position.y = 1.8;
    group.add(cabin);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, 0.2, 4.1),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 }),
    );
    roof.position.y = 2.18;
    group.add(roof);

    [-0.95, 0.95].forEach((wx) => {
      [-1.35, 1.35].forEach((wz) => {
        const w = makeWheel(0.35, 0.24);
        w.position.set(wx, 0.35, wz);
        group.add(w);
      });
    });
    addContactShadow(group, 2.6, 5.0, shadowTex);
  } else if (kind === 'keke') {
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.82, 0.72), yellowMat);
    nose.position.set(0, 0.76, -0.75);
    nose.castShadow = true;
    group.add(nose);

    const rear = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.62, 1.15), yellowMat);
    rear.position.set(0, 0.66, 0.45);
    group.add(rear);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.14, 1.92), canopyMat);
    roof.position.set(0, 1.72, 0.16);
    group.add(roof);

    const fw = makeWheel(0.26, 0.16);
    fw.position.set(0, 0.26, -0.88);
    group.add(fw);
    [-0.65, 0.65].forEach((wx) => {
      const rw = makeWheel(0.26, 0.18);
      rw.position.set(wx, 0.26, 0.68);
      group.add(rw);
    });
    addContactShadow(group, 1.8, 2.7, shadowTex);
  } else {
    const palette =
      kind === 'suv'
        ? [0x0f172a, 0x334155, 0x7c2d12]
        : [0xe2e8f0, 0x0ea5e9, 0xef4444, 0x10b981, 0xf59e0b];
    const paint = palette[Math.floor(Math.random() * palette.length)];
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: paint,
      roughness: 0.28,
      metalness: 0.35,
      clearcoat: 0.7,
    });

    const height = kind === 'suv' ? 0.8 : 0.62;
    const len = kind === 'suv' ? 4.4 : 4.0;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.88, height, len), paintMat);
    body.position.y = 0.72;
    body.castShadow = true;
    group.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.56, len * 0.54), glassMat);
    cabin.position.set(0, 0.72 + height * 0.5 + 0.24, 0.15);
    group.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.1, len * 0.5), paintMat);
    roof.position.set(0, 0.72 + height * 0.5 + 0.54, 0.15);
    group.add(roof);

    [-0.9, 0.9].forEach((wx) => {
      [-1.25, 1.25].forEach((wz) => {
        const w = makeWheel(0.34, 0.22);
        w.position.set(wx, 0.34, wz);
        group.add(w);
      });
    });
    addContactShadow(group, 2.4, 4.6, shadowTex);
  }

  return group;
}

export function createBuildingGroup(
  anisotropy: number,
  width: number,
  height: number,
  depth: number,
  wallHex: string,
  accentHex: string,
  billboardText?: [string, string],
): THREE.Group {
  const group = new THREE.Group();
  const facadeTex = createBuildingFacadeTexture(anisotropy, wallHex, accentHex);

  const wallMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    roughness: 0.78,
    metalness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.5,
    metalness: 0.2,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.85,
    metalness: 0.15,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.28, depth + 1.4), trimMat);
  awning.position.y = 3.6;
  awning.castShadow = true;
  group.add(awning);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.55, depth + 0.4), roofMat);
  parapet.position.y = height + 0.25;
  group.add(parapet);

  const tankStand = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.2, 1.8),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.5 }),
  );
  tankStand.position.set(width * 0.2, height + 1.0, 0);
  group.add(tankStand);

  const waterTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 1.6, 12),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }),
  );
  waterTank.position.set(width * 0.2, height + 2.3, 0);
  group.add(waterTank);

  if (billboardText) {
    const bbTex = createBillboardTexture(
      anisotropy,
      billboardText[0],
      billboardText[1],
      '#0f172a',
      '#facc15',
    );
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.9, 2.8, 0.25),
      new THREE.MeshStandardMaterial({
        map: bbTex,
        roughness: 0.4,
        emissive: 0x1e293b,
        emissiveIntensity: 0.3,
      }),
    );
    board.position.set(-width * 0.08, height + 2.2, 0);
    group.add(board);
  }

  return group;
}

export function createBusStopShelter(anisotropy: number, label: string): THREE.Group {
  const group = new THREE.Group();
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.38, metalness: 0.25 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.16, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }),
  );
  pad.position.y = 0.08;
  pad.receiveShadow = true;
  group.add(pad);

  [-2.8, 0, 2.8].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.8, 8), steelMat);
    post.position.set(px, 1.5, -0.9);
    post.castShadow = true;
    group.add(post);
  });

  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.22, 2.9), greenMat);
  roof.position.set(0, 2.95, 0);
  roof.castShadow = true;
  group.add(roof);

  const signTex = createBillboardTexture(anisotropy, label.toUpperCase(), '042 COAL CITY BAY', '#0f172a', '#fde047');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.85, 0.18),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 3.5, 0.8);
  group.add(sign);

  const bench = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 0.65), benchMat);
  bench.position.set(0, 0.4, -0.45);
  group.add(bench);

  return group;
}

export function createMarketStall(anisotropy: number, title: string, awningColor: number): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
  const awningMat = new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.65 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.78 });

  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.95, 1.5), woodMat);
  counter.position.y = 0.48;
  counter.castShadow = true;
  group.add(counter);

  [-1.7, 1.7].forEach((px) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 8), woodMat);
    pole.position.set(px, 1.35, -0.6);
    group.add(pole);
  });

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 2.4), awningMat);
  canopy.position.set(0, 2.65, 0.1);
  canopy.rotation.x = 0.12;
  canopy.castShadow = true;
  group.add(canopy);

  // Food pots on counter
  [-0.9, 0.1, 1.0].forEach((fx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.34, 10), potMat);
    pot.position.set(fx, 1.12, 0.1);
    group.add(pot);
  });

  const signTex = createBillboardTexture(anisotropy, title, 'EAT & RECHARGE ENERGY', '#7c2d12', '#fef08a');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.65, 0.12),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }),
  );
  sign.position.set(0, 2.1, -0.65);
  group.add(sign);

  return group;
}

export function createOkparaMonument(): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.88,
  });

  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.8, 0.6, 16), stoneMat);
  base1.position.y = 0.3;
  base1.receiveShadow = true;
  group.add(base1);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 1.0, 12), greenMat);
  base2.position.y = 1.1;
  base2.castShadow = true;
  group.add(base2);

  const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.1, 8.5, 4), stoneMat);
  obelisk.position.y = 5.8;
  obelisk.rotation.y = Math.PI / 4;
  obelisk.castShadow = true;
  group.add(obelisk);

  const torch = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), goldMat);
  torch.position.y = 10.6;
  group.add(torch);

  return group;
}

export function createFrscCheckpoint(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.7 });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });

  [-11.8, 11.8].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), steelMat);
    post.position.set(0, 2.6, pz);
    post.castShadow = true;
    group.add(post);
  });

  const signTex = createBillboardTexture(
    anisotropy,
    'FRSC SPEED CHECK',
    'MAX 65 KM/H • SAFE DRIVE BONUS',
    '#7f1d1d',
    '#fef08a',
  );
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 1.5, 12.0),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  banner.position.set(0, 4.6, 0);
  group.add(banner);

  // Orange safety cones on shoulders
  [-11.2, -0.3, 0.3, 11.2].forEach((cz) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 10), coneMat);
    cone.position.set(0, 0.36, cz);
    cone.castShadow = true;
    group.add(cone);
  });

  return group;
}

export function createOverheadGantry(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.75 });

  [-13.8, 13.8].forEach((pz) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.2, 0.9), steelMat);
    col.position.set(0, 4.1, pz);
    col.castShadow = true;
    group.add(col);
  });

  const beam = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 28.8), steelMat);
  beam.position.set(0, 7.6, 0);
  beam.castShadow = true;
  group.add(beam);

  const signTex = createBillboardTexture(
    anisotropy,
    '042 ENUGU STATE LIVE',
    'OGBETE  •  OKPARA SQ  •  NEW HAVEN',
    '#065f46',
    '#ffffff',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 2.4, 12.5),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 7.6, 0);
  group.add(sign);

  return group;
}

export function createPassengerMesh(shirtHex: number): THREE.Group {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.65 });
  const shirt = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.75 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.75, 0.22), pants);
  legs.position.y = 0.38;
  legs.castShadow = true;
  group.add(legs);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), shirt);
  torso.position.y = 1.06;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), skin);
  head.position.y = 1.56;
  head.castShadow = true;
  group.add(head);

  const wavingArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), skin);
  wavingArm.position.set(0.32, 1.48, 0);
  wavingArm.rotation.z = -0.5;
  group.add(wavingArm);
  group.userData.wavingArm = wavingArm;

  return group;
}

export function createCollectibleMesh(kind: 'naira' | 'fuel' | 'okpa'): THREE.Group {
  const group = new THREE.Group();
  if (kind === 'naira') {
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.85,
    });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 18), coinMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.85;
    group.add(ring);

    const inner = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.45, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4, metalness: 0.3 }),
    );
    inner.position.y = 0.85;
    group.add(inner);
  } else if (kind === 'fuel') {
    const redCan = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x991b1b,
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });
    const can = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.82, 0.44), redCan);
    can.position.y = 0.72;
    group.add(can);
    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.28, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }),
    );
    spout.position.set(0.18, 1.22, 0);
    group.add(spout);
  } else {
    // Hot Enugu Okpa wrap (steamed Bambara nut pudding in leaf wrap)
    const leafWrap = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.86, 10),
      new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        emissive: 0x14532d,
        emissiveIntensity: 0.3,
        roughness: 0.55,
      }),
    );
    leafWrap.position.y = 0.82;
    leafWrap.rotation.x = Math.PI;
    group.add(leafWrap);

    const okpaCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 }),
    );
    okpaCore.position.y = 1.08;
    group.add(okpaCore);
  }
  return group;
}

export function createBankBuilding(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });
  const bankGreenMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.35, metalness: 0.25 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, clearcoat: 1.0 });

  // Main vault block
  const hall = new THREE.Mesh(new THREE.BoxGeometry(16, 10.5, 11), stoneMat);
  hall.position.y = 5.25;
  hall.castShadow = true;
  hall.receiveShadow = true;
  group.add(hall);

  // Portico fascia
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(17.2, 2.2, 12.2), bankGreenMat);
  fascia.position.y = 10.8;
  group.add(fascia);

  // 4 Classical front columns
  [-5.5, -2.0, 2.0, 5.5].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 8.6, 12), stoneMat);
    col.position.set(cx, 4.3, -6.1);
    col.castShadow = true;
    group.add(col);
  });

  // Glass entrance & ATM kiosk
  const entry = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 0.4), glassMat);
  entry.position.set(0, 2.2, -5.5);
  group.add(entry);

  const atm = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 2.2, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 }),
  );
  atm.position.set(6.5, 1.1, -5.8);
  group.add(atm);

  const signTex = createBillboardTexture(anisotropy, 'COAL CITY BANK', 'SAVINGS • LOANS • 042 ATM', '#064e3b', '#facc15');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 2.0, 0.25),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35, emissive: 0x064e3b, emissiveIntensity: 0.25 }),
  );
  sign.position.set(0, 10.8, -6.25);
  group.add(sign);

  return group;
}

export function createGovernmentHouse(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.8 });

  // Main Lion Building Secretariat wings
  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(22, 11, 11), whiteMat);
  mainWing.position.y = 5.5;
  mainWing.castShadow = true;
  mainWing.receiveShadow = true;
  group.add(mainWing);

  // Roof dome crown
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(23, 0.9, 12), greenMat);
  roofCap.position.y = 11.45;
  group.add(roofCap);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
  dome.position.y = 11.9;
  group.add(dome);

  // Front columns
  [-6.5, -2.5, 2.5, 6.5].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 9.5, 10), whiteMat);
    col.position.set(cx, 4.75, 6.2);
    col.castShadow = true;
    group.add(col);
  });

  // Nigerian Green-White-Green Flagpoles
  [-9.5, 9.5].forEach((fx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 8), goldMat);
    pole.position.set(fx, 4.0, 7.6);
    group.add(pole);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 0.08), greenMat);
    flag.position.set(fx + 1.0, 7.3, 7.6);
    group.add(flag);
  });

  // Twin Golden Lion Statues guarding Lion Building portico
  [-4.4, 4.4].forEach((lx) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 2.2), whiteMat);
    plinth.position.set(lx, 0.5, 7.8);
    plinth.castShadow = true;
    group.add(plinth);

    const lionBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 1.6), goldMat);
    lionBody.position.set(lx, 1.45, 7.8);
    lionBody.castShadow = true;
    group.add(lionBody);

    const lionMane = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 10), goldMat);
    lionMane.position.set(lx, 1.95, 8.4);
    group.add(lionMane);
  });

  const signTex = createBillboardTexture(anisotropy, 'LION BUILDING', 'GOVERNMENT HOUSE • INDEPENDENCE LAYOUT', '#065f46', '#ffffff');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 2.1, 0.25),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 9.2, 6.45);
  group.add(sign);

  return group;
}

export function createOpenBarLounge(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });
  const neonMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.2,
    roughness: 0.25,
  });

  // Timber patio deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(15, 0.3, 10), woodMat);
  deck.position.y = 0.15;
  deck.receiveShadow = true;
  group.add(deck);

  // Bar counter hut
  const barHut = new THREE.Mesh(
    new THREE.BoxGeometry(12, 3.6, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }),
  );
  barHut.position.set(0, 1.95, 2.5);
  barHut.castShadow = true;
  group.add(barHut);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.15, 1.1), woodMat);
  counter.position.set(0, 0.72, -0.1);
  group.add(counter);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 0.35, 6.0),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 }),
  );
  roof.position.set(0, 4.0, 2.0);
  roof.castShadow = true;
  group.add(roof);

  // Outdoor umbrella tables WITH chairs, table legs & drinks/plates
  const umbrellaColors = [0xef4444, 0xfacc15, 0x10b981];
  const chairSeatMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 });
  const steelLegMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });

  [-4.4, 0, 4.4].forEach((tx, idx) => {
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.09, 14), woodMat);
    tableTop.position.set(tx, 1.05, -2.6);
    tableTop.castShadow = true;
    group.add(tableTop);

    const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, 0.75, 10), steelLegMat);
    tableBase.position.set(tx, 0.66, -2.6);
    group.add(tableBase);

    // Plates & drinks on patio table
    [-0.3, 0.3].forEach((px) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.04, 10), plateMat);
      plate.position.set(tx + px, 1.12, -2.6);
      group.add(plate);
    });

    // 4 Chairs around every patio table
    for (let c = 0; c < 4; c++) {
      const angle = (c / 4) * Math.PI * 2 + Math.PI / 4;
      const cx = tx + Math.cos(angle) * 1.18;
      const cz = -2.6 + Math.sin(angle) * 1.18;
      const chair = new THREE.Group();
      chair.position.set(cx, 0.3, cz);
      chair.rotation.y = Math.atan2(-Math.cos(angle), -Math.sin(angle));

      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), chairSeatMat);
      seat.position.y = 0.45;
      chair.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.08), chairSeatMat);
      back.position.set(0, 0.68, 0.2);
      chair.add(back);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 0.44, 8), steelLegMat);
      post.position.y = 0.22;
      chair.add(post);

      group.add(chair);
    }

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), steelLegMat);
    pole.position.set(tx, 2.05, -2.6);
    group.add(pole);
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.75, 0.75, 10),
      new THREE.MeshStandardMaterial({ color: umbrellaColors[idx], roughness: 0.55 }),
    );
    canopy.position.set(tx, 3.1, -2.6);
    canopy.castShadow = true;
    group.add(canopy);
  });

  // Glowing bar strip & sign
  const barStrip = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.16, 0.16), neonMat);
  barStrip.position.set(0, 1.35, -0.65);
  group.add(barStrip);

  const signTex = createBillboardTexture(anisotropy, '042 OPEN BAR & SUYA', 'OKPA • PALMWINE • NIGHT LOUNGE', '#18181b', '#fb923c');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 2.0, 0.25),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35, emissive: 0x431407, emissiveIntensity: 0.3 }),
  );
  sign.position.set(0, 5.2, 0.1);
  group.add(sign);

  return group;
}

export function createRestaurantBuilding(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.55 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
  const foodMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    clearcoat: 1.0,
  });

  // Patio concrete slab
  const patio = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.24, 13),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 }),
  );
  patio.position.set(0, 0.12, -1);
  patio.receiveShadow = true;
  group.add(patio);

  // Main restaurant building
  const body = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 7.5), wallMat);
  body.position.set(0, 3.2, 1.8);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.65, 9.2), terracottaMat);
  roof.position.set(0, 6.6, 1.4);
  roof.castShadow = true;
  group.add(roof);

  // Large glass storefront facing North (-Z toward road)
  const windows = new THREE.Mesh(new THREE.BoxGeometry(12.5, 3.6, 0.25), glassMat);
  windows.position.set(0, 2.3, -1.98);
  group.add(windows);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.25, 3.2), terracottaMat);
  awning.position.set(0, 4.3, -3.3);
  awning.rotation.x = 0.14;
  awning.castShadow = true;
  group.add(awning);

  // Outdoor Patio Dining Tables + Chairs + Plated Food + Seated Diners
  [-5.0, 0, 5.0].forEach((tx, idx) => {
    const tblTop = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 1.25), woodMat);
    tblTop.position.set(tx, 1.0, -4.6);
    tblTop.castShadow = true;
    group.add(tblTop);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.28, 0.78, 10), steelMat);
    leg.position.set(tx, 0.6, -4.6);
    group.add(leg);

    // Food plates on table
    [-0.4, 0.4].forEach((px) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.04, 12), plateMat);
      plate.position.set(tx + px, 1.07, -4.6);
      group.add(plate);
      const jollof = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), foodMat);
      jollof.scale.set(1.2, 0.55, 1.2);
      jollof.position.set(tx + px, 1.11, -4.6);
      group.add(jollof);
    });

    // 4 Chairs around every dining table
    const offsets: [number, number, number][] = [
      [-0.45, -5.55, 0],
      [0.45, -5.55, 0],
      [-0.45, -3.65, Math.PI],
      [0.45, -3.65, Math.PI],
    ];
    offsets.forEach(([ox, oz, ry], cIdx) => {
      const chair = new THREE.Group();
      chair.position.set(tx + ox, 0.24, oz);
      chair.rotation.y = ry;

      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), chairMat);
      seat.position.y = 0.45;
      chair.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.08), chairMat);
      back.position.set(0, 0.68, -0.2);
      chair.add(back);
      [-0.18, 0.18].forEach((lx) => {
        [-0.18, 0.18].forEach((lz) => {
          const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.44, 6), steelMat);
          cLeg.position.set(lx, 0.22, lz);
          chair.add(cLeg);
        });
      });
      group.add(chair);

      // Seated 3D outdoor diner on select chairs
      if ((idx + cIdx) % 2 === 0) {
        const shirtHex = [0xf59e0b, 0x0ea5e9, 0xe11d48, 0x8b5cf6][(idx + cIdx) % 4];
        const diner = new THREE.Group();
        diner.position.set(tx + ox, 0.72, oz);
        diner.rotation.y = ry;
        const torso = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 0.5, 0.22),
          new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.75 }),
        );
        torso.position.y = 0.25;
        diner.add(torso);
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.65 }),
        );
        head.position.y = 0.65;
        diner.add(head);
        group.add(diner);
      }
    });
  });

  const signTex = createBillboardTexture(
    anisotropy,
    'MAMA ENUGU RESTAURANT',
    'JOLLOF • OFE NSALA • OKPA • SIT & DINE',
    '#7c2d12',
    '#fde047',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 2.0, 0.25),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 7.9, -1.9);
  group.add(sign);

  return group;
}

export function createHotelBuilding(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const facadeTex = createBuildingFacadeTexture(anisotropy, '#f1f5f9', '#0f766e');
  const towerMat = new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.45, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.8 });

  // Main Hotel Presidential Tower
  const tower = new THREE.Mesh(new THREE.BoxGeometry(16, 22, 10), towerMat);
  tower.position.set(0, 11, -3);
  tower.castShadow = true;
  tower.receiveShadow = true;
  group.add(tower);

  // Porte-cochere grand canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(10, 0.5, 5.5), goldMat);
  canopy.position.set(0, 4.2, 3.6);
  canopy.castShadow = true;
  group.add(canopy);

  // Turquoise swimming pool beside entrance
  const poolRim = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 0.24, 5.6),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 }),
  );
  poolRim.position.set(-10.5, 0.12, 2.5);
  group.add(poolRim);

  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 4.6),
    new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.08, clearcoat: 1.0 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(-10.5, 0.26, 2.5);
  group.add(water);

  const signTex = createBillboardTexture(anisotropy, 'HOTEL PRESIDENTIAL', 'LUXURY SUITES • GRA ENUGU', '#0f172a', '#fde047');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(12, 2.2, 0.25),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3, emissive: 0x1e293b, emissiveIntensity: 0.3 }),
  );
  sign.position.set(0, 23.2, 2.1);
  group.add(sign);

  return group;
}

export function createPlayerHouse(stage: number, anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, clearcoat: 1.0 });

  // Compound perimeter concrete slab
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.18, 13),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 }),
  );
  pad.position.y = 0.09;
  pad.receiveShadow = true;
  group.add(pad);

  if (stage === 0) {
    // Undeveloped GRA plot with corner pillars & "Ready to Build" board
    const signTex = createBillboardTexture(anisotropy, 'MY GRA LAND PLOT', 'PRESS E TO BUILD HOUSE', '#14532d', '#facc15');
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 2.0, 0.2),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }),
    );
    board.position.set(0, 2.0, 3.5);
    group.add(board);

    [-7.5, 7.5].forEach((px) => {
      [-6, 6].forEach((pz) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, 0.5), wallMat);
        pillar.position.set(px, 0.7, pz);
        group.add(pillar);
      });
    });
    return group;
  }

  if (stage === 1) {
    // 2-Bedroom Bungalow
    const body = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 7.5), wallMat);
    body.position.set(0, 2.2, 0);
    body.castShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(7.6, 2.4, 4), roofMat);
    roof.position.set(0, 5.4, 0);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    group.add(roof);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 0.2), greenMat);
    door.position.set(0, 1.4, 3.8);
    group.add(door);
    return group;
  }

  if (stage === 2) {
    // Modern 2-Story Duplex
    const floor1 = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.2, 8.2), wallMat);
    floor1.position.set(0, 2.2, 0);
    floor1.castShadow = true;
    group.add(floor1);

    const floor2 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.8, 7.2), wallMat);
    floor2.position.set(0, 6.2, -0.4);
    floor2.castShadow = true;
    group.add(floor2);

    const balcony = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.9, 1.6), glassMat);
    balcony.position.set(0, 4.7, 4.0);
    group.add(balcony);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.55, 8.4), greenMat);
    roof.position.set(0, 8.35, -0.4);
    group.add(roof);
    return group;
  }

  // Stage 3: GRA Executive Villa with solar panels & pool
  const base = new THREE.Mesh(new THREE.BoxGeometry(13, 4.5, 8.5), wallMat);
  base.position.set(0, 2.35, -1);
  base.castShadow = true;
  group.add(base);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.2, 7.6), wallMat);
  upper.position.set(-0.5, 6.7, -1);
  upper.castShadow = true;
  group.add(upper);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.5, 8.4), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
  roof.position.set(-0.5, 9.0, -1);
  group.add(roof);

  // Solar panel array
  const solar = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.12, 3.4),
    new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.12, metalness: 0.75, clearcoat: 1.0 }),
  );
  solar.position.set(0, 9.45, -1);
  solar.rotation.x = 0.22;
  group.add(solar);

  // Courtyard swimming pool
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 3.2),
    new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.08, clearcoat: 1.0 }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(4.2, 0.22, 4.2);
  group.add(pool);

  return group;
}

export function createSightseeingOverlook(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.35 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.5, 6.0), woodMat);
  deck.position.y = 0.25;
  deck.receiveShadow = true;
  group.add(deck);

  // Heritage Coal-Miner Cart Sculpture
  const cart = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 1.5), coalMat);
  cart.position.set(-2.2, 1.15, 0);
  cart.castShadow = true;
  group.add(cart);

  const signTex = createBillboardTexture(anisotropy, 'UDI HILLS OVERLOOK', 'COAL CITY HERITAGE & VIEWPOINT', '#1e293b', '#fde047');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.7, 0.22),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }),
  );
  sign.position.set(1.6, 2.2, -1.8);
  group.add(sign);

  return group;
}

export function createFuelStation(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4, metalness: 0.2 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.25 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.65 });

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 }),
  );
  pad.position.y = 0.1;
  pad.receiveShadow = true;
  group.add(pad);

  // Canopy pillars
  [-4.8, 4.8].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.6, 0.65), steelMat);
    col.position.set(px, 2.4, 0);
    col.castShadow = true;
    group.add(col);
  });

  // Roof canopy
  const roof = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.65, 6.8), greenMat);
  roof.position.y = 4.9;
  roof.castShadow = true;
  group.add(roof);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.28, 7.0), yellowMat);
  trim.position.y = 4.55;
  group.add(trim);

  // Fuel pumps
  [-2.2, 2.2].forEach((fx) => {
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.65), whiteMat);
    pump.position.set(fx, 1.05, 0);
    pump.castShadow = true;
    group.add(pump);

    const top = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.35, 0.68), greenMat);
    top.position.set(fx, 2.1, 0);
    group.add(top);
  });

  const signTex = createBillboardTexture(anisotropy, 'NNPC 042 STATION', 'DRIVE THROUGH TO REFUEL', '#065f46', '#fde047');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 1.25, 0.25),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 5.75, 0);
  group.add(sign);

  return group;
}

export function createMechanicBay(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45, metalness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 }),
  );
  pad.position.y = 0.1;
  pad.receiveShadow = true;
  group.add(pad);

  const shed = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 4.8), wallMat);
  shed.position.set(0, 2.2, -1.3);
  shed.castShadow = true;
  group.add(shed);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.45, 7.6), orangeMat);
  roof.position.set(0, 4.45, 0);
  roof.castShadow = true;
  group.add(roof);

  // Stacked spare tires
  for (let i = 0; i < 3; i++) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12), darkMat);
    tire.position.set(-4.3, 0.35 + i * 0.31, 2.2);
    group.add(tire);
  }

  const signTex = createBillboardTexture(anisotropy, 'COAL CAMP MECHANIC', 'DRIVE THROUGH TO REPAIR HULL', '#9a3412', '#fef08a');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 1.35, 0.22),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.38 }),
  );
  sign.position.set(0, 5.2, 2.5);
  group.add(sign);

  return group;
}

export function createRoundaboutMonument(): THREE.Group {
  const group = new THREE.Group();
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.8,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.9, 0.5, 24), curbMat);
  base.position.y = 0.25;
  base.receiveShadow = true;
  group.add(base);

  const grass = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.56, 24), grassMat);
  grass.position.y = 0.28;
  group.add(grass);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 5.2, 8), goldMat);
  spire.position.y = 3.0;
  spire.castShadow = true;
  group.add(spire);

  return group;
}

export function createPoloParkMall(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 });

  // Modern Mall Building
  const mall = new THREE.Mesh(new THREE.BoxGeometry(20, 8.5, 12), wallMat);
  mall.position.set(-2, 4.25, 2);
  mall.castShadow = true;
  mall.receiveShadow = true;
  group.add(mall);

  const glassFront = new THREE.Mesh(new THREE.BoxGeometry(12, 6.5, 0.3), glassMat);
  glassFront.position.set(-2, 3.6, -4.1);
  group.add(glassFront);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(18, 0.65, 3.8), redMat);
  canopy.position.set(-2, 4.8, -5.2);
  canopy.castShadow = true;
  group.add(canopy);

  const signTex = createBillboardTexture(
    anisotropy,
    'POLO PARK MALL ENUGU',
    'SHOPRITE • GENESIS CINEMA • ABAKALIKI RD',
    '#991b1b',
    '#fde047',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(15, 2.2, 0.25),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(-2, 9.6, -3.5);
  group.add(sign);

  // Giant Animated Polo Park Ferris Wheel beside Mall
  const legA = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 14.5, 8), steelMat);
  legA.position.set(11.5, 6.8, -1.8);
  legA.rotation.x = 0.22;
  group.add(legA);

  const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 14.5, 8), steelMat);
  legB.position.set(11.5, 6.8, 1.8);
  legB.rotation.x = -0.22;
  group.add(legB);

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(11.5, 13.5, 0);

  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(6.8, 0.24, 8, 28),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    }),
  );
  wheelGroup.add(outerRim);

  const gondolaColors = [0xef4444, 0x38bdf8, 0x10b981, 0xf59e0b, 0xa855f7, 0xec4899];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 13.4, 6), steelMat);
    spoke.rotation.z = angle;
    wheelGroup.add(spoke);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.25, 1.1),
      new THREE.MeshStandardMaterial({
        color: gondolaColors[i % gondolaColors.length],
        roughness: 0.4,
      }),
    );
    cabin.position.set(Math.cos(angle) * 6.8, Math.sin(angle) * 6.8, 0);
    wheelGroup.add(cabin);
  }

  group.add(wheelGroup);
  group.userData.ferrisWheel = wheelGroup;

  return group;
}

export function createStadium(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 });
  const rangersGreen = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef9c3,
    emissiveIntensity: 1.5,
  });

  const bowl = new THREE.Mesh(new THREE.BoxGeometry(22, 9.5, 12), concreteMat);
  bowl.position.y = 4.75;
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  group.add(bowl);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(23.2, 0.9, 13), rangersGreen);
  roof.position.y = 9.9;
  group.add(roof);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(22.4, 1.1, 0.3), redMat);
  stripe.position.set(0, 6.2, -6.05);
  group.add(stripe);

  [-9.5, 9.5].forEach((tx) => {
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.42, 16, 8),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }),
    );
    tower.position.set(tx, 8, -4.5);
    group.add(tower);

    const flood = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 0.4), lightMat);
    flood.position.set(tx, 16.2, -4.5);
    group.add(flood);
  });

  const signTex = createBillboardTexture(
    anisotropy,
    'NNAMDI AZIKIWE STADIUM',
    'OGUI ROAD • HOME OF RANGERS FC',
    '#14532d',
    '#ffffff',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(15.5, 2.2, 0.25),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 8.2, -6.2);
  group.add(sign);

  return group;
}

export function createOtigbaMonument(): THREE.Group {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.35, metalness: 0.75 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.7, 16), baseMat);
  plinth.position.y = 0.35;
  plinth.receiveShadow = true;
  group.add(plinth);

  const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 0.3, 16), greenMat);
  ring.position.y = 0.85;
  group.add(ring);

  // Three Drummers (Otigba) Cultural Statues
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const dx = Math.cos(a) * 1.15;
    const dz = Math.sin(a) * 1.15;

    const drummer = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.9, 8), bronzeMat);
    drummer.position.set(dx, 1.95, dz);
    drummer.castShadow = true;
    group.add(drummer);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), bronzeMat);
    head.position.set(dx, 3.1, dz);
    group.add(head);

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.18, 0.75, 10), bronzeMat);
    drum.position.set(dx * 1.35, 1.75, dz * 1.35);
    group.add(drum);
  }

  return group;
}

export function createOgbeteMarketHall(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const stallWood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
  const canopyColors = [0xf59e0b, 0x16a34a, 0xea580c, 0x0284c7];

  const slab = new THREE.Mesh(new THREE.BoxGeometry(22, 0.25, 14), concreteMat);
  slab.position.y = 0.125;
  slab.receiveShadow = true;
  group.add(slab);

  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(16, 5.2, 8), concreteMat);
  mainHall.position.set(0, 2.7, 2);
  mainHall.castShadow = true;
  group.add(mainHall);

  const pitchedRoof = new THREE.Mesh(new THREE.ConeGeometry(11.8, 2.6, 4), roofMat);
  pitchedRoof.position.set(0, 6.5, 2);
  pitchedRoof.rotation.y = Math.PI / 4;
  pitchedRoof.castShadow = true;
  group.add(pitchedRoof);

  [-6.8, -2.3, 2.3, 6.8].forEach((sx, i) => {
    const table = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 1.8), stallWood);
    table.position.set(sx, 0.55, -4.2);
    table.castShadow = true;
    group.add(table);

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.18, 2.6),
      new THREE.MeshStandardMaterial({ color: canopyColors[i % canopyColors.length], roughness: 0.65 }),
    );
    canopy.position.set(sx, 2.6, -4.2);
    canopy.rotation.x = 0.15;
    group.add(canopy);
  });

  const signTex = createBillboardTexture(
    anisotropy,
    'OGBETE MAIN MARKET',
    'COAL CAMP • WHOLESALE STALLS • TRADERS',
    '#7c2d12',
    '#fde047',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 2.0, 0.25),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 5.8, -2.2);
  group.add(sign);

  return group;
}

export function createUnecCampusGate(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.3 });

  const hall = new THREE.Mesh(new THREE.BoxGeometry(18, 7.5, 8.5), stoneMat);
  hall.position.set(0, 3.75, 2.5);
  hall.castShadow = true;
  group.add(hall);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(19, 0.7, 9.4), greenMat);
  roof.position.set(0, 7.8, 2.5);
  group.add(roof);

  // Iconic UNEC Entrance Arch Pillars
  [-4.6, 4.6].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.6, 1.5), stoneMat);
    pillar.position.set(px, 2.8, -4.5);
    pillar.castShadow = true;
    group.add(pillar);
  });

  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.3, 1.6), greenMat);
  archBeam.position.set(0, 5.8, -4.5);
  group.add(archBeam);

  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), goldMat);
  crest.position.set(0, 7.0, -4.5);
  group.add(crest);

  const signTex = createBillboardTexture(
    anisotropy,
    'UNEC ENUGU CAMPUS',
    'LECTURE HALLS • LIBRARY • HOSTELS',
    '#14532d',
    '#fde047',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 1.4, 0.2),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 5.8, -5.35);
  group.add(sign);

  return group;
}

export function createNgwoWaterfallPark(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92 });
  const pineTrunk = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  const pineLeaf = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.82 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.12,
  });

  // Limestone Cave Cliff
  const cliff = new THREE.Mesh(new THREE.DodecahedronGeometry(6.8, 1), rockMat);
  cliff.scale.set(2.1, 1.4, 1.0);
  cliff.position.set(0, 5.4, -3.5);
  cliff.castShadow = true;
  group.add(cliff);

  // Cascading Waterfall Sheet (animated in scene)
  const cascade = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.2, 0.35), waterMat);
  cascade.position.set(0, 3.8, -0.2);
  group.add(cascade);

  const pool = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.8, 0.25, 22),
    new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.08, clearcoat: 1.0 }),
  );
  pool.position.set(0, 0.14, 2.2);
  group.add(pool);

  // Ngwo Pine Trees flanking the waterfall
  [-9.5, -7.2, 7.2, 9.5].forEach((px, i) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 4.5, 8), pineTrunk);
    trunk.position.set(px, 2.25, (i % 2) * 2.5 - 1);
    group.add(trunk);

    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.8, 8), pineLeaf);
    cone1.position.set(px, 5.4, (i % 2) * 2.5 - 1);
    group.add(cone1);

    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.0, 8), pineLeaf);
    cone2.position.set(px, 7.3, (i % 2) * 2.5 - 1);
    group.add(cone2);
  });

  const signTex = createBillboardTexture(
    anisotropy,
    'NGWO PINE WATERFALL',
    'NATURE RESORT • CAVE CASCADE • CHILL',
    '#064e3b',
    '#bae6fd',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 1.6, 0.22),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 2.4, 6.2);
  group.add(sign);

  group.userData.waterfall = cascade;
  return group;
}

export function createGymClinicBuilding(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const gymAccent = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 });
  const medCrossMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.45,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.08, clearcoat: 1.0 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(16, 6.8, 9), wallMat);
  body.position.set(0, 3.4, 0);
  body.castShadow = true;
  group.add(body);

  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.7, 9.6), gymAccent);
  roofTrim.position.set(0, 7.1, 0);
  group.add(roofTrim);

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.8, 0.25), glassMat);
  frontGlass.position.set(-2.2, 2.2, 4.55);
  group.add(frontGlass);

  // Red Medical Cross emblem on Clinic wing
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.8, 0.2), medCrossMat);
  crossV.position.set(5.4, 3.8, 4.58);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 0.2), medCrossMat);
  crossH.position.set(5.4, 3.8, 4.58);
  group.add(crossV, crossH);

  const signTex = createBillboardTexture(
    anisotropy,
    '042 FITLIFE GYM & CLINIC',
    'NEW HAVEN • WORKOUT • HEALTH CHECK',
    '#0f172a',
    '#34d399',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 1.9, 0.22),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 5.8, 4.6);
  group.add(sign);

  return group;
}

export function createPolicePatrolMesh(
  anisotropy: number,
  shadowTex: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group();
  const darkBlue = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.24,
    metalness: 0.5,
    clearcoat: 0.9,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15 });
  const beaconRed = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.8,
  });
  const beaconBlue = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.2,
  });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.72, 4.35), darkBlue);
  lower.position.y = 0.78;
  lower.castShadow = true;
  group.add(lower);

  const doorStripe = new THREE.Mesh(new THREE.BoxGeometry(2.09, 0.42, 1.75), whiteMat);
  doorStripe.position.set(0, 0.82, 0.05);
  group.add(doorStripe);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.56, 2.35), glassMat);
  cabin.position.set(0, 1.4, 0.12);
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 2.35), whiteMat);
  roof.position.set(0, 1.72, 0.12);
  group.add(roof);

  const lightRed = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.28), beaconRed);
  lightRed.position.set(-0.36, 1.86, 0.05);
  const lightBlue = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.28), beaconBlue);
  lightBlue.position.set(0.36, 1.86, 0.05);
  group.add(lightRed, lightBlue);

  [-0.98, 0.98].forEach((wx) => {
    [-1.32, 1.32].forEach((wz) => {
      const w = makeWheel(0.38, 0.26, 0xe2e8f0);
      w.position.set(wx, 0.38, wz);
      group.add(w);
    });
  });

  addContactShadow(group, 2.6, 4.9, shadowTex);
  void anisotropy;
  group.userData.beaconRed = beaconRed;
  group.userData.beaconBlue = beaconBlue;
  return group;
}

export function createOwambePartyPavilion(anisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, metalness: 0.7, roughness: 0.25 });
  const tentPole = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 });

  // Canopy Roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(9.2, 4.5, 6), roofMat);
  roof.position.set(0, 5.2, 0);
  roof.castShadow = true;
  group.add(roof);

  // Tent Poles
  [-6.2, 6.2].forEach((px) => {
    [-6.2, 6.2].forEach((pz) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 5.5, 8), tentPole);
      pole.position.set(px, 2.75, pz);
      group.add(pole);
    });
  });

  const signTex = createBillboardTexture(
    anisotropy,
    'COAL CITY OWAMBE PAVILION',
    'INDEPENDENCE LAYOUT • DJ • JOLLOF • SPRAY',
    '#7c2d12',
    '#fef08a',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 2.1, 0.24),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 3.8, 6.1);
  group.add(sign);

  return group;
}

export function createRoadsideBillboard(anisotropy: number, billboardText: string): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });

  // Two vertical support poles
  [-3.8, 3.8].forEach((px) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 8.5, 10), steelMat);
    pole.position.set(px, 4.25, 0);
    pole.castShadow = true;
    group.add(pole);
  });

  // Billboard Frame & Dynamic Canvas Texture
  const boardTex = createBillboardTexture(
    anisotropy,
    '042 BILLBOARD FLEX',
    billboardText || 'YOUR AD HERE • CALL COAL CITY ADS',
    '#020617',
    '#38bdf8',
  );
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 3.8, 0.35),
    new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.2, metalness: 0.1 }),
  );
  board.position.set(0, 7.2, 0);
  board.castShadow = true;
  group.add(board);

  return group;
}




