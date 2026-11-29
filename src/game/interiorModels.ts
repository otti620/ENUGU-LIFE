import * as THREE from 'three';
import { FurnitureId, InteriorId } from '../types/game';
import { createBillboardTexture } from './textures';

export interface InteriorZone {
  x: number;
  z: number;
  radius: number;
  action:
    | 'exit'
    | 'serve'
    | 'rest'
    | 'eat'
    | 'sit_eat'
    | 'shower'
    | 'watch_tv'
    | 'power_switch'
    | 'wardrobe'
    | 'menu'
    | 'workout'
    | 'clinic'
    | 'stadium_kick'
    | 'market_trade'
    | 'unec_study'
    | 'ngwo_relax'
    | 'spouse_bond'
    | 'owambe_dance'
    | 'owambe_buffet';
  label: string;
}

export interface SeatedSpot {
  x: number;
  z: number;
  rotY: number;
}

export interface InteriorBoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface InteriorBuildResult {
  group: THREE.Group;
  zones: InteriorZone[];
  colliders: InteriorBoxCollider[];
  playerSpawn: THREE.Vector3;
  counterPos: THREE.Vector3;
  doorPos: THREE.Vector3;
  seatedSpots: SeatedSpot[];
  playerSitSpot?: SeatedSpot;
  fanBlade?: THREE.Object3D;
  roomLight?: THREE.PointLight;
  tvScreenMat?: THREE.MeshStandardMaterial;
  acLedMat?: THREE.MeshStandardMaterial;
  animatedActor?: THREE.Object3D;
  waterfallMesh?: THREE.Object3D;
}

export interface InteriorBuildOptions {
  ownedFurniture?: FurnitureId[];
  homePowered?: boolean;
  tvOn?: boolean;
  isMarried?: boolean;
  spouseName?: string;
}

function addColliderBox(
  colliders: InteriorBoxCollider[],
  cx: number,
  cz: number,
  w: number,
  d: number,
) {
  colliders.push({
    minX: cx - w / 2,
    maxX: cx + w / 2,
    minZ: cz - d / 2,
    maxZ: cz + d / 2,
  });
}

function makeRoomShell(
  width: number,
  depth: number,
  wallHex: number,
  floorHex: number,
  trimHex: number,
  signTitle: string,
  signSub: string,
  anisotropy: number,
  lightIntensity = 2.35,
): { group: THREE.Group; roomLight: THREE.PointLight } {
  const group = new THREE.Group();
  const floorMat = new THREE.MeshStandardMaterial({ color: floorHex, roughness: 0.42, metalness: 0.08 });
  const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.45 });

  // Floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.26, depth), floorMat);
  floor.position.y = -0.13;
  floor.receiveShadow = true;
  group.add(floor);

  // Back wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, 5.6, 0.36), wallMat);
  backWall.position.set(0, 2.8, -depth / 2);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Side walls
  [-width / 2, width / 2].forEach((wx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.6, depth), wallMat);
    sideWall.position.set(wx, 2.8, 0);
    sideWall.receiveShadow = true;
    group.add(sideWall);
  });

  // Baseboard trim
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(width, 0.28, 0.42), trimMat);
  backTrim.position.set(0, 0.14, -depth / 2);
  group.add(backTrim);

  // Wall sign
  const signTex = createBillboardTexture(anisotropy, signTitle, signSub, '#0f172a', '#fde047');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 1.35, 0.14),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
  );
  sign.position.set(0, 4.05, -depth / 2 + 0.25);
  group.add(sign);

  // Exit Door Mat at South edge
  const matMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 1.6),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.76 }),
  );
  matMesh.rotation.x = -Math.PI / 2;
  matMesh.position.set(0, 0.03, depth / 2 - 1.0);
  group.add(matMesh);

  const exitSignTex = createBillboardTexture(anisotropy, 'EXIT TO ENUGU STREET', 'PRESS E AT MAT', '#065f46', '#ffffff');
  const exitBanner = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.65, 0.12),
    new THREE.MeshStandardMaterial({ map: exitSignTex, roughness: 0.4 }),
  );
  exitBanner.position.set(0, 0.4, depth / 2 - 0.15);
  group.add(exitBanner);

  // Interior warm light
  const roomLight = new THREE.PointLight(0xfff4d6, lightIntensity, 38, 1.05);
  roomLight.position.set(0, 5.0, 0);
  group.add(roomLight);

  return { group, roomLight };
}

function addZoneRing(group: THREE.Group, x: number, z: number, colorHex: number) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.2, 22),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.04, z);
  group.add(ring);
}

function addCeilingFan(group: THREE.Group, x = 0, z = 0): THREE.Group {
  const fanPivot = new THREE.Group();
  fanPivot.position.set(x, 5.2, z);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.3, 10),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }),
  );
  fanPivot.add(hub);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.28), bladeMat);
    blade.rotation.y = (i * Math.PI) / 2;
    blade.position.set(Math.cos((i * Math.PI) / 2) * 1.1, 0, Math.sin((i * Math.PI) / 2) * 1.1);
    fanPivot.add(blade);
  }
  group.add(fanPivot);
  return fanPivot;
}

function addChair(
  group: THREE.Group,
  x: number,
  z: number,
  rotY: number,
  seatMat: THREE.Material,
  frameMat: THREE.Material,
) {
  const chair = new THREE.Group();
  chair.position.set(x, 0, z);
  chair.rotation.y = rotY;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.56), seatMat);
  seat.position.y = 0.48;
  seat.castShadow = true;
  chair.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.09), seatMat);
  back.position.set(0, 0.78, 0.24);
  back.castShadow = true;
  chair.add(back);

  const legGeo = new THREE.CylinderGeometry(0.032, 0.028, 0.46, 6);
  [
    [-0.22, -0.22],
    [0.22, -0.22],
    [-0.22, 0.22],
    [0.22, 0.22],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, frameMat);
    leg.position.set(lx, 0.23, lz);
    chair.add(leg);
  });

  group.add(chair);
}

function addDiningTableSet(
  group: THREE.Group,
  colliders: InteriorBoxCollider[],
  x: number,
  z: number,
  tableMat: THREE.Material,
  chairSeatMat: THREE.Material,
  frameMat: THREE.Material,
  withFood: boolean,
): SeatedSpot[] {
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.1, 1.24), tableMat);
  top.position.set(x, 0.82, z);
  top.castShadow = true;
  group.add(top);

  // Add solid table collider
  addColliderBox(colliders, x, z, 1.75, 1.25);

  const legGeo = new THREE.BoxGeometry(0.1, 0.8, 0.1);
  [
    [-0.72, -0.48],
    [0.72, -0.48],
    [-0.72, 0.48],
    [0.72, 0.48],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, frameMat);
    leg.position.set(x + lx, 0.4, z + lz);
    group.add(leg);
  });

  if (withFood) {
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    const jollofMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.72 });
    const drinkMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.25 });

    [
      [-0.42, -0.24],
      [0.42, 0.24],
      [-0.42, 0.24],
      [0.42, -0.24],
    ].forEach(([px, pz], idx) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.04, 12), plateMat);
      plate.position.set(x + px, 0.89, z + pz);
      group.add(plate);

      if (idx % 2 === 0) {
        const meal = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), jollofMat);
        meal.scale.set(1.1, 0.48, 1.1);
        meal.position.set(x + px, 0.92, z + pz);
        group.add(meal);
      } else {
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 8), drinkMat);
        bottle.position.set(x + px + 0.12, 0.98, z + pz);
        group.add(bottle);
      }
    });
  }

  const seats: SeatedSpot[] = [
    { x: x - 0.38, z: z + 0.94, rotY: 0 },
    { x: x + 0.38, z: z - 0.94, rotY: Math.PI },
    { x: x - 1.16, z, rotY: -Math.PI / 2 },
    { x: x + 1.16, z, rotY: Math.PI / 2 },
  ];
  seats.forEach((s) => addChair(group, s.x, s.z, s.rotY, chairSeatMat, frameMat));

  return seats;
}

function addBarStool(group: THREE.Group, x: number, z: number, seatMat: THREE.Material, metalMat: THREE.Material) {
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 12), metalMat);
  base.position.set(x, 0.025, z);
  group.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 8), metalMat);
  stem.position.set(x, 0.38, z);
  group.add(stem);

  const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 6, 14), metalMat);
  footRing.rotation.x = Math.PI / 2;
  footRing.position.set(x, 0.28, z);
  group.add(footRing);

  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.1, 14), seatMat);
  cushion.position.set(x, 0.76, z);
  cushion.castShadow = true;
  group.add(cushion);
}

function addOfficeDesk(
  group: THREE.Group,
  colliders: InteriorBoxCollider[],
  x: number,
  z: number,
  woodMat: THREE.Material,
  chairMat: THREE.Material,
  frameMat: THREE.Material,
) {
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.8, 0.95), woodMat);
  desk.position.set(x, 0.4, z);
  desk.castShadow = true;
  group.add(desk);
  addColliderBox(colliders, x, z, 2.1, 0.95);

  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.56, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.7 }),
  );
  monitor.position.set(x, 1.12, z - 0.22);
  group.add(monitor);

  addChair(group, x, z + 0.9, 0, chairMat, frameMat);
}

function addShowerStall(
  group: THREE.Group,
  colliders: InteriorBoxCollider[],
  x: number,
  z: number,
  tileMat: THREE.Material,
  steelMat: THREE.Material,
) {
  const tray = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 2.1), tileMat);
  tray.position.set(x, 0.07, z);
  group.add(tray);

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.38,
    roughness: 0.1,
  });
  const wallSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 2.0), glass);
  wallSide.position.set(x + 1.0, 1.2, z);
  group.add(wallSide);
  addColliderBox(colliders, x + 1.0, z, 0.15, 2.0);

  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 8), steelMat);
  pipe.position.set(x - 0.75, 1.15, z - 0.75);
  group.add(pipe);

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 10), steelMat);
  head.position.set(x - 0.48, 2.1, z - 0.48);
  group.add(head);
}

export function createInteriorStage(
  id: InteriorId,
  houseStage: number,
  anisotropy: number,
  opts: InteriorBuildOptions = {},
): InteriorBuildResult {
  const zones: InteriorZone[] = [];
  const colliders: InteriorBoxCollider[] = [];
  const seatedSpots: SeatedSpot[] = [];

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.72 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.68 });
  const lightTable = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
  const fabricGreen = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
  const fabricOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.82 });
  const fabricGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.82 });
  const fabricSlate = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.78 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.1, clearcoat: 1.0 });

  const width = 22;
  const depth = 17;
  const doorPos = new THREE.Vector3(0, 0, 7.5);
  const playerSpawn = new THREE.Vector3(0, 0, 5.2);
  const counterPos = new THREE.Vector3(0, 0, -3.4);

  zones.push({
    x: 0,
    z: 7.3,
    radius: 2.0,
    action: 'exit',
    label: 'Exit to Enugu Street',
  });

  if (id === 'home') {
    const owned = new Set(opts.ownedFurniture ?? []);
    const homePowered = opts.homePowered ?? true;
    const tvOn = (opts.tvOn ?? true) && homePowered;

    const title =
      houseStage === 0
        ? 'ENUGU STARTER ROOM (INDEPENDENCE LAYOUT)'
        : houseStage === 1
        ? '2-BEDROOM COAL CITY BUNGALOW'
        : houseStage === 2
        ? 'NEW HAVEN MODERN DUPLEX'
        : 'GRA EXECUTIVE VILLA';
    const floorHex = houseStage >= 3 ? 0xe2e8f0 : houseStage >= 1 ? 0xd6d3d1 : 0xb45309;
    const wallHex = houseStage >= 2 ? 0xf8fafc : 0xfef3c7;

    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      wallHex,
      floorHex,
      0x15803d,
      title,
      homePowered ? 'EEDC / POWER ON • SLEEP • SHOWER • DINE' : 'NEPA / EEDC OUTAGE! FLIP GENERATOR OR SOLAR',
      anisotropy,
      homePowered ? 2.4 : 0.45,
    );
    const fanBlade = homePowered ? addCeilingFan(group) : undefined;
    if (!homePowered) {
      // Static fan blades when EEDC is out
      addCeilingFan(group);
    }

    // Bedroom & Bathroom Partition Wall with Wide Doorway (x = -4.2)
    const partWallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.8 });
    const partNorth = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 5.2), partWallMat);
    partNorth.position.set(-4.2, 1.8, -5.8);
    group.add(partNorth);
    addColliderBox(colliders, -4.2, -5.8, 0.35, 5.2);

    const partSouth = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 4.4), partWallMat);
    partSouth.position.set(-4.2, 1.8, 5.2);
    group.add(partSouth);
    addColliderBox(colliders, -4.2, 5.2, 0.35, 4.4);

    // Bed Zone (Back Left Bedroom Wing: x = -7.4, z = -4.4)
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 4.0), darkWood);
    bedFrame.position.set(-7.4, 0.28, -4.6);
    bedFrame.castShadow = true;
    group.add(bedFrame);
    addColliderBox(colliders, -7.4, -4.6, 3.2, 4.0);

    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.36, 3.6),
      houseStage >= 2 ? fabricGold : fabricGreen,
    );
    mattress.position.set(-7.4, 0.7, -4.6);
    group.add(mattress);

    const pillow = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.22, 0.72), whiteMat);
    pillow.position.set(-7.4, 0.96, -5.85);
    group.add(pillow);

    addZoneRing(group, -7.2, -1.6, 0x10b981);
    zones.push({ x: -7.2, z: -1.6, radius: 2.2, action: 'rest', label: 'Sleep in Bed (+Energy & Mood)' });

    // Wardrobe Closet & Mirror (West wall: x = -9.6, z = 0.6)
    const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.8, 2.2), darkWood);
    wardrobe.position.set(-9.8, 1.4, 0.6);
    wardrobe.castShadow = true;
    group.add(wardrobe);
    addColliderBox(colliders, -9.8, 0.6, 1.2, 2.2);

    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.9, 1.0),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.85, roughness: 0.12 }),
    );
    mirror.position.set(-9.2, 1.45, 0.6);
    group.add(mirror);
    addZoneRing(group, -7.8, 0.6, 0xa855f7);
    zones.push({ x: -7.8, z: 0.6, radius: 1.9, action: 'wardrobe', label: 'Change Outfit & Style (Wardrobe)' });

    // Corner Shower Stall (Front Left Bathroom Wing: x = -8.6, z = 5.0)
    addShowerStall(group, colliders, -8.6, 5.0, whiteMat, steelMat);
    addZoneRing(group, -6.5, 4.8, 0x38bdf8);
    zones.push({ x: -6.5, z: 4.8, radius: 2.1, action: 'shower', label: 'Take Refreshing Shower (+100% Hygiene)' });

    // Generator / EEDC Power Switch Panel (Beside front wall x = -2.6, z = 6.8)
    if (owned.has('generator') || owned.has('solar_inverter')) {
      const boxColor = owned.has('solar_inverter') ? 0x0ea5e9 : 0xfacc15;
      const genMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.85, 0.7),
        new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.45, metalness: 0.4 }),
      );
      genMesh.position.set(-2.6, 0.43, 6.9);
      group.add(genMesh);
      addColliderBox(colliders, -2.6, 6.9, 1.1, 0.7);
    }
    addZoneRing(group, -2.6, 5.6, 0xfacc15);
    zones.push({
      x: -2.6,
      z: 5.6,
      radius: 1.9,
      action: 'power_switch',
      label: homePowered ? 'Toggle Generator / Check EEDC Light' : 'Start Backup Generator / Solar Power',
    });

    // Living Room Rug (Upgrades when Ankara Rug is owned!)
    const hasRug = owned.has('ankara_rug');
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(hasRug ? 6.2 : 5.0, 0.04, hasRug ? 4.2 : 3.4),
      new THREE.MeshStandardMaterial({
        color: hasRug ? 0xea580c : houseStage >= 3 ? 0x0f766e : 0xb45309,
        roughness: 0.95,
      }),
    );
    rug.position.set(0.2, 0.02, -3.5);
    group.add(rug);

    if (hasRug) {
      const rugAccent = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.05, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.9 }),
      );
      rugAccent.position.set(0.2, 0.025, -3.5);
      group.add(rugAccent);
    }

    const sofa = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.95, 1.3), fabricGreen);
    sofa.position.set(0.2, 0.48, -2.0);
    sofa.castShadow = true;
    group.add(sofa);
    addColliderBox(colliders, 0.2, -2.0, 4.0, 1.3);

    // TV Stand + Smart TV
    const hasSmartTv = owned.has('tv_smart') || houseStage >= 2;
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 0.85), darkWood);
    tvStand.position.set(0.2, 0.35, -6.8);
    group.add(tvStand);
    addColliderBox(colliders, 0.2, -6.8, 3.2, 0.85);

    const tvScreenMat = new THREE.MeshStandardMaterial({
      color: tvOn ? 0x38bdf8 : 0x0f172a,
      emissive: tvOn ? 0x0284c7 : 0x000000,
      emissiveIntensity: tvOn ? 0.9 : 0,
      roughness: 0.25,
    });
    const tvScreen = new THREE.Mesh(
      new THREE.BoxGeometry(hasSmartTv ? 3.4 : 2.3, hasSmartTv ? 1.75 : 1.25, 0.12),
      tvScreenMat,
    );
    tvScreen.position.set(0.2, 1.68, -6.8);
    group.add(tvScreen);

    addZoneRing(group, 0.2, -4.4, 0x38bdf8);
    zones.push({
      x: 0.2,
      z: -4.4,
      radius: 2.0,
      action: 'watch_tv',
      label: tvOn ? 'Watch 042 TV (+Mood) / Turn Off' : 'Turn On Smart TV',
    });

    // Wall-mounted Split AC if owned
    let acLedMat: THREE.MeshStandardMaterial | undefined;
    if (owned.has('ac_split') || houseStage >= 3) {
      const acBody = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 0.45), whiteMat);
      acBody.position.set(4.5, 4.1, -8.1);
      group.add(acBody);
      acLedMat = new THREE.MeshStandardMaterial({
        color: homePowered ? 0x10b981 : 0x334155,
        emissive: homePowered ? 0x10b981 : 0x000000,
        emissiveIntensity: homePowered ? 1.2 : 0,
      });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), acLedMat);
      led.position.set(5.3, 3.98, -7.86);
      group.add(led);
    }

    // Home Dining Table & 4 Chairs in Center-South
    const diningSeatMat = owned.has('dining_deluxe') ? fabricGold : fabricOrange;
    const homeSeats = addDiningTableSet(group, colliders, 0.4, 2.0, woodMat, diningSeatMat, darkWood, true);
    addZoneRing(group, homeSeats[0].x, homeSeats[0].z + 0.5, 0xf59e0b);
    zones.push({
      x: homeSeats[0].x,
      z: homeSeats[0].z + 0.5,
      radius: 2.0,
      action: 'sit_eat',
      label: 'Sit at Dining Table & Eat Home Meal',
    });

    // Kitchen Counter + Stove + Fridge (Back Right)
    const kitchen = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.08, 1.6), whiteMat);
    kitchen.position.set(7.2, 0.54, -5.8);
    kitchen.castShadow = true;
    group.add(kitchen);
    addColliderBox(colliders, 7.2, -5.8, 4.4, 1.6);

    const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 1.05), steelMat);
    fridge.position.set(9.8, 1.18, -5.8);
    group.add(fridge);
    addColliderBox(colliders, 9.8, -5.8, 1.15, 1.05);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.34, 0.42, 12), steelMat);
    pot.position.set(6.7, 1.28, -5.8);
    group.add(pot);

    addZoneRing(group, 7.0, -3.5, 0xf59e0b);
    zones.push({ x: 7.0, z: -3.5, radius: 2.2, action: 'eat', label: 'Cook & Eat from Kitchen (+Hunger & Energy)' });

    // Blueprint / Career Laptop Desk (Front Right)
    addOfficeDesk(group, colliders, 7.8, 2.6, woodMat, fabricGold, steelMat);
    addZoneRing(group, 5.4, 2.6, 0x38bdf8);
    zones.push({ x: 5.4, z: 2.6, radius: 2.1, action: 'menu', label: 'Open 042 Phone & Upgrade Desk' });

    if (houseStage >= 3) {
      const chandelier = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: homePowered ? 0xf59e0b : 0x000000,
          emissiveIntensity: homePowered ? 0.9 : 0,
        }),
      );
      chandelier.position.set(0.2, 4.45, -2.5);
      group.add(chandelier);
    }

    if (opts.isMarried) {
      addZoneRing(group, 3.0, -1.5, 0xf43f5e);
      zones.push({
        x: 3.0,
        z: -1.5,
        radius: 2.3,
        action: 'spouse_bond',
        label: `Bond with ${opts.spouseName ?? 'Partner'} (+Mood & Home Meal)`,
      });
    }

    return {
      group,
      zones,
      colliders,
      playerSpawn,
      counterPos,
      doorPos,
      seatedSpots,
      playerSitSpot: homeSeats[0],
      fanBlade,
      roomLight,
      tvScreenMat,
      acLedMat,
    };
  }

  if (id === 'restaurant') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0xfef3c7,
      0xe7e5e4,
      0xea580c,
      'MAMA ENUGU RESTAURANT & BUKA',
      'SIT AT TABLES • ORDER JOLLOF & NSALA • WORK CHEF SHIFT',
      anisotropy,
    );
    const fanBlade = addCeilingFan(group, 0, -0.5);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.12, 1.4), darkWood);
    counter.position.set(-1.5, 0.56, -4.0);
    counter.castShadow = true;
    group.add(counter);
    addColliderBox(colliders, -1.5, -4.0, 11.5, 1.4);

    [0xf97316, 0xeab308, 0xdc2626, 0x16a34a].forEach((potHex, idx) => {
      const dish = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.25, 0.85),
        new THREE.MeshStandardMaterial({ color: potHex, roughness: 0.45 }),
      );
      dish.position.set(-4.6 + idx * 2.1, 1.24, -4.0);
      group.add(dish);
    });

    const fridgeBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 1.2), fabricSlate);
    fridgeBody.position.set(8.2, 1.4, -7.2);
    group.add(fridgeBody);
    addColliderBox(colliders, 8.2, -7.2, 2.2, 1.2);
    const fridgeDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 2.3, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.65 }),
    );
    fridgeDoor.position.set(8.2, 1.45, -6.58);
    group.add(fridgeDoor);

    const t1 = addDiningTableSet(group, colliders, -6.8, -0.4, woodMat, fabricOrange, steelMat, true);
    const t2 = addDiningTableSet(group, colliders, -6.8, 3.6, woodMat, fabricOrange, steelMat, true);
    const t3 = addDiningTableSet(group, colliders, -2.5, 1.8, woodMat, fabricGreen, steelMat, true);
    const t4 = addDiningTableSet(group, colliders, 2.8, 1.8, woodMat, fabricGreen, steelMat, true);
    const t5 = addDiningTableSet(group, colliders, 7.2, -0.4, woodMat, fabricOrange, steelMat, true);
    const t6 = addDiningTableSet(group, colliders, 7.2, 3.6, woodMat, fabricOrange, steelMat, true);

    seatedSpots.push(t1[1], t1[2], t2[0], t4[1], t5[0], t6[3]);

    const playerSeat = t3[0];
    addZoneRing(group, playerSeat.x, playerSeat.z + 0.55, 0xf59e0b);
    zones.push({
      x: playerSeat.x,
      z: playerSeat.z + 0.55,
      radius: 1.9,
      action: 'sit_eat',
      label: 'Sit at Table & Eat Hot Plate (+55% Hunger)',
    });

    addZoneRing(group, 6.2, -2.5, 0x38bdf8);
    zones.push({
      x: 6.2,
      z: -2.5,
      radius: 2.1,
      action: 'menu',
      label: 'Open Restaurant Food & Drink Menu',
    });

    addZoneRing(group, -1.5, -5.6, 0x10b981);
    zones.push({
      x: -1.5,
      z: -5.6,
      radius: 2.4,
      action: 'serve',
      label: 'Serve Restaurant Customer',
    });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, 5.5),
      counterPos: new THREE.Vector3(-1.5, 0, -2.3),
      doorPos,
      seatedSpots,
      playerSitSpot: playerSeat,
      fanBlade,
      roomLight,
    };
  }

  if (id === 'bank') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0xe2e8f0,
      0xcbd5e1,
      0x0369a1,
      'COAL CITY BANK • BANK LAYOUT',
      'TELLER COMPUTERS • WAITING CHAIRS • BANKING',
      anisotropy,
    );
    const fanBlade = addCeilingFan(group);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(12.5, 1.15, 1.25), darkWood);
    counter.position.set(-1.2, 0.58, -3.5);
    counter.castShadow = true;
    group.add(counter);
    addColliderBox(colliders, -1.2, -3.5, 12.5, 1.25);

    const glassScreen = new THREE.Mesh(new THREE.BoxGeometry(12.0, 1.1, 0.1), glassMat);
    glassScreen.position.set(-1.2, 1.7, -3.5);
    group.add(glassScreen);

    [-5.0, -1.2, 2.6].forEach((mx) => {
      const mon = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.48, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.7 }),
      );
      mon.position.set(mx, 1.4, -3.95);
      group.add(mon);
    });

    const vault = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.42, 20), steelMat);
    vault.rotation.x = Math.PI / 2;
    vault.position.set(7.6, 2.1, -8.1);
    group.add(vault);

    const w1 = addDiningTableSet(group, colliders, -6.2, 2.5, lightTable, fabricGreen, steelMat, false);
    const w2 = addDiningTableSet(group, colliders, 6.2, 2.5, lightTable, fabricGreen, steelMat, false);
    seatedSpots.push(w1[0], w2[1]);

    addZoneRing(group, -1.2, -5.1, 0x10b981);
    zones.push({ x: -1.2, z: -5.1, radius: 2.4, action: 'serve', label: 'Attend Bank Customer' });

    addZoneRing(group, 6.8, -2.5, 0x38bdf8);
    zones.push({ x: 6.8, z: -2.5, radius: 2.2, action: 'menu', label: 'Open Bank Accounts & Loans' });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(-1.2, 0, -5.3),
      counterPos: new THREE.Vector3(-1.2, 0, -1.8),
      doorPos,
      seatedSpots,
      fanBlade,
      roomLight,
    };
  }

  if (id === 'government') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0xf8fafc,
      0xe2e8f0,
      0x15803d,
      'LION BUILDING SECRETARIAT',
      'ENUGU STATE GOVERNMENT • PERMITS & CITIZENS',
      anisotropy,
    );
    const fanBlade = addCeilingFan(group);

    const carpet = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.04, 13.5), fabricGreen);
    carpet.position.set(0, 0.02, 0);
    group.add(carpet);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(10.0, 1.1, 1.4), darkWood);
    desk.position.set(0, 0.55, -3.5);
    desk.castShadow = true;
    group.add(desk);
    addColliderBox(colliders, 0, -3.5, 10.0, 1.4);

    const g1 = addDiningTableSet(group, colliders, -6.5, 2.4, woodMat, fabricGreen, steelMat, false);
    const g2 = addDiningTableSet(group, colliders, 6.5, 2.4, woodMat, fabricGreen, steelMat, false);
    seatedSpots.push(g1[1], g2[0]);

    [-6.0, 6.0].forEach((fx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), fabricGold);
      pole.position.set(fx, 2.1, -7.2);
      group.add(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.08), fabricGreen);
      flag.position.set(fx + 0.7, 3.6, -7.2);
      group.add(flag);
    });

    addZoneRing(group, 0, -5.0, 0x10b981);
    zones.push({ x: 0, z: -5.0, radius: 2.5, action: 'serve', label: 'Attend Citizen Request' });

    addZoneRing(group, 6.8, -2.5, 0x38bdf8);
    zones.push({ x: 6.8, z: -2.5, radius: 2.2, action: 'menu', label: '042 Permits & State Grants' });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, -5.2),
      counterPos: new THREE.Vector3(0, 0, -1.8),
      doorPos,
      seatedSpots,
      fanBlade,
      roomLight,
    };
  }

  if (id === 'bar') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0x1e293b,
      0x334155,
      0xf59e0b,
      'NEW HAVEN OPEN BAR & SUYA',
      'BAR STOOLS • TABLES & CHAIRS • DJ BOOTH • SUYA',
      anisotropy,
    );
    const fanBlade = addCeilingFan(group);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.18, 1.4), woodMat);
    counter.position.set(-1.6, 0.59, -3.6);
    counter.castShadow = true;
    group.add(counter);
    addColliderBox(colliders, -1.6, -3.6, 10.5, 1.4);

    const neonStrip = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.14, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.5 }),
    );
    neonStrip.position.set(-1.6, 1.18, -2.86);
    group.add(neonStrip);

    [-5.2, -2.8, -0.4, 2.0].forEach((sx) => {
      addBarStool(group, sx, -2.0, fabricOrange, steelMat);
    });

    const grill = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.2), steelMat);
    grill.position.set(7.2, 0.5, -6.2);
    group.add(grill);
    addColliderBox(colliders, 7.2, -6.2, 3.2, 1.2);
    const embers = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.12, 0.8),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xea580c, emissiveIntensity: 1.8 }),
    );
    embers.position.set(7.2, 1.05, -6.2);
    group.add(embers);

    const djBooth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.25, 1.3), fabricSlate);
    djBooth.position.set(-8.6, 0.62, -6.5);
    group.add(djBooth);
    addColliderBox(colliders, -8.6, -6.5, 2.6, 1.3);

    const b1 = addDiningTableSet(group, colliders, -6.6, 1.6, woodMat, fabricOrange, steelMat, true);
    const b2 = addDiningTableSet(group, colliders, -2.2, 2.2, woodMat, fabricGold, steelMat, true);
    const b3 = addDiningTableSet(group, colliders, 3.0, 2.2, woodMat, fabricGold, steelMat, true);
    const b4 = addDiningTableSet(group, colliders, 7.0, 1.6, woodMat, fabricOrange, steelMat, true);

    seatedSpots.push(b1[1], b1[2], b3[0], b4[3]);

    addZoneRing(group, b2[0].x, b2[0].z + 0.55, 0xf59e0b);
    zones.push({
      x: b2[0].x,
      z: b2[0].z + 0.55,
      radius: 1.9,
      action: 'sit_eat',
      label: 'Sit at Lounge Table & Enjoy Suya/Drinks',
    });

    addZoneRing(group, -1.6, -5.2, 0x10b981);
    zones.push({ x: -1.6, z: -5.2, radius: 2.5, action: 'serve', label: 'Serve Bar & Suya Customer' });

    addZoneRing(group, 6.8, -3.5, 0x38bdf8);
    zones.push({ x: 6.8, z: -3.5, radius: 2.2, action: 'eat', label: 'Open Bar & Suya Menu' });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, 5.4),
      counterPos: new THREE.Vector3(-1.6, 0, -1.4),
      doorPos,
      seatedSpots,
      playerSitSpot: b2[0],
      fanBlade,
      roomLight,
    };
  }

  if (id === 'hotel') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0xfefce8,
      0xe2e8f0,
      0xca8a04,
      'HOTEL PRESIDENTIAL LOBBY',
      'VIP CONCIERGE • LOBBY CAFE TABLES • SUITES',
      anisotropy,
    );
    const fanBlade = addCeilingFan(group);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.15, 1.4), darkWood);
    desk.position.set(0, 0.58, -3.5);
    desk.castShadow = true;
    group.add(desk);
    addColliderBox(colliders, 0, -3.5, 10.6, 1.4);

    const h1 = addDiningTableSet(group, colliders, -6.5, 2.2, lightTable, fabricGold, steelMat, true);
    const h2 = addDiningTableSet(group, colliders, 6.5, 2.2, lightTable, fabricGold, steelMat, true);
    seatedSpots.push(h1[1], h2[2]);

    addZoneRing(group, 0, -5.2, 0x10b981);
    zones.push({ x: 0, z: -5.2, radius: 2.5, action: 'serve', label: 'Check In Hotel VIP Guest' });

    addZoneRing(group, 6.8, -2.5, 0xf59e0b);
    zones.push({ x: 6.8, z: -2.5, radius: 2.2, action: 'rest', label: 'Book & Rest in Hotel Suite' });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, -5.2),
      counterPos: new THREE.Vector3(0, 0, -1.8),
      doorPos,
      seatedSpots,
      fanBlade,
      roomLight,
    };
  }

  if (id === 'polopark') {
    // Polo Park Mall & Genesis Cinema Food Court Interior
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0xf8fafc,
      0xf1f5f9,
      0xdc2626,
      'POLO PARK MALL ATRIUM & FOOD COURT',
      'FOOD COURT TABLES & CHAIRS • SHOPRITE • GENESIS CINEMA',
      anisotropy,
    );
    const fanBlade = addCeilingFan(group);

    const mallCounter = new THREE.Mesh(
      new THREE.BoxGeometry(10.2, 1.1, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }),
    );
    mallCounter.position.set(-1.5, 0.55, -3.5);
    mallCounter.castShadow = true;
    group.add(mallCounter);
    addColliderBox(colliders, -1.5, -3.5, 10.2, 1.3);

    const cinemaBooth = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 2.8, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }),
    );
    cinemaBooth.position.set(7.6, 1.4, -4.8);
    group.add(cinemaBooth);
    addColliderBox(colliders, 7.6, -4.8, 3.4, 2.2);

    const p1 = addDiningTableSet(group, colliders, -6.8, 1.2, lightTable, fabricOrange, steelMat, true);
    const p2 = addDiningTableSet(group, colliders, -2.2, 2.2, lightTable, fabricGreen, steelMat, true);
    const p3 = addDiningTableSet(group, colliders, 3.0, 2.2, lightTable, fabricOrange, steelMat, true);
    const p4 = addDiningTableSet(group, colliders, 7.2, 1.2, lightTable, fabricGreen, steelMat, true);
    seatedSpots.push(p1[1], p3[0], p4[3]);

    addZoneRing(group, p2[0].x, p2[0].z + 0.55, 0xf59e0b);
    zones.push({
      x: p2[0].x,
      z: p2[0].z + 0.55,
      radius: 1.9,
      action: 'sit_eat',
      label: 'Sit at Mall Food Court & Eat Combo',
    });

    addZoneRing(group, -1.5, -5.2, 0x10b981);
    zones.push({ x: -1.5, z: -5.2, radius: 2.5, action: 'serve', label: 'Serve Mall Shopper' });

    addZoneRing(group, 6.8, -2.0, 0x38bdf8);
    zones.push({ x: 6.8, z: -2.0, radius: 2.2, action: 'eat', label: 'Shoprite & Genesis Cinema Menu' });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, 5.4),
      counterPos: new THREE.Vector3(-1.5, 0, -1.8),
      doorPos,
      seatedSpots,
      playerSitSpot: p2[0],
      fanBlade,
      roomLight,
    };
  }

  if (id === 'ogbete') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0xfef3c7,
      0xd6d3d1,
      0xb91c1c,
      'OGBETE MAIN MARKET HALL',
      'WHOLESALE STALLS • HAGGLE TRADE • OKPA & CLOTH',
      anisotropy,
    );
    const fanBlade = addCeilingFan(group);

    const stallColors = [0xf59e0b, 0x16a34a, 0xea580c, 0x0284c7];
    [-6.5, -2.0, 2.5, 7.0].forEach((sx, idx) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.92, 1.6), woodMat);
      bench.position.set(sx, 0.46, -3.5);
      bench.castShadow = true;
      group.add(bench);
      addColliderBox(colliders, sx, -3.5, 3.2, 1.6);

      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.16, 2.2),
        new THREE.MeshStandardMaterial({ color: stallColors[idx % stallColors.length], roughness: 0.65 }),
      );
      canopy.position.set(sx, 2.7, -3.5);
      group.add(canopy);

      // Produce & fabric crates on stalls
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.45, 0.85),
        new THREE.MeshStandardMaterial({ color: stallColors[(idx + 1) % stallColors.length], roughness: 0.7 }),
      );
      crate.position.set(sx - 0.6, 1.15, -3.5);
      group.add(crate);
    });

    const t1 = addDiningTableSet(group, colliders, -6.2, 2.6, woodMat, fabricOrange, steelMat, true);
    const t2 = addDiningTableSet(group, colliders, 6.2, 2.6, woodMat, fabricGreen, steelMat, true);
    seatedSpots.push(t1[1], t2[0]);

    addZoneRing(group, -2.0, -5.0, 0x10b981);
    zones.push({ x: -2.0, z: -5.0, radius: 2.5, action: 'serve', label: 'Sell Wholesale Goods to Shopper' });

    addZoneRing(group, 2.8, -1.6, 0xf59e0b);
    zones.push({
      x: 2.8,
      z: -1.6,
      radius: 2.2,
      action: 'market_trade',
      label: 'Wholesale Flip at Ogbete (Earn Profit)',
    });

    addZoneRing(group, 7.2, -1.6, 0x38bdf8);
    zones.push({ x: 7.2, z: -1.6, radius: 2.1, action: 'menu', label: 'Open Ogbete Supplies Bag' });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, 5.4),
      counterPos: new THREE.Vector3(-2.0, 0, -1.7),
      doorPos,
      seatedSpots,
      fanBlade,
      roomLight,
    };
  }

  if (id === 'unec') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0xf8fafc,
      0xe2e8f0,
      0x15803d,
      'UNEC CAMPUS • LECTURE & HOSTEL HALL',
      'LECTURES • STUDY XP • STUDENT HOSTEL REST',
      anisotropy,
    );
    const fanBlade = addCeilingFan(group);

    // Chalkboard & Lecturer Podium
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 2.3, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.75 }),
    );
    board.position.set(-2.5, 2.4, -8.2);
    group.add(board);

    const podium = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.1), darkWood);
    podium.position.set(-2.5, 0.55, -5.6);
    podium.castShadow = true;
    group.add(podium);
    addColliderBox(colliders, -2.5, -5.6, 2.2, 1.1);

    // Tiered Lecture Benches & Student Chairs
    [-3.0, 0.2, 3.2].forEach((bz, rowIdx) => {
      const deskRow = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.78, 0.8), woodMat);
      deskRow.position.set(-3.2, 0.39, bz);
      deskRow.castShadow = true;
      group.add(deskRow);
      addColliderBox(colliders, -3.2, bz, 8.2, 0.8);

      [-5.6, -3.2, -0.8].forEach((cx, colIdx) => {
        const seat = { x: cx, z: bz + 0.85, rotY: 0 };
        addChair(group, seat.x, seat.z, seat.rotY, fabricGreen, steelMat);
        if ((rowIdx + colIdx) % 2 === 0) seatedSpots.push(seat);
      });
    });

    // UNEC Hostel Bed & Study Wing on Right
    const bunk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 3.8), darkWood);
    bunk.position.set(7.6, 0.33, -4.6);
    group.add(bunk);
    addColliderBox(colliders, 7.6, -4.6, 2.8, 3.8);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.32, 3.4), fabricGold);
    mattress.position.set(7.6, 0.75, -4.6);
    group.add(mattress);

    addZoneRing(group, -2.5, -4.1, 0x38bdf8);
    zones.push({
      x: -2.5,
      z: -4.1,
      radius: 2.2,
      action: 'unec_study',
      label: 'Attend UNEC Lecture (+Skill & +6 Fame)',
    });

    addZoneRing(group, 6.2, -1.5, 0x10b981);
    zones.push({
      x: 6.2,
      z: -1.5,
      radius: 2.2,
      action: 'rest',
      label: 'Power Nap in UNEC Hostel (+Energy)',
    });

    addZoneRing(group, 5.2, 3.0, 0xf59e0b);
    zones.push({
      x: 5.2,
      z: 3.0,
      radius: 2.2,
      action: 'serve',
      label: 'Tutor UNEC Student (+Naira)',
    });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, 5.4),
      counterPos: new THREE.Vector3(5.2, 0, 1.5),
      doorPos,
      seatedSpots,
      fanBlade,
      roomLight,
    };
  }

  if (id === 'ngwo') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0x14532d,
      0x365314,
      0x0ea5e9,
      'NGWO PINE FOREST & WATERFALL RESORT',
      'SWIMMING CAVE POOL • WOODEN BRIDGE • PINE PICNIC',
      anisotropy,
    );

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92 });
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.8, 2.6), rockMat);
    cliff.position.set(-2.5, 2.4, -6.8);
    group.add(cliff);
    addColliderBox(colliders, -2.5, -6.8, 10.5, 2.6);

    const waterfallMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.12,
    });
    const waterfallMesh = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4.4, 0.35), waterfallMat);
    waterfallMesh.position.set(-2.5, 2.3, -5.3);
    group.add(waterfallMesh);

    const pool = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.6, 0.14, 24),
      new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.08, clearcoat: 1.0 }),
    );
    pool.position.set(-2.5, 0.08, -2.2);
    group.add(pool);

    // Wooden Resort Bridge & Pine Trees
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 5.4), woodMat);
    bridge.position.set(4.5, 0.18, -1.0);
    group.add(bridge);

    const pineTrunk = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const pineLeaf = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
    [
      [-8.5, -4.5],
      [-8.5, 2.5],
      [8.5, -4.5],
      [8.5, 2.5],
    ].forEach(([px, pz]) => {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 3.2, 8), pineTrunk);
      tr.position.set(px, 1.6, pz);
      group.add(tr);
      const cn = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.2, 8), pineLeaf);
      cn.position.set(px, 3.8, pz);
      group.add(cn);
      addColliderBox(colliders, px, pz, 0.8, 0.8);
    });

    const pBench = addDiningTableSet(group, colliders, 5.2, 3.0, woodMat, fabricGold, darkWood, true);
    seatedSpots.push(pBench[1]);

    addZoneRing(group, -2.5, 2.4, 0x38bdf8);
    zones.push({
      x: -2.5,
      z: 2.4,
      radius: 2.4,
      action: 'ngwo_relax',
      label: 'Dip in Ngwo Waterfall (+55% Mood, +Health & +Energy)',
    });

    addZoneRing(group, pBench[0].x, pBench[0].z + 0.55, 0xf59e0b);
    zones.push({
      x: pBench[0].x,
      z: pBench[0].z + 0.55,
      radius: 2.0,
      action: 'sit_eat',
      label: 'Picnic at Ngwo Pine Table (+Hunger & Mood)',
    });

    addZoneRing(group, 4.5, -2.8, 0x10b981);
    zones.push({
      x: 4.5,
      z: -2.8,
      radius: 2.2,
      action: 'serve',
      label: 'Guide Tourists at Waterfall (+Naira)',
    });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, 5.4),
      counterPos: new THREE.Vector3(4.5, 0, -4.2),
      doorPos,
      seatedSpots,
      playerSitSpot: pBench[0],
      roomLight,
      waterfallMesh,
    };
  }

  if (id === 'owambe') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0x0f172a,
      0xfbbf24,
      0xea580c,
      'COAL CITY OWAMBE PARTY PAVILION',
      'DJ BOOTH • JOLLOF BUFFET • SPRAY NAIRA & DANCE',
      anisotropy,
    );
    const fanBlade = addCeilingFan(group);

    // DJ Booth at North end
    const booth = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.2, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.6 }),
    );
    booth.position.set(0, 0.6, -6.5);
    group.add(booth);
    addColliderBox(colliders, 0, -6.5, 4.2, 1.6);

    // Jollof Buffet Table on East side
    const buffet = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 0.9, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.5 }),
    );
    buffet.position.set(6.2, 0.45, 0);
    group.add(buffet);
    addColliderBox(colliders, 6.2, 0, 5.4, 1.8);

    // Gold High Table & Chairs in Center
    const hTable = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 0.85, 16),
      new THREE.MeshStandardMaterial({ color: 0xca8a04, metalness: 0.8, roughness: 0.2 }),
    );
    hTable.position.set(0, 0.425, 0);
    group.add(hTable);
    addColliderBox(colliders, 0, 0, 3.2, 3.2);

    addZoneRing(group, 0, 3.2, 0xf59e0b);
    zones.push({
      x: 0,
      z: 3.2,
      radius: 2.6,
      action: 'owambe_dance',
      label: 'Spray Naira & Dance at Owambe! (+35% Mood, +30% Social, +12 Fame · -₦500)',
    });

    addZoneRing(group, 6.2, -2.2, 0xea580c);
    zones.push({
      x: 6.2,
      z: -2.2,
      radius: 2.4,
      action: 'owambe_buffet',
      label: 'Eat Owambe Party Jollof & Asun (100% Hunger & Energy)',
    });

    addZoneRing(group, 0, -4.5, 0x10b981);
    zones.push({
      x: 0,
      z: -4.5,
      radius: 2.3,
      action: 'serve',
      label: 'Help Host Party Guests (+Naira)',
    });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, 5.4),
      counterPos: new THREE.Vector3(0, 0, -4.5),
      doorPos,
      seatedSpots,
      fanBlade,
      roomLight,
    };
  }

  if (id === 'stadium') {
    const { group, roomLight } = makeRoomShell(
      width,
      depth,
      0x1e293b,
      0x15803d,
      0xf8fafc,
      'NNAMDI AZIKIWE STADIUM PITCH',
      'ENUGU RANGERS FC • PENALTY SHOOTOUT • MATCHDAY',
      anisotropy,
    );

    // Pitch white lines
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const centerCircle = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.18, 28), lineMat);
    centerCircle.rotation.x = -Math.PI / 2;
    centerCircle.position.set(0, 0.03, 0);
    group.add(centerCircle);

    // Rangers Goalposts at North end
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.3 });
    [-2.4, 2.4].forEach((gx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), postMat);
      post.position.set(gx, 1.2, -6.5);
      group.add(post);
    });
    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.95, 8), postMat);
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.set(0, 2.4, -6.5);
    group.add(crossbar);

    // Grandstand Bleachers flanking the pitch
    [-9.2, 9.2].forEach((bx) => {
      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 2.2, 11.5),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 }),
      );
      stand.position.set(bx, 1.1, -0.5);
      group.add(stand);
      addColliderBox(colliders, bx, -0.5, 2.6, 11.5);
    });

    // Football at penalty spot
    const animatedActor = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }),
    );
    animatedActor.position.set(0, 0.28, -2.5);
    group.add(animatedActor);

    addZoneRing(group, 0, -1.6, 0xfacc15);
    zones.push({
      x: 0,
      z: -1.6,
      radius: 2.4,
      action: 'stadium_kick',
      label: 'Take Rangers Penalty Shootout! (+₦800 & +10 Fame)',
    });

    addZoneRing(group, 6.2, 2.8, 0x10b981);
    zones.push({
      x: 6.2,
      z: 2.8,
      radius: 2.3,
      action: 'serve',
      label: 'Sell Matchday Tickets (+Naira)',
    });

    return {
      group,
      zones,
      colliders,
      playerSpawn: new THREE.Vector3(0, 0, 5.4),
      counterPos: new THREE.Vector3(6.2, 0, 1.2),
      doorPos,
      seatedSpots,
      roomLight,
      animatedActor,
    };
  }

  // 042 FitLife Gym & Clinic Interior ('gym')
  const { group, roomLight } = makeRoomShell(
    width,
    depth,
    0xf8fafc,
    0x334155,
    0x10b981,
    '042 FITLIFE GYM & MEDICAL CLINIC',
    'WEIGHTS & TREADMILLS (+FITNESS) • CLINIC (+100% HEALTH)',
    anisotropy,
  );
  const fanBlade = addCeilingFan(group);

  // Gym Wing Left: Treadmills & Bench Press Rack
  [-7.2, -4.4].forEach((tx) => {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.24, 2.8), fabricSlate);
    deck.position.set(tx, 0.14, -4.5);
    group.add(deck);
    const consolePost = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.3), steelMat);
    consolePost.position.set(tx, 0.72, -5.7);
    group.add(consolePost);
    addColliderBox(colliders, tx, -4.5, 1.5, 2.9);
  });

  // Bench Press & Barbell
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.52, 2.4), fabricOrange);
  bench.position.set(-5.8, 0.26, 0.8);
  group.add(bench);
  addColliderBox(colliders, -5.8, 0.8, 1.2, 2.4);

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), steelMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(-5.8, 1.15, 0.1);
  group.add(bar);

  // Hanging Red Punching Bag
  const bag = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 1.4, 12),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 }),
  );
  bag.position.set(-8.2, 1.85, 2.8);
  group.add(bag);

  // Medical Clinic Wing Right: Exam Bed & Doctor Desk
  const examBed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 3.8), whiteMat);
  examBed.position.set(7.4, 0.35, -4.2);
  group.add(examBed);
  addColliderBox(colliders, 7.4, -4.2, 2.2, 3.8);

  addOfficeDesk(group, colliders, 5.2, 1.8, lightTable, fabricGreen, steelMat);

  addZoneRing(group, -5.8, -1.8, 0xfacc15);
  zones.push({
    x: -5.8,
    z: -1.8,
    radius: 2.5,
    action: 'workout',
    label: 'Work Out at Gym (+15 Fitness, +Mood, -18% Energy)',
  });

  addZoneRing(group, 6.2, -1.5, 0xef4444);
  zones.push({
    x: 6.2,
    z: -1.5,
    radius: 2.5,
    action: 'clinic',
    label: 'Doctor Health Checkup (100% Health · ₦400)',
  });

  addZoneRing(group, 1.2, -3.5, 0x10b981);
  zones.push({
    x: 1.2,
    z: -3.5,
    radius: 2.2,
    action: 'serve',
    label: 'Assist Gym / Clinic Member (+Naira)',
  });

  return {
    group,
    zones,
    colliders,
    playerSpawn: new THREE.Vector3(0, 0, 5.4),
    counterPos: new THREE.Vector3(1.2, 0, -2.0),
    doorPos,
    seatedSpots,
    fanBlade,
    roomLight,
  };
}
