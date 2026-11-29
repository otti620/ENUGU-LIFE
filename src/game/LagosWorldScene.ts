import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { lagosAudio } from '../audio/lagosAudio';
import {
  CameraMode,
  CharacterStyle,
  ClockState,
  DAY_NAMES,
  ENUGU_CROSS_AVENUES,
  ENUGU_LANDMARKS,
  ENUGU_RANDOM_EVENTS,
  ENUGU_VENUES,
  FurnitureId,
  GamePhase,
  GpsTarget,
  HOUSE_STAGES,
  HudSnapshot,
  InteriorId,
  InteriorPrompt,
  JobId,
  Landmark,
  MiniGameKind,
  MissionState,
  NPC_CONTACTS,
  PhoneAppId,
  RandomEventSpec,
  RelationshipState,
  StreetPrompt,
  TimeOfDay,
  UpgradeLevels,
  VEHICLE_SPECS,
  VehicleId,
  VenueId,
  VenueSpot,
  WeatherMode,
  getEnuguRank,
} from '../types/game';
import {
  InteriorBuildResult,
  createInteriorStage,
} from './interiorModels';
import {
  CharacterRig,
  VehicleRig,
  createBankBuilding,
  createBuildingGroup,
  createBusStopShelter,
  createCollectibleMesh,
  createFrscCheckpoint,
  createFuelStation,
  createGovernmentHouse,
  createGymClinicBuilding,
  createHotelBuilding,
  createMarketStall,
  createMechanicBay,
  createNgwoWaterfallPark,
  createOgbeteMarketHall,
  createOkparaMonument,
  createOpenBarLounge,
  createOtigbaMonument,
  createOverheadGantry,
  createPassengerMesh,
  createPedestrianMesh,
  createPlayerCharacter,
  createPlayerHouse,
  createPlayerVehicle,
  createPolicePatrolMesh,
  createPoloParkMall,
  createRestaurantBuilding,
  createRoundaboutMonument,
  createSightseeingOverlook,
  createStadium,
  createTrafficVehicle,
  createUnecCampusGate,
} from './models';
import {
  createContactShadowTexture,
  createRedEarthTexture,
  createRoadTexture,
  createSidewalkTexture,
} from './textures';

// Pre-allocated scratch math objects (zero GC in render loop)
const _camTargetPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();

interface TrafficActor {
  mesh: THREE.Group;
  axis: 'x' | 'z';
  x: number;
  z: number;
  dir: 1 | -1;
  baseSpeed: number;
  currentSpeed: number;
  halfLen: number;
  swerveOffset: number;
  swerveTimer: number;
}

interface PedestrianActor {
  rig: CharacterRig;
  x: number;
  z: number;
  dir: 1 | -1;
  speed: number;
  phaseOffset: number;
  reactTimer: number;
}

interface StreetNeighborActor {
  rig: CharacterRig;
  npcId: string;
  name: string;
  isHawker: boolean;
  x: number;
  z: number;
  minX: number;
  maxX: number;
  dir: 1 | -1;
  speed: number;
  phaseOffset: number;
}

interface PolicePatrolActor {
  mesh: THREE.Group;
  x: number;
  z: number;
  dir: 1 | -1;
  speed: number;
  cooldown: number;
  beaconRed: THREE.MeshStandardMaterial;
  beaconBlue: THREE.MeshStandardMaterial;
}

interface CollectibleActor {
  mesh: THREE.Group;
  kind: 'naira' | 'fuel' | 'okpa';
  x: number;
  z: number;
  active: boolean;
  respawnTimer: number;
}

interface PotholeHazard {
  x: number;
  z: number;
  radius: number;
  cooldown: number;
}

interface FrscZone {
  x: number;
  cooldown: number;
}

interface FoodStallZone {
  x: number;
  z: number;
  name: string;
  cooldown: number;
}

interface ServiceBayZone {
  x: number;
  z: number;
  kind: 'fuel' | 'mechanic';
  cooldown: number;
}

interface InteriorCustomer {
  rig: CharacterRig;
  state: 'entering' | 'waiting' | 'served';
  slotIndex: number;
  x: number;
  z: number;
  name: string;
  phaseOffset: number;
}

const INTERIOR_ORIGIN = new THREE.Vector3(0, 0, 260);
const INTERIOR_CUSTOMER_NAMES = [
  'Chisom (Ogui Rd)',
  'Ikenna (New Haven)',
  'Nkechi (GRA)',
  'Emeka (Ogbete)',
  'Uju (UNEC)',
  'Chukwuma (Abakpa)',
  'Amaka (Independence Layout)',
  'Kelechi (Coal Camp)',
];

export interface VirtualInputState {
  throttle: number;
  steer: number;
  boost: boolean;
}

const PASSENGER_NAMES = [
  'Chinedu (Ogbete Trader)',
  'Adaeze (UNEC Student)',
  'Nnamdi (New Haven)',
  'Ngozi (GRA Executive)',
  'Ifeanyi (Tech Hub)',
  'Uche (Abakpa Express)',
  'Chisom (Ogui Road)',
  'Obinna (Coal Camp)',
];

const AMBIENT_CHATTER = [
  '042 Live: Fresh Okpa & chilled Zobo steaming along Ogui Road!',
  'Coal City FM: Smooth traffic moving past Okpara Square right now.',
  'Street Vibe: Keke riders calling "Ogbete! Holy Ghost! Enter with change!"',
  '042 Live: Cool breeze rolling down from Udi Hills & Milliken Hill.',
  'Street Vibe: Students heading toward UNEC Main Gate for afternoon lectures.',
  'Coal City FM: FRSC speed check active near Okpara Square & New Haven.',
];

const TIME_PRESETS: Record<
  TimeOfDay,
  {
    skyHex: number;
    sunHex: number;
    sunIntensity: number;
    sunPos: [number, number, number];
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    fogDensity: number;
    headlightsOn: boolean;
  }
> = {
  morning: {
    skyHex: 0x8bc8eb,
    sunHex: 0xfff3d6,
    sunIntensity: 2.15,
    sunPos: [55, 78, 42],
    hemiSky: 0x93c5fd,
    hemiGround: 0x854d27,
    hemiIntensity: 0.78,
    fogDensity: 0.0033,
    headlightsOn: false,
  },
  golden: {
    skyHex: 0xe3945d,
    sunHex: 0xffb35c,
    sunIntensity: 2.35,
    sunPos: [-95, 28, 35],
    hemiSky: 0xfdba74,
    hemiGround: 0x432918,
    hemiIntensity: 0.68,
    fogDensity: 0.004,
    headlightsOn: true,
  },
  night: {
    skyHex: 0x0b1325,
    sunHex: 0x93c5fd,
    sunIntensity: 0.58,
    sunPos: [30, 65, -45],
    hemiSky: 0x1e3a8a,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.52,
    fogDensity: 0.0046,
    headlightsOn: true,
  },
};

export class LagosWorldScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  // Lighting & Atmosphere
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private fog!: THREE.FogExp2;
  private lampMat!: THREE.MeshStandardMaterial;
  private roadMat!: THREE.MeshStandardMaterial;
  private rainPoints!: THREE.Points;
  private rainPositions!: Float32Array;
  private weatherMode: WeatherMode = 'clear';

  // Textures & environment
  private shadowTex!: THREE.CanvasTexture;
  private anisotropy = 1;
  private envMap!: THREE.Texture;

  // Player state (starts on foot as an Independent Citizen outside GRA Home)
  private vehicleRig!: VehicleRig;
  private charRig!: CharacterRig;
  private guideArrow!: THREE.Group;
  private activeVehicle: VehicleId = 'sedan';
  private upgrades: UpgradeLevels = { engine: 0, suspension: 0, tank: 0 };

  private vehiclePos = new THREE.Vector3(78, 0, -11.5);
  private vehicleHeading = Math.PI / 2;
  private vehicleSpeed = 0;
  private playerPos = new THREE.Vector3(85, 0, -17.5);
  private playerHeading = Math.PI;
  private isOnFoot = true;
  private isSitting = false;

  // Game & mission state
  private phase: GamePhase = 'title';
  private cameraMode: CameraMode = 'chase';
  private timeOfDay: TimeOfDay = 'morning';
  private naira = 2500;
  private bankBalance = 1500;
  private totalEarned = 2500;
  private completedTrips = 0;
  private hull = 100;
  private fuel = 100;
  private hunger = 88;
  private energy = 100;
  private hygiene = 92;
  private mood = 85;
  private fitness = 60;
  private health = 100;
  private fame = 10;
  private activeJob: JobId = 'citizen';
  private houseStage = 0;
  private hasPermit = false;
  private vipTripsRemaining = 0;
  private fuelRescueTimer = 0;
  private combo = 1;
  private hustleActive = false;
  private mission: MissionState | null = null;
  private gpsTarget: GpsTarget | null = null;
  private toastMessage: string | null = null;
  private toastTone: 'gold' | 'emerald' | 'rose' = 'gold';
  private toastTimer = 0;
  private bankAlert: string | null = null;
  private bankAlertTimer = 0;
  private liveChatter = AMBIENT_CHATTER[0];
  private chatterTimer = 8;
  private shakeIntensity = 0;

  // Lagos Life features: Character look, Furniture, Live Clock & EEDC/Generator
  private characterStyle: CharacterStyle = {
    name: 'Chidi',
    skinHex: 0x5c3a21,
    hairStyle: 'fade',
    outfitStyle: 'emerald_tee',
    hatStyle: 'none',
    aspiration: 'landlord',
  };
  private ownedFurniture: FurnitureId[] = [];
  private relationship: RelationshipState = {
    partnerId: null,
    stage: 'single',
    datesCompleted: 0,
    lastSpouseBonusDay: 0,
  };
  private dayNumber = 1;
  private hour = 8;
  private minute = 30;
  private clockAccum = 0;
  private eedcGridOn = true;
  private eedcTimer = 42;
  private generatorOn = false;
  private generatorFuel = 80;
  private tvOn = true;
  private eventTimer = 55;

  // World entities
  private traffic: TrafficActor[] = [];
  private policePatrols: PolicePatrolActor[] = [];
  private pedestrians: PedestrianActor[] = [];
  private streetNeighbors: StreetNeighborActor[] = [];
  private streetPrompt: StreetPrompt | null = null;
  private collectibles: CollectibleActor[] = [];
  private potholes: PotholeHazard[] = [];
  private frscZones: FrscZone[] = [];
  private foodStalls: FoodStallZone[] = [];
  private serviceBays: ServiceBayZone[] = [];
  private playerHouseGroup!: THREE.Group;
  private poloParkWheel?: THREE.Object3D;
  private ngwoExtWaterfall?: THREE.Object3D;
  private beaconGroup!: THREE.Group;
  private beaconRing!: THREE.Mesh;
  private beaconBeam!: THREE.Mesh;
  private waitingPassenger!: THREE.Group;

  // Walkable 3D Interiors & Live Customer Service
  private insideVenue: InteriorId | null = null;
  private customersServed = 0;
  private interiorStage: InteriorBuildResult | null = null;
  private interiorCustomers: InteriorCustomer[] = [];
  private seatedNpcs: CharacterRig[] = [];
  private spouseRig: CharacterRig | null = null;
  private interiorPrompt: InteriorPrompt | null = null;
  private savedExteriorVehiclePos = new THREE.Vector3();
  private savedExteriorPlayerPos = new THREE.Vector3();
  private savedExteriorHeading = 0;
  private savedExteriorOnFoot = true;

  // Input & callbacks
  private keys: Record<string, boolean> = {};
  private virtualInput: VirtualInputState = { throttle: 0, steer: 0, boost: false };
  private onHudUpdate: (hud: HudSnapshot) => void;
  private onMissionCash?: (
    earned: number,
    totalTrips: number,
    meta?: { bankDividend?: number; usedVip?: boolean; fameGain?: number },
  ) => void;
  private onVenueInteract?: (venueId: VenueId) => void;
  private onCustomerServed?: (reward: number, customersServed: number, message: string) => void;
  private onOpenPhoneApp?: (app: PhoneAppId) => void;
  private onRandomEvent?: (ev: RandomEventSpec) => void;
  private onDayAdvance?: (dayNumber: number) => void;
  private onHourAdvance?: () => void;
  private onTriggerMiniGame?: (kind: MiniGameKind) => void;
  private onStreetInteract?: (prompt: StreetPrompt) => void;
  private onPoliceStop?: () => void;
  private onClinicHeal?: () => void;
  private onSpouseBond?: () => void;
  private hudEmitAccum = 0;
  private contextLost = false;

  constructor(
    container: HTMLElement,
    initialVehicle: VehicleId,
    initialNaira: number,
    initialBankBalance: number,
    initialTotalEarned: number,
    initialTrips: number,
    initialCustomersServed: number,
    initialFame: number,
    initialHouseStage: number,
    initialJob: JobId,
    initialHasPermit: boolean,
    initialVipTrips: number,
    initialUpgrades: UpgradeLevels,
    onHudUpdate: (hud: HudSnapshot) => void,
    onMissionCash?: (
      earned: number,
      totalTrips: number,
      meta?: { bankDividend?: number; usedVip?: boolean; fameGain?: number },
    ) => void,
    onVenueInteract?: (venueId: VenueId) => void,
    onCustomerServed?: (reward: number, customersServed: number, message: string) => void,
    extraConfig?: {
      character?: CharacterStyle;
      ownedFurniture?: FurnitureId[];
      dayNumber?: number;
      generatorFuel?: number;
      fitness?: number;
      health?: number;
      relationship?: RelationshipState;
      onOpenPhoneApp?: (app: PhoneAppId) => void;
      onRandomEvent?: (ev: RandomEventSpec) => void;
      onDayAdvance?: (dayNumber: number) => void;
      onHourAdvance?: () => void;
      onTriggerMiniGame?: (kind: MiniGameKind) => void;
      onStreetInteract?: (prompt: StreetPrompt) => void;
      onPoliceStop?: () => void;
      onClinicHeal?: () => void;
      onSpouseBond?: () => void;
    },
  ) {
    this.container = container;
    this.activeVehicle = initialVehicle;
    this.naira = initialNaira;
    this.bankBalance = initialBankBalance;
    this.totalEarned = initialTotalEarned;
    this.completedTrips = initialTrips;
    this.customersServed = initialCustomersServed;
    this.fame = initialFame;
    this.houseStage = initialHouseStage;
    this.activeJob = initialJob;
    this.hasPermit = initialHasPermit;
    this.vipTripsRemaining = initialVipTrips;
    this.upgrades = { ...initialUpgrades };
    this.onHudUpdate = onHudUpdate;
    this.onMissionCash = onMissionCash;
    this.onVenueInteract = onVenueInteract;
    this.onCustomerServed = onCustomerServed;
    if (extraConfig) {
      if (extraConfig.character) this.characterStyle = { ...extraConfig.character };
      if (extraConfig.ownedFurniture) this.ownedFurniture = [...extraConfig.ownedFurniture];
      if (typeof extraConfig.dayNumber === 'number') this.dayNumber = extraConfig.dayNumber;
      if (typeof extraConfig.generatorFuel === 'number') this.generatorFuel = extraConfig.generatorFuel;
      if (typeof extraConfig.fitness === 'number') this.fitness = extraConfig.fitness;
      if (typeof extraConfig.health === 'number') this.health = extraConfig.health;
      if (extraConfig.relationship) this.relationship = { ...extraConfig.relationship };
      this.onOpenPhoneApp = extraConfig.onOpenPhoneApp;
      this.onRandomEvent = extraConfig.onRandomEvent;
      this.onDayAdvance = extraConfig.onDayAdvance;
      this.onHourAdvance = extraConfig.onHourAdvance;
      this.onTriggerMiniGame = extraConfig.onTriggerMiniGame;
      this.onStreetInteract = extraConfig.onStreetInteract;
      this.onPoliceStop = extraConfig.onPoliceStop;
      this.onClinicHeal = extraConfig.onClinicHeal;
      this.onSpouseBond = extraConfig.onSpouseBond;
    }

    this.isSoftwareGl = this.detectSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.anisotropy = this.renderer.capabilities.getMaxAnisotropy();

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const aspect =
      (container.clientWidth || window.innerWidth) /
      (container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.3, 450);
    this.camera.position.set(85, 5.2, -5.5);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMap;
    pmremGenerator.dispose();

    this.shadowTex = createContactShadowTexture();

    this.setupLighting();
    this.buildEnuguEnvironment();
    this.buildRainSystem();
    this.spawnPlayerActors();
    this.spawnTraffic();
    this.spawnPedestrians();
    this.spawnCollectiblesAndHazards();
    this.buildMissionBeacon();
    this.updateBeaconAppearance();
    this.applyTimeOfDay(this.timeOfDay);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitHud();
    this.startLoop();
  }

  private detectSoftwareWebGL(): boolean {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  }

  private setupLighting() {
    const preset = TIME_PRESETS.morning;
    this.scene.background = new THREE.Color(preset.skyHex);
    this.fog = new THREE.FogExp2(preset.skyHex, preset.fogDensity);
    this.scene.fog = this.fog;

    this.hemiLight = new THREE.HemisphereLight(
      preset.hemiSky,
      preset.hemiGround,
      preset.hemiIntensity,
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(preset.sunHex, preset.sunIntensity);
    this.sunLight.position.set(...preset.sunPos);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    const d = 55;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 200;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0xfde68a, 0.42);
    this.rimLight.position.set(-40, 30, -60);
    this.scene.add(this.rimLight);
  }

  private buildEnuguEnvironment() {
    // 1. Enugu Red Laterite & Lush Green Ground
    const earthTex = createRedEarthTexture(this.anisotropy);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1100, 720),
      new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.94 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.06;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Rolling Udi Hills / Milliken Hill Escarpment along Northern Horizon (Z: -86..-215)
    const hillGeo = new THREE.ConeGeometry(1, 1, 9);
    hillGeo.translate(0, 0.5, 0);
    const hillMat = new THREE.MeshStandardMaterial({
      color: 0x2f6b3b,
      roughness: 0.92,
      metalness: 0.02,
    });
    const hillCount = 34;
    const udiHills = new THREE.InstancedMesh(hillGeo, hillMat, hillCount);
    for (let i = 0; i < hillCount; i++) {
      const hx = -260 + i * 16;
      const hz = -92 - (i % 4) * 28;
      const radius = 26 + (i % 5) * 9;
      const height = 18 + ((i * 13) % 26);
      _dummy.position.set(hx, -0.5, hz);
      _dummy.rotation.set(0, i * 0.7, 0);
      _dummy.scale.set(radius, height, radius * 0.8);
      _dummy.updateMatrix();
      udiHills.setMatrixAt(i, _dummy.matrix);

      _tmpColor.setHSL(0.32 + (i % 3) * 0.025, 0.45, 0.24 + (i % 4) * 0.035);
      udiHills.setColorAt(i, _tmpColor);
    }
    udiHills.instanceMatrix.needsUpdate = true;
    if (udiHills.instanceColor) udiHills.instanceColor.needsUpdate = true;
    udiHills.computeBoundingSphere();
    this.scene.add(udiHills);

    // 3. Interconnected 3-Tier Enugu Road Network (Central Boulevard + North Udi Bypass + South Coal Camp Bypass + 5 Cross-Avenues)
    const roadTex = createRoadTexture(this.anisotropy);
    this.roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.82,
      metalness: 0.04,
    });
    const highway = new THREE.Mesh(new THREE.PlaneGeometry(480, 24), this.roadMat);
    highway.rotation.x = -Math.PI / 2;
    highway.position.y = 0.01;
    highway.receiveShadow = true;
    this.scene.add(highway);

    const bypassMat = new THREE.MeshStandardMaterial({
      color: 0x262c36,
      roughness: 0.84,
      metalness: 0.04,
    });
    const laneLineMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    // North Udi Bypass (Z = -52) & South Coal Camp Bypass (Z = +52)
    [-52, 52].forEach((bz) => {
      const bypass = new THREE.Mesh(new THREE.PlaneGeometry(444, 14), bypassMat);
      bypass.rotation.x = -Math.PI / 2;
      bypass.position.set(0, 0.011, bz);
      bypass.receiveShadow = true;
      this.scene.add(bypass);

      for (let dx = -205; dx <= 205; dx += 12) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 0.28), laneLineMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(dx, 0.018, bz);
        this.scene.add(dash);
      }
    });

    // 5 North-South Cross Avenues linking all 3 East-West Highways seamlessly
    ENUGU_CROSS_AVENUES.forEach((ax) => {
      const cross = new THREE.Mesh(new THREE.PlaneGeometry(12, 118), bypassMat);
      cross.rotation.x = -Math.PI / 2;
      cross.position.set(ax, 0.012, 0);
      cross.receiveShadow = true;
      this.scene.add(cross);

      for (let dz = -46; dz <= 46; dz += 10) {
        if (Math.abs(dz) < 13) continue;
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 5.2), laneLineMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(ax, 0.019, dz);
        this.scene.add(dash);
      }
    });

    // West Abakpa & East GRA Roundabout Islands at X = -205 and X = +205
    [-205, 205].forEach((rx) => {
      const apron = new THREE.Mesh(new THREE.CircleGeometry(15.5, 28), bypassMat);
      apron.rotation.x = -Math.PI / 2;
      apron.position.set(rx, 0.015, 0);
      apron.receiveShadow = true;
      this.scene.add(apron);

      const island = createRoundaboutMonument();
      island.position.set(rx, 0, 0);
      this.scene.add(island);
    });

    // 4. Sidewalks & Zebra Crossings (with clean gaps at cross-avenues)
    const swTex = createSidewalkTexture(this.anisotropy);
    const swMat = new THREE.MeshStandardMaterial({ map: swTex, roughness: 0.88 });
    [-18.5, 18.5].forEach((sz) => {
      const walk = new THREE.Mesh(new THREE.PlaneGeometry(480, 13), swMat);
      walk.rotation.x = -Math.PI / 2;
      walk.position.set(0, 0.008, sz);
      walk.receiveShadow = true;
      this.scene.add(walk);
    });

    const zebraMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.75,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    [-115, 45, 145].forEach((zx) => {
      for (let s = -9; s <= 9; s += 2.2) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.9), zebraMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(zx, 0.024, s);
        this.scene.add(stripe);
      }
    });

    // 5. Overhead Coal City Express Gantries
    [-85, 35, 155].forEach((gx) => {
      const gantry = createOverheadGantry(this.anisotropy);
      gantry.position.set(gx, 0, 0);
      this.scene.add(gantry);
    });

    // 6. Okpara Square Monument Obelisk
    const monument = createOkparaMonument();
    monument.position.set(45, 0, -28);
    this.scene.add(monument);

    // 7. Landmark Bus Stops
    ENUGU_LANDMARKS.forEach((lm) => {
      if (Math.abs(lm.z) > 25) return;
      const shelter = createBusStopShelter(this.anisotropy, lm.name);
      const zSide = lm.z < 0 ? -21.5 : 21.5;
      shelter.position.set(lm.x, 0, zSide);
      if (lm.z < 0) shelter.rotation.y = Math.PI;
      this.scene.add(shelter);
    });

    // 8. Ogbete / New Haven / Bypass Okpa & Abacha Food Stalls (Interactive energy + mood recharge!)
    const stalls: { x: number; z: number; title: string; color: number }[] = [
      { x: -135, z: 22.5, title: 'MAMA NGOZI OKPA', color: 0xea580c },
      { x: 18, z: -22.5, title: 'ABACHA & PALMIE', color: 0x16a34a },
      { x: 125, z: -22.5, title: 'NEW HAVEN SUYA', color: 0xdc2626 },
      { x: -140, z: -61.5, title: 'UDI RIDGE GRILL', color: 0xd97706 },
      { x: 135, z: 61.5, title: 'COAL CAMP OKPA', color: 0x15803d },
    ];
    stalls.forEach((s) => {
      const stall = createMarketStall(this.anisotropy, s.title, s.color);
      stall.position.set(s.x, 0, s.z);
      if (s.z < 0) stall.rotation.y = Math.PI;
      this.scene.add(stall);
      const zoneZ = Math.abs(s.z) > 40 ? (s.z > 0 ? 54 : -54) : s.z > 0 ? 15.5 : -15.5;
      this.foodStalls.push({ x: s.x, z: zoneZ, name: s.title, cooldown: 0 });
    });

    // 8B. Drive-Through Roadside NNPC Fuel Station & Coal Camp Mechanic Bay (Never-ending support!)
    const fuelStation = createFuelStation(this.anisotropy);
    fuelStation.position.set(-58, 0, 64);
    this.scene.add(fuelStation);
    this.serviceBays.push({ x: -58, z: 54, kind: 'fuel', cooldown: 0 });

    const mechanicBay = createMechanicBay(this.anisotropy);
    mechanicBay.position.set(24, 0, -64);
    this.scene.add(mechanicBay);
    this.serviceBays.push({ x: 24, z: -54, kind: 'mechanic', cooldown: 0 });

    const serviceRingGeo = new THREE.RingGeometry(2.5, 3.1, 24);
    const fuelRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const mechRingMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    this.serviceBays.forEach((b) => {
      const ring = new THREE.Mesh(serviceRingGeo, b.kind === 'fuel' ? fuelRingMat : mechRingMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(b.x, 0.05, b.z);
      this.scene.add(ring);
    });

    // 9. FRSC Speed Checkpoints
    [-38, 118].forEach((fx) => {
      const cp = createFrscCheckpoint(this.anisotropy);
      cp.position.set(fx, 0, 0);
      this.scene.add(cp);
      this.frscZones.push({ x: fx, cooldown: 0 });
    });

    // 9B. Signature Interactive Enugu Venues
    const bankMesh = createBankBuilding(this.anisotropy);
    bankMesh.position.set(-75, 0, 31);
    this.scene.add(bankMesh);

    const govHouse = createGovernmentHouse(this.anisotropy);
    govHouse.position.set(5, 0, -32);
    this.scene.add(govHouse);

    const openBar = createOpenBarLounge(this.anisotropy);
    openBar.position.set(138, 0, 30);
    this.scene.add(openBar);

    const restaurant = createRestaurantBuilding(this.anisotropy);
    restaurant.position.set(36, 0, 32);
    this.scene.add(restaurant);

    const hotel = createHotelBuilding(this.anisotropy);
    hotel.position.set(175, 0, -32);
    this.scene.add(hotel);

    const overlook = createSightseeingOverlook(this.anisotropy);
    overlook.position.set(-145, 0, -29);
    this.scene.add(overlook);

    this.playerHouseGroup = createPlayerHouse(this.houseStage, this.anisotropy);
    this.playerHouseGroup.position.set(85, 0, -32);
    this.scene.add(this.playerHouseGroup);

    // 9C. Authentic Enugu Cultural & Commercial Landmarks
    const stadium = createStadium(this.anisotropy);
    stadium.position.set(-15, 0, 32);
    this.scene.add(stadium);

    const poloPark = createPoloParkMall(this.anisotropy);
    poloPark.position.set(185, 0, 32);
    this.poloParkWheel = poloPark.userData.ferrisWheel as THREE.Object3D | undefined;
    this.scene.add(poloPark);

    const otigba = createOtigbaMonument();
    otigba.position.set(64, 0, 25);
    this.scene.add(otigba);

    // 9D. New Walkable Enugu Districts (Ogbete Market, UNEC Campus, Ngwo Waterfall, FitLife Gym & Clinic)
    const ogbeteHall = createOgbeteMarketHall(this.anisotropy);
    ogbeteHall.position.set(-115, 0, 32);
    this.scene.add(ogbeteHall);

    const unecGate = createUnecCampusGate(this.anisotropy);
    unecGate.position.set(95, 0, 32);
    this.scene.add(unecGate);

    const ngwoPark = createNgwoWaterfallPark(this.anisotropy);
    ngwoPark.position.set(-55, 0, -64);
    this.ngwoExtWaterfall = ngwoPark.userData.waterfall as THREE.Object3D | undefined;
    this.scene.add(ngwoPark);

    const gymClinic = createGymClinicBuilding(this.anisotropy);
    gymClinic.position.set(112, 0, -32);
    this.scene.add(gymClinic);

    const venueRingGeo = new THREE.RingGeometry(2.1, 2.65, 24);
    const venueRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    ENUGU_VENUES.forEach((v) => {
      const ring = new THREE.Mesh(venueRingGeo, venueRingMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(v.x, 0.05, v.z);
      this.scene.add(ring);
    });

    const nearCrossAve = (x: number) => ENUGU_CROSS_AVENUES.some((ax) => Math.abs(x - ax) < 15);

    // 10. Bustling Enugu City Plazas & Shops along South Side (skipping Bank, Restaurant, Open Bar, Stadium, Polo Park, Ogbete, UNEC, and cross-avenues)
    const wallColors = ['#e09f67', '#e2e8f0', '#d6d3d1', '#facc15', '#d97706', '#cbd5e1'];
    const accentColors = ['#15803d', '#0f766e', '#b91c1c', '#1d4ed8', '#334155'];
    const billboards: [string, string][] = [
      ['042 COAL CITY LIVE', 'OGBETE • OKPARA SQ • UNEC'],
      ['FRESH ENUGU OKPA', 'HOT FROM OGBETE MARKET'],
      ['UDI HILLS VISTA', 'DRIVE SAFE • KEEP 042 CLEAN'],
    ];
    for (let bx = -190; bx <= 190; bx += 22) {
      if (
        Math.abs(bx - -75) < 16 ||
        Math.abs(bx - -115) < 18 ||
        Math.abs(bx - 36) < 18 ||
        Math.abs(bx - 95) < 18 ||
        Math.abs(bx - 138) < 16 ||
        Math.abs(bx - -15) < 18 ||
        Math.abs(bx - 185) < 22 ||
        nearCrossAve(bx)
      ) {
        continue;
      }
      const w = 13 + ((Math.abs(bx) * 7) % 6);
      const h = 11 + ((Math.abs(bx) * 13) % 16);
      const d = 12 + ((Math.abs(bx) * 5) % 5);
      const wall = wallColors[Math.abs(bx) % wallColors.length];
      const accent = accentColors[Math.abs(bx + 3) % accentColors.length];
      const bb = bx % 44 === 0 ? billboards[Math.abs(bx / 44) % billboards.length] : undefined;
      const bldg = createBuildingGroup(this.anisotropy, w, h, d, wall, accent, bb);
      bldg.position.set(bx, 0, 32 + (Math.abs(bx) % 6));
      this.scene.add(bldg);
    }

    // Scattered hillside villas along North edge (skipping venues and cross-avenues)
    for (let nx = -185; nx <= 185; nx += 44) {
      if (
        nearCrossAve(nx) ||
        Math.abs(nx - 45) < 22 ||
        Math.abs(nx - 5) < 20 ||
        Math.abs(nx - 85) < 18 ||
        Math.abs(nx - 112) < 18 ||
        Math.abs(nx - 175) < 22 ||
        Math.abs(nx - -145) < 16
      ) {
        continue;
      }
      const villa = createBuildingGroup(this.anisotropy, 14, 10 + (Math.abs(nx) % 9), 11, '#f1f5f9', '#15803d');
      villa.position.set(nx, 0, -34);
      this.scene.add(villa);
    }

    // 11. Instanced Royal Palm Trees (skipping cross-avenue intersections)
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.28, 6.2, 7);
    trunkGeo.translate(0, 3.1, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.92 });
    const crownGeo = new THREE.ConeGeometry(2.4, 2.2, 7);
    crownGeo.translate(0, 6.5, 0);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });

    const palmCoords: [number, number][] = [];
    for (let i = 0; i < 46; i++) {
      const px = -215 + i * 9.5;
      if (nearCrossAve(px)) continue;
      const pz = i % 2 === 0 ? -24.5 : 24.5;
      palmCoords.push([px, pz]);
    }
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmCoords.length);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, palmCoords.length);
    trunks.castShadow = true;
    crowns.castShadow = true;

    palmCoords.forEach(([px, pz], i) => {
      const scale = 0.85 + (i % 5) * 0.08;
      _dummy.position.set(px, 0, pz);
      _dummy.rotation.set(0, i * 1.1, (i % 3 - 1) * 0.05);
      _dummy.scale.set(scale, scale, scale);
      _dummy.updateMatrix();
      trunks.setMatrixAt(i, _dummy.matrix);
      crowns.setMatrixAt(i, _dummy.matrix);

      _tmpColor.setHSL(0.32 + (i % 4) * 0.02, 0.65, 0.28 + (i % 3) * 0.04);
      crowns.setColorAt(i, _tmpColor);
    });
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    crowns.computeBoundingSphere();
    this.scene.add(trunks, crowns);

    // 12. Instanced Solar Streetlamps (skipping cross-avenues)
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.12, 6.4, 8);
    poleGeo.translate(0, 3.2, 0);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.7 });
    const bulbGeo = new THREE.BoxGeometry(0.9, 0.16, 0.45);
    bulbGeo.translate(0, 6.45, 0);
    this.lampMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfde047,
      emissiveIntensity: 0.2,
      roughness: 0.2,
    });

    const lampCoords: [number, number][] = [];
    for (let i = 0; i < 34; i++) {
      const lx = -196 + i * 12.2;
      if (nearCrossAve(lx)) continue;
      const lz = i % 2 === 0 ? -13.2 : 13.2;
      lampCoords.push([lx, lz]);
    }
    const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampCoords.length);
    const bulbs = new THREE.InstancedMesh(bulbGeo, this.lampMat, lampCoords.length);
    lampCoords.forEach(([lx, lz], i) => {
      _dummy.position.set(lx, 0, lz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      poles.setMatrixAt(i, _dummy.matrix);
      bulbs.setMatrixAt(i, _dummy.matrix);
    });
    poles.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    poles.computeBoundingSphere();
    bulbs.computeBoundingSphere();
    this.scene.add(poles, bulbs);
  }

  private buildRainSystem() {
    const count = 850;
    this.rainPositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.rainPositions[i * 3] = (Math.random() - 0.5) * 90;
      this.rainPositions[i * 3 + 1] = Math.random() * 28;
      this.rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 65;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.24,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.rainPoints.frustumCulled = false;
    this.scene.add(this.rainPoints);
  }

  private spawnPlayerActors() {
    this.vehicleRig = createPlayerVehicle(this.activeVehicle, this.anisotropy, this.shadowTex);
    this.vehicleRig.group.position.copy(this.vehiclePos);
    this.vehicleRig.group.rotation.y = this.vehicleHeading;
    this.scene.add(this.vehicleRig.group);

    this.charRig = createPlayerCharacter(this.shadowTex, this.characterStyle);
    this.charRig.group.visible = this.isOnFoot;
    this.charRig.group.position.copy(this.playerPos);
    this.charRig.group.rotation.y = this.playerHeading;
    this.scene.add(this.charRig.group);

    this.guideArrow = new THREE.Group();
    const arrowMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 10), arrowMat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.z = -0.35;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.45), arrowMat);
    tail.position.z = 0.2;
    this.guideArrow.add(cone, tail);
    this.guideArrow.position.set(0, 3.1, 0);
    this.scene.add(this.guideArrow);
  }

  private spawnTraffic() {
    const laneConfigs: { z: number; dir: 1 | -1; speed: number }[] = [
      { z: 8.5, dir: 1, speed: 12.2 },
      { z: 3.5, dir: 1, speed: 16.5 },
      { z: -3.5, dir: -1, speed: 16.5 },
      { z: -8.5, dir: -1, speed: 12.0 },
      { z: -48.5, dir: 1, speed: 14.0 },
      { z: -55.5, dir: -1, speed: 14.0 },
      { z: 48.5, dir: -1, speed: 14.0 },
      { z: 55.5, dir: 1, speed: 14.0 },
    ];
    const kinds: ('shuttle' | 'keke' | 'sedan' | 'suv')[] = [
      'keke',
      'shuttle',
      'sedan',
      'keke',
      'suv',
      'shuttle',
    ];

    for (let i = 0; i < 28; i++) {
      const lane = laneConfigs[i % laneConfigs.length];
      const kind = kinds[i % kinds.length];
      const mesh = createTrafficVehicle(kind, this.anisotropy, this.shadowTex);
      const x = -200 + ((i * 21 + ((i * 7) % 8)) % 400);
      mesh.position.set(x, 0, lane.z);
      mesh.rotation.y = lane.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      this.scene.add(mesh);

      this.traffic.push({
        mesh,
        axis: 'x',
        x,
        z: lane.z,
        dir: lane.dir,
        baseSpeed: lane.speed + (i % 3) * 1.3,
        currentSpeed: lane.speed,
        halfLen: kind === 'keke' ? 1.6 : 2.4,
        swerveOffset: 0,
        swerveTimer: 0,
      });
    }

    // North-South Ring Road Traffic on X = -205 and X = +205
    const crossConfigs: { x: number; dir: 1 | -1; speed: number }[] = [
      { x: -207.8, dir: 1, speed: 11.5 },
      { x: -202.2, dir: -1, speed: 11.5 },
      { x: 202.2, dir: 1, speed: 11.5 },
      { x: 207.8, dir: -1, speed: 11.5 },
    ];
    crossConfigs.forEach((cc, idx) => {
      const kind = kinds[(idx + 1) % kinds.length];
      const mesh = createTrafficVehicle(kind, this.anisotropy, this.shadowTex);
      const z = -42 + idx * 24;
      mesh.position.set(cc.x, 0, z);
      mesh.rotation.y = cc.dir === 1 ? Math.PI : 0;
      this.scene.add(mesh);
      this.traffic.push({
        mesh,
        axis: 'z',
        x: cc.x,
        z,
        dir: cc.dir,
        baseSpeed: cc.speed,
        currentSpeed: cc.speed,
        halfLen: kind === 'keke' ? 1.6 : 2.4,
        swerveOffset: 0,
        swerveTimer: 0,
      });
    });

    // Dynamic Police / FRSC Highway Patrol Cruisers
    const patrolRoutes: { x: number; z: number; dir: 1 | -1; speed: number }[] = [
      { x: -120, z: 6.0, dir: 1, speed: 13.5 },
      { x: 110, z: -50.5, dir: -1, speed: 14.5 },
    ];
    patrolRoutes.forEach((pr) => {
      const patrol = createPolicePatrolMesh(this.anisotropy, this.shadowTex);
      patrol.position.set(pr.x, 0, pr.z);
      patrol.rotation.y = pr.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      this.scene.add(patrol);
      this.policePatrols.push({
        mesh: patrol,
        x: pr.x,
        z: pr.z,
        dir: pr.dir,
        speed: pr.speed,
        cooldown: 16,
        beaconRed: patrol.userData.beaconRed as THREE.MeshStandardMaterial,
        beaconBlue: patrol.userData.beaconBlue as THREE.MeshStandardMaterial,
      });
    });
  }

  private spawnPedestrians() {
    const shirts = [0xf59e0b, 0x0ea5e9, 0x16a34a, 0xe11d48, 0xf8fafc, 0x8b5cf6, 0xea580c];
    for (let i = 0; i < 26; i++) {
      const isHawker = i % 4 === 0;
      const rig = createPedestrianMesh(shirts[i % shirts.length], isHawker, this.shadowTex);
      const x = -195 + i * 15.5;
      const z = i % 2 === 0 ? 15.8 + (i % 3) * 1.1 : -15.8 - (i % 3) * 1.1;
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      rig.group.position.set(x, 0, z);
      rig.group.rotation.y = dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      this.scene.add(rig.group);

      this.pedestrians.push({
        rig,
        x,
        z,
        dir,
        speed: isHawker ? 2.1 : 2.5 + (i % 3) * 0.45,
        phaseOffset: i * 0.9,
        reactTimer: 0,
      });
    }

    // Named Interactive Sidewalk Neighbors & Street Hawkers
    const namedDefs: {
      npcId: string;
      name: string;
      isHawker: boolean;
      x: number;
      z: number;
      shirt: number;
    }[] = [
      { npcId: 'hawker_chisom', name: 'Mama Chisom (Hot Okpa)', isHawker: true, x: -108, z: 16.5, shirt: 0xea580c },
      { npcId: 'hawker_emeka', name: 'Hawker Emeka (Cold Gala/Water)', isHawker: true, x: 24, z: 16.5, shirt: 0xf59e0b },
      { npcId: 'broker_chinedu', name: 'Broker Chinedu (042 Stocks)', isHawker: false, x: -66, z: 16.5, shirt: 0x0284c7 },
      { npcId: 'coach_obinna', name: 'Coach Obinna (FitLife Gym)', isHawker: false, x: 110, z: -16.5, shirt: 0x10b981 },
      { npcId: 'adaeze_unec', name: 'Adaeze (UNEC)', isHawker: false, x: 92, z: 16.5, shirt: 0xe11d48 },
      { npcId: 'dj_kcee', name: 'DJ Kcee (New Haven Bar)', isHawker: false, x: 135, z: 16.5, shirt: 0x8b5cf6 },
    ];
    namedDefs.forEach((def, idx) => {
      const rig = createPedestrianMesh(def.shirt, def.isHawker, this.shadowTex);
      rig.group.position.set(def.x, 0, def.z);
      rig.group.rotation.y = -Math.PI / 2;
      this.scene.add(rig.group);
      this.streetNeighbors.push({
        rig,
        npcId: def.npcId,
        name: def.name,
        isHawker: def.isHawker,
        x: def.x,
        z: def.z,
        minX: def.x - 10,
        maxX: def.x + 10,
        dir: idx % 2 === 0 ? 1 : -1,
        speed: def.isHawker ? 1.45 : 1.75,
        phaseOffset: idx * 1.3,
      });
    });
  }

  private spawnCollectiblesAndHazards() {
    const kinds: ('naira' | 'fuel' | 'okpa')[] = ['naira', 'okpa', 'fuel', 'naira'];
    for (let i = 0; i < 20; i++) {
      const kind = kinds[i % kinds.length];
      const x = -185 + i * 20;
      const z = i >= 16 ? (i % 2 === 0 ? -52 : 52) : i % 2 === 0 ? -14.2 : 14.2;
      const mesh = createCollectibleMesh(kind);
      mesh.position.set(x, 0, z);
      this.scene.add(mesh);
      this.collectibles.push({ mesh, kind, x, z, active: true, respawnTimer: 0 });
    }

    const potMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.96,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.92 });
    for (let i = 0; i < 9; i++) {
      const px = -155 + i * 36;
      const pz = i % 2 === 0 ? 6.2 : -6.4;
      const radius = 1.15 + (i % 3) * 0.2;
      const potGroup = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.RingGeometry(radius * 0.85, radius * 1.15, 16), rimMat);
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.022;
      const hole = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.85, 16), potMat);
      hole.rotation.x = -Math.PI / 2;
      hole.position.y = 0.024;
      potGroup.add(rim, hole);
      potGroup.position.set(px, 0, pz);
      this.scene.add(potGroup);
      this.potholes.push({ x: px, z: pz, radius, cooldown: 0 });
    }
  }

  private buildMissionBeacon() {
    this.beaconGroup = new THREE.Group();
    const ringGeo = new THREE.RingGeometry(2.6, 3.25, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.beaconRing = new THREE.Mesh(ringGeo, ringMat);
    this.beaconRing.rotation.x = -Math.PI / 2;
    this.beaconRing.position.y = 0.06;
    this.beaconGroup.add(this.beaconRing);

    const beamGeo = new THREE.CylinderGeometry(1.1, 2.2, 16, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.beaconBeam = new THREE.Mesh(beamGeo, beamMat);
    this.beaconBeam.position.y = 8;
    this.beaconGroup.add(this.beaconBeam);

    this.waitingPassenger = createPassengerMesh(0xf97316);
    this.waitingPassenger.position.set(2.4, 0, 0);
    this.beaconGroup.add(this.waitingPassenger);

    this.scene.add(this.beaconGroup);
  }

  private assignNewMission() {
    const activePos = this.isOnFoot ? this.playerPos : this.vehiclePos;
    const sorted = [...ENUGU_LANDMARKS].sort((a, b) => {
      const da = Math.hypot(a.x - activePos.x, a.z - activePos.z);
      const db = Math.hypot(b.x - activePos.x, b.z - activePos.z);
      return da - db;
    });
    const pickup: Landmark = sorted[1 + Math.floor(Math.random() * 2)];
    const dropoffCandidates = ENUGU_LANDMARKS.filter(
      (l) => l.id !== pickup.id && Math.hypot(l.x - pickup.x, l.z - pickup.z) > 85,
    );
    const dropoff =
      dropoffCandidates[Math.floor(Math.random() * dropoffCandidates.length)] ||
      sorted[sorted.length - 1];

    const dist = Math.hypot(dropoff.x - pickup.x, dropoff.z - pickup.z);
    const spec = VEHICLE_SPECS[this.activeVehicle];
    const baseFare = Math.round((850 + dist * 9) * spec.fareBonus);
    const jobTimeBonus = this.activeJob === 'courier' ? 10 : 0;
    const totalTime = Math.max(36, Math.round(dist / 5.4 + 26 + jobTimeBonus));

    this.mission = {
      stage: 'to_pickup',
      pickup,
      dropoff,
      passengerName: PASSENGER_NAMES[Math.floor(Math.random() * PASSENGER_NAMES.length)],
      baseFare,
      timeRemaining: totalTime,
      totalTime,
      distanceMeters: Math.round(Math.hypot(pickup.x - activePos.x, pickup.z - activePos.z)),
    };

    this.updateBeaconAppearance();
  }

  private updateBeaconAppearance() {
    if (this.mission && this.hustleActive) {
      this.beaconGroup.visible = true;
      const target =
        this.mission.stage === 'to_pickup' ? this.mission.pickup : this.mission.dropoff;
      this.beaconGroup.position.set(target.x, 0, target.z);
      const colorHex = this.mission.stage === 'to_pickup' ? 0xfacc15 : 0x10b981;
      (this.beaconRing.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
      (this.beaconBeam.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
      this.waitingPassenger.visible = this.mission.stage === 'to_pickup';
    } else if (this.gpsTarget) {
      this.beaconGroup.visible = true;
      this.beaconGroup.position.set(this.gpsTarget.x, 0, this.gpsTarget.z);
      (this.beaconRing.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
      (this.beaconBeam.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
      this.waitingPassenger.visible = false;
    } else {
      this.beaconGroup.visible = false;
      this.waitingPassenger.visible = false;
    }
  }

  public startGame() {
    lagosAudio.unlock();
    this.phase = 'playing';
    this.hull = 100;
    this.fuel = 100;
    this.energy = Math.max(this.energy, 90);
    this.hunger = Math.max(this.hunger, 85);
    this.hygiene = Math.max(this.hygiene, 90);
    this.combo = 1;
    this.updateBeaconAppearance();
    this.liveChatter =
      '042 Live: Walk inside your GRA home [E], dine at Mama Enugu Restaurant, or board your car [F]!';
    this.showToast(
      'Welcome to 042 Enugu! Walk around, enter venues [E], or press [F] to board your car.',
      'gold',
    );
    this.emitHud();
  }

  public restartShift() {
    this.hull = 100;
    this.fuel = 100;
    this.energy = 100;
    this.hunger = 90;
    this.hygiene = 95;
    this.combo = 1;
    this.vehicleSpeed = 0;
    this.vehiclePos.set(78, 0, -11.5);
    this.vehicleHeading = Math.PI / 2;
    this.playerPos.set(85, 0, -17.5);
    this.playerHeading = Math.PI;
    this.isOnFoot = true;
    this.isSitting = false;
    this.hustleActive = false;
    this.mission = null;
    this.charRig.group.visible = true;
    this.charRig.group.position.copy(this.playerPos);
    this.charRig.group.rotation.y = this.playerHeading;
    this.phase = 'playing';
    this.updateBeaconAppearance();
    this.showToast('Fresh day in Independence Layout, Enugu!', 'emerald');
    this.emitHud();
  }

  public toggleHustle() {
    lagosAudio.unlock();
    this.hustleActive = !this.hustleActive;
    if (this.hustleActive) {
      this.assignNewMission();
      this.showToast('Ride Hustle ON! Pick up passengers across 042 Enugu.', 'emerald');
    } else {
      this.mission = null;
      this.updateBeaconAppearance();
      this.showToast('Ride Hustle paused — free roam Enugu life mode.', 'gold');
    }
    this.emitHud();
  }

  public setGpsTarget(target: GpsTarget | null) {
    this.gpsTarget = target;
    this.updateBeaconAppearance();
    if (target) {
      this.showToast(`042 GPS Waypoint set: ${target.label}`, 'gold');
    } else {
      this.showToast('GPS Waypoint cleared', 'gold');
    }
    this.emitHud();
  }

  public setPhase(phase: GamePhase) {
    this.phase = phase;
    this.emitHud();
  }

  public setCameraMode(mode: CameraMode) {
    this.cameraMode = mode;
  }

  public setWeather(mode: WeatherMode) {
    this.weatherMode = mode;
    const isRain = mode === 'rain';
    this.rainPoints.visible = isRain;
    this.roadMat.roughness = isRain ? 0.22 : 0.82;
    this.roadMat.metalness = isRain ? 0.24 : 0.04;
    this.roadMat.needsUpdate = true;
    lagosAudio.setRainEnabled(isRain);
    this.liveChatter = isRain
      ? '042 Weather: Tropical Coal City shower rolling over Udi Hills!'
      : '042 Weather: Clear skies over Okpara Avenue & New Haven.';
    this.emitHud();
  }

  public applyTimeOfDay(tod: TimeOfDay) {
    this.timeOfDay = tod;
    const p = TIME_PRESETS[tod];
    (this.scene.background as THREE.Color).setHex(p.skyHex);
    this.fog.color.setHex(p.skyHex);
    this.fog.density = p.fogDensity;
    this.sunLight.color.setHex(p.sunHex);
    this.sunLight.intensity = p.sunIntensity;
    this.sunLight.position.set(...p.sunPos);
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;

    const hlIntensity = p.headlightsOn ? 2.4 : 0.35;
    this.vehicleRig.headlightMat.emissiveIntensity = hlIntensity;
    this.lampMat.emissiveIntensity = p.headlightsOn ? 1.85 : 0.15;
  }

  public switchVehicle(id: VehicleId) {
    if (this.activeVehicle === id) return;
    this.activeVehicle = id;
    const prevPos = this.vehiclePos.clone();
    const prevHeading = this.vehicleHeading;

    this.scene.remove(this.vehicleRig.group);
    this.disposeObject(this.vehicleRig.group);
    this.vehicleRig = createPlayerVehicle(id, this.anisotropy, this.shadowTex);
    this.vehicleRig.group.position.copy(prevPos);
    this.vehicleRig.group.rotation.y = prevHeading;
    this.scene.add(this.vehicleRig.group);

    this.isOnFoot = false;
    this.charRig.group.visible = false;
    this.applyTimeOfDay(this.timeOfDay);
    this.showToast(`Switched to ${VEHICLE_SPECS[id].name}`, 'emerald');
    this.emitHud();
  }

  public syncCareer(
    naira: number,
    totalEarned: number,
    completedTrips: number,
    upgrades: UpgradeLevels,
    extras?: {
      bankBalance?: number;
      fame?: number;
      fitness?: number;
      health?: number;
      houseStage?: number;
      activeJob?: JobId;
      hasPermit?: boolean;
      vipTripsRemaining?: number;
      relationship?: RelationshipState;
      hungerDelta?: number;
      energyDelta?: number;
      hygieneDelta?: number;
      moodDelta?: number;
      fitnessDelta?: number;
      healthDelta?: number;
      fuelDelta?: number;
      toast?: string;
    },
  ) {
    this.naira = naira;
    this.totalEarned = totalEarned;
    this.completedTrips = completedTrips;
    this.upgrades = { ...upgrades };
    if (extras) {
      if (typeof extras.bankBalance === 'number') this.bankBalance = extras.bankBalance;
      if (typeof extras.fame === 'number') this.fame = extras.fame;
      if (typeof extras.fitness === 'number') this.fitness = extras.fitness;
      if (typeof extras.health === 'number') this.health = extras.health;
      if (extras.relationship) {
        const wasMarried = this.relationship.stage === 'married';
        this.relationship = { ...extras.relationship };
        if (!wasMarried && this.relationship.stage === 'married' && this.insideVenue === 'home') {
          this.rebuildCurrentInterior();
        }
      }
      if (extras.activeJob) this.activeJob = extras.activeJob;
      if (typeof extras.hasPermit === 'boolean') this.hasPermit = extras.hasPermit;
      if (typeof extras.vipTripsRemaining === 'number') {
        this.vipTripsRemaining = extras.vipTripsRemaining;
      }
      if (typeof extras.hungerDelta === 'number') {
        this.hunger = THREE.MathUtils.clamp(this.hunger + extras.hungerDelta, 0, 100);
      }
      if (typeof extras.energyDelta === 'number') {
        this.energy = THREE.MathUtils.clamp(this.energy + extras.energyDelta, 0, 100);
      }
      if (typeof extras.hygieneDelta === 'number') {
        this.hygiene = THREE.MathUtils.clamp(this.hygiene + extras.hygieneDelta, 0, 100);
      }
      if (typeof extras.moodDelta === 'number') {
        this.mood = THREE.MathUtils.clamp(this.mood + extras.moodDelta, 0, 100);
      }
      if (typeof extras.fitnessDelta === 'number') {
        this.fitness = THREE.MathUtils.clamp(this.fitness + extras.fitnessDelta, 0, 100);
      }
      if (typeof extras.healthDelta === 'number') {
        this.health = THREE.MathUtils.clamp(this.health + extras.healthDelta, 0, 100);
      }
      if (typeof extras.fuelDelta === 'number') {
        this.fuel = THREE.MathUtils.clamp(this.fuel + extras.fuelDelta, 0, 100);
      }
      if (typeof extras.houseStage === 'number' && extras.houseStage !== this.houseStage) {
        this.houseStage = extras.houseStage;
        this.scene.remove(this.playerHouseGroup);
        this.disposeObject(this.playerHouseGroup);
        this.playerHouseGroup = createPlayerHouse(this.houseStage, this.anisotropy);
        this.playerHouseGroup.position.set(85, 0, -32);
        this.scene.add(this.playerHouseGroup);
        if (this.insideVenue === 'home') {
          this.rebuildCurrentInterior();
        }
      }
      if (extras.toast) {
        this.showToast(extras.toast, 'emerald');
      }
    }
    this.emitHud();
  }

  private isHomePowered(): boolean {
    const hasSolar = this.ownedFurniture.includes('solar_inverter');
    const hasGenerator = this.ownedFurniture.includes('generator');
    return this.eedcGridOn || hasSolar || (hasGenerator && this.generatorOn && this.generatorFuel > 0);
  }

  private getClockState(): ClockState {
    const dayIndex = (Math.max(1, this.dayNumber) - 1) % DAY_NAMES.length;
    return {
      dayNumber: this.dayNumber,
      dayName: DAY_NAMES[dayIndex],
      hour: this.hour,
      minute: this.minute,
      eedcGridOn: this.eedcGridOn,
      generatorOn: this.generatorOn,
      generatorFuel: Math.round(this.generatorFuel),
      hasGenerator: this.ownedFurniture.includes('generator'),
      hasSolar: this.ownedFurniture.includes('solar_inverter'),
      homePowered: this.isHomePowered(),
    };
  }

  private syncHomePowerVisuals() {
    if (this.insideVenue !== 'home' || !this.interiorStage) return;
    const powered = this.isHomePowered();
    if (this.interiorStage.roomLight) {
      this.interiorStage.roomLight.intensity = powered ? 2.4 : 0.45;
    }
    if (this.interiorStage.tvScreenMat) {
      const tvLit = powered && this.tvOn;
      this.interiorStage.tvScreenMat.color.setHex(tvLit ? 0x38bdf8 : 0x0f172a);
      this.interiorStage.tvScreenMat.emissive.setHex(tvLit ? 0x0284c7 : 0x000000);
      this.interiorStage.tvScreenMat.emissiveIntensity = tvLit ? 0.95 : 0;
    }
    if (this.interiorStage.acLedMat) {
      this.interiorStage.acLedMat.color.setHex(powered ? 0x10b981 : 0xef4444);
      this.interiorStage.acLedMat.emissive.setHex(powered ? 0x10b981 : 0x7f1d1d);
    }
  }

  public updateCharacterStyle(style: CharacterStyle) {
    this.characterStyle = { ...style };
    const prevPos = this.charRig.group.position.clone();
    const prevRot = this.charRig.group.rotation.y;
    const prevVisible = this.charRig.group.visible;

    this.scene.remove(this.charRig.group);
    this.disposeObject(this.charRig.group);
    this.charRig = createPlayerCharacter(this.shadowTex, this.characterStyle);
    this.charRig.group.position.copy(prevPos);
    this.charRig.group.rotation.y = prevRot;
    this.charRig.group.visible = prevVisible;
    this.scene.add(this.charRig.group);
    this.emitHud();
  }

  public updateOwnedFurniture(furniture: FurnitureId[]) {
    this.ownedFurniture = [...furniture];
    if (this.insideVenue === 'home') {
      this.rebuildCurrentInterior();
    }
    this.emitHud();
  }

  public toggleGenerator() {
    if (this.ownedFurniture.includes('solar_inverter')) {
      this.showToast('Solar Inverter keeps your home powered 24/7 silently!', 'emerald');
      return;
    }
    if (!this.ownedFurniture.includes('generator')) {
      this.showToast('Buy a 2.5kVA Generator in 042 Phone -> Decor & Solar!', 'rose');
      return;
    }
    if (!this.generatorOn && this.generatorFuel <= 0) {
      this.showToast('Generator tank empty! Use a Fuel Jerrycan from Ogbete Bag.', 'rose');
      return;
    }
    this.generatorOn = !this.generatorOn;
    lagosAudio.playPickupChime();
    this.syncHomePowerVisuals();
    this.showToast(
      this.generatorOn ? 'Home Generator ON! Lights & TV restored.' : 'Home Generator switched OFF.',
      this.generatorOn ? 'emerald' : 'gold',
    );
    this.emitHud();
  }

  public refuelGenerator(amount = 50) {
    this.generatorFuel = Math.min(100, this.generatorFuel + amount);
    this.emitHud();
  }

  public showBankAlert(msg: string) {
    this.bankAlert = msg;
    this.bankAlertTimer = 5.5;
    this.emitHud();
  }

  public fastTravelToVenue(venueId: VenueId) {
    if (this.insideVenue !== null) {
      this.exitInterior();
    }
    const venue = ENUGU_VENUES.find((v) => v.id === venueId);
    if (!venue) return;
    this.vehicleSpeed = 0;
    const roadZ = Math.abs(venue.z) > 40 ? (venue.z > 0 ? 48 : -48) : venue.z > 0 ? 11.5 : -11.5;
    this.vehiclePos.set(venue.x, 0, roadZ);
    this.vehicleRig.group.position.copy(this.vehiclePos);
    if (this.isOnFoot) {
      const footZ = Math.abs(venue.z) > 40 ? (venue.z > 0 ? 52 : -53) : venue.z > 0 ? 15 : -15;
      this.playerPos.set(venue.x, 0, footZ);
      this.charRig.group.position.copy(this.playerPos);
    }
    this.showToast(`Arrived at ${venue.name}`, 'gold');
    this.emitHud();
  }

  private clearInteriorEntities() {
    if (this.interiorStage) {
      this.scene.remove(this.interiorStage.group);
      this.disposeObject(this.interiorStage.group);
      this.interiorStage = null;
    }
    for (const c of this.interiorCustomers) {
      this.scene.remove(c.rig.group);
      this.disposeObject(c.rig.group);
    }
    this.interiorCustomers = [];
    for (const rig of this.seatedNpcs) {
      this.scene.remove(rig.group);
      this.disposeObject(rig.group);
    }
    this.seatedNpcs = [];
    if (this.spouseRig) {
      this.scene.remove(this.spouseRig.group);
      this.disposeObject(this.spouseRig.group);
      this.spouseRig = null;
    }
  }

  private spawnSeatedInteriorNpcs() {
    if (!this.interiorStage) return;
    const shirts = [0x0ea5e9, 0xea580c, 0x16a34a, 0xa855f7, 0xf59e0b, 0xe11d48];
    this.interiorStage.seatedSpots.forEach((spot, idx) => {
      const rig = createPedestrianMesh(shirts[idx % shirts.length], false, this.shadowTex);
      rig.group.position.set(
        INTERIOR_ORIGIN.x + spot.x,
        -0.22,
        INTERIOR_ORIGIN.z + spot.z,
      );
      rig.group.rotation.y = spot.rotY;
      rig.leftLeg.rotation.x = Math.PI / 2;
      rig.rightLeg.rotation.x = Math.PI / 2;
      rig.leftArm.rotation.x = -0.38;
      rig.rightArm.rotation.x = -0.45;
      this.scene.add(rig.group);
      this.seatedNpcs.push(rig);
    });
  }

  private spawnHomeSpouseIfMarried() {
    if (this.insideVenue !== 'home' || this.relationship.stage !== 'married' || !this.relationship.partnerId) {
      return;
    }
    const partner = NPC_CONTACTS.find((c) => c.id === this.relationship.partnerId);
    const rig = createPedestrianMesh(partner?.outfitColor ?? 0xe11d48, false, this.shadowTex);
    rig.group.position.set(INTERIOR_ORIGIN.x + 3.4, 0, INTERIOR_ORIGIN.z - 2.0);
    rig.group.rotation.y = Math.PI * 0.15;
    this.scene.add(rig.group);
    this.spouseRig = rig;
  }

  private getHomeSpouseOptions() {
    const partner = this.relationship.partnerId
      ? NPC_CONTACTS.find((c) => c.id === this.relationship.partnerId)
      : undefined;
    return {
      ownedFurniture: this.ownedFurniture,
      homePowered: this.isHomePowered(),
      tvOn: this.tvOn,
      isMarried: this.relationship.stage === 'married',
      spouseName: partner?.name,
    };
  }

  private rebuildCurrentInterior() {
    if (!this.insideVenue) return;
    const id = this.insideVenue;
    this.clearInteriorEntities();
    this.interiorStage = createInteriorStage(id, this.houseStage, this.anisotropy, this.getHomeSpouseOptions());
    this.interiorStage.group.position.copy(INTERIOR_ORIGIN);
    this.scene.add(this.interiorStage.group);
    this.spawnSeatedInteriorNpcs();
    this.spawnHomeSpouseIfMarried();
    if (id !== 'home') {
      this.spawnInteriorCustomers();
    }
    this.interiorPrompt = this.findNearestInteriorZone();
  }

  public enterInterior(id: InteriorId) {
    if (this.phase === 'title') {
      this.startGame();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
    }
    if (this.insideVenue === id) return;

    if (this.insideVenue === null) {
      this.savedExteriorVehiclePos.copy(this.vehiclePos);
      this.savedExteriorPlayerPos.copy(this.playerPos);
      this.savedExteriorHeading = this.isOnFoot ? this.playerHeading : this.vehicleHeading;
      this.savedExteriorOnFoot = this.isOnFoot;
    }

    this.clearInteriorEntities();
    this.insideVenue = id;
    this.vehicleSpeed = 0;
    this.isOnFoot = true;
    this.isSitting = false;

    this.interiorStage = createInteriorStage(id, this.houseStage, this.anisotropy, this.getHomeSpouseOptions());
    this.interiorStage.group.position.copy(INTERIOR_ORIGIN);
    this.scene.add(this.interiorStage.group);

    this.playerPos.set(
      INTERIOR_ORIGIN.x + this.interiorStage.playerSpawn.x,
      0,
      INTERIOR_ORIGIN.z + this.interiorStage.playerSpawn.z,
    );
    this.playerHeading =
      id === 'home' || id === 'restaurant' || id === 'bar' || id === 'polopark' || id === 'stadium' || id === 'ngwo'
        ? 0
        : Math.PI;
    this.charRig.group.visible = true;
    this.charRig.group.position.copy(this.playerPos);
    this.charRig.group.rotation.y = this.playerHeading;
    this.charRig.leftLeg.rotation.x = 0;
    this.charRig.rightLeg.rotation.x = 0;

    this.spawnSeatedInteriorNpcs();
    this.spawnHomeSpouseIfMarried();
    if (id !== 'home') {
      this.spawnInteriorCustomers();
    }

    this.camera.position.set(this.playerPos.x * 0.4, 6.4, INTERIOR_ORIGIN.z + 12.6);
    this.interiorPrompt = this.findNearestInteriorZone();
    lagosAudio.playPickupChime();

    const venue = ENUGU_VENUES.find((v) => v.interiorId === id);
    this.showToast(
      id === 'home'
        ? 'Inside your Independence Layout Home! Walk to Bed, Shower, Table, or Kitchen.'
        : id === 'restaurant' || id === 'bar'
        ? `Inside ${venue?.name ?? id}! Sit at a dining table [E] or serve guests at the counter.`
        : `Inside ${venue?.name ?? id}! Walk around or step onto a glowing ring & press [E].`,
      'emerald',
    );
    this.emitHud();
  }

  public exitInterior() {
    if (this.insideVenue === null) return;
    this.clearInteriorEntities();
    this.insideVenue = null;
    this.interiorPrompt = null;
    this.isSitting = false;

    this.isOnFoot = this.savedExteriorOnFoot;
    this.vehiclePos.copy(this.savedExteriorVehiclePos);
    this.playerPos.copy(this.savedExteriorPlayerPos);
    this.charRig.leftLeg.rotation.x = 0;
    this.charRig.rightLeg.rotation.x = 0;
    if (this.isOnFoot) {
      this.playerHeading = this.savedExteriorHeading;
      this.charRig.group.visible = true;
      this.charRig.group.position.copy(this.playerPos);
      this.charRig.group.rotation.y = this.playerHeading;
    } else {
      this.vehicleHeading = this.savedExteriorHeading;
      this.charRig.group.visible = false;
      this.vehicleRig.group.position.copy(this.vehiclePos);
      this.vehicleRig.group.rotation.y = this.vehicleHeading;
    }

    const targetPos = this.isOnFoot ? this.playerPos : this.vehiclePos;
    const heading = this.isOnFoot ? this.playerHeading : this.vehicleHeading;
    this.camera.position.set(
      targetPos.x + Math.sin(heading) * 9.5,
      4.5,
      targetPos.z + Math.cos(heading) * 9.5,
    );
    this.rainPoints.visible = this.weatherMode === 'rain';
    lagosAudio.playPickupChime();
    this.showToast('Stepped back onto the Enugu street!', 'gold');
    this.emitHud();
  }

  private spawnInteriorCustomers() {
    if (!this.interiorStage) return;
    const shirts = [0xf59e0b, 0x0ea5e9, 0x16a34a, 0xe11d48, 0x8b5cf6];
    const counter = this.interiorStage.counterPos;
    for (let slot = 0; slot < 3; slot++) {
      const rig = createPedestrianMesh(shirts[slot % shirts.length], false, this.shadowTex);
      const startX = INTERIOR_ORIGIN.x + (slot - 1) * 0.6;
      const startZ = INTERIOR_ORIGIN.z + 5.8 - (2 - slot) * 1.4;
      rig.group.position.set(startX, 0, startZ);
      rig.group.rotation.y = 0;
      this.scene.add(rig.group);
      this.interiorCustomers.push({
        rig,
        state: 'entering',
        slotIndex: slot,
        x: startX,
        z: startZ,
        name: INTERIOR_CUSTOMER_NAMES[Math.floor(Math.random() * INTERIOR_CUSTOMER_NAMES.length)],
        phaseOffset: slot * 1.1,
      });
    }
    void counter;
  }

  private findNearestInteriorZone(): InteriorPrompt | null {
    if (!this.interiorStage || !this.insideVenue) return null;
    if (this.isSitting) {
      return { action: 'sit_eat', label: 'Stand Up from Table (or Move WASD)' };
    }
    const lx = this.playerPos.x - INTERIOR_ORIGIN.x;
    const lz = this.playerPos.z - INTERIOR_ORIGIN.z;

    let closestDist = Infinity;
    let matched: InteriorPrompt | null = null;

    for (const z of this.interiorStage.zones) {
      const d = Math.hypot(lx - z.x, lz - z.z);
      if (d <= z.radius && d < closestDist) {
        closestDist = d;
        if (z.action === 'serve') {
          const front = this.getNextWaitingCustomer();
          matched = {
            action: 'serve',
            label: front ? `${z.label}: ${front.name}` : 'Wait for customer at counter...',
            customerName: front?.name,
          };
        } else {
          matched = { action: z.action, label: z.label };
        }
      }
    }
    return matched;
  }

  private getNextWaitingCustomer(): InteriorCustomer | null {
    const waiting = this.interiorCustomers
      .filter((c) => c.state !== 'served')
      .sort((a, b) => a.slotIndex - b.slotIndex);
    for (const c of waiting) {
      if (c.state === 'waiting') return c;
    }
    return null;
  }

  public standUp() {
    if (!this.isSitting) return;
    this.isSitting = false;
    this.charRig.group.position.y = 0;
    this.charRig.leftLeg.rotation.x = 0;
    this.charRig.rightLeg.rotation.x = 0;
    this.interiorPrompt = this.findNearestInteriorZone();
    this.emitHud();
  }

  public triggerInteriorAction() {
    if (!this.insideVenue) return;
    const prompt = this.findNearestInteriorZone();
    if (!prompt) {
      this.showToast('Walk onto a glowing ring inside the room and press E.', 'gold');
      return;
    }

    if (prompt.action === 'exit') {
      this.exitInterior();
      return;
    }
    if (prompt.action === 'menu') {
      this.onVenueInteract?.(this.insideVenue);
      return;
    }
    if (prompt.action === 'shower') {
      this.hygiene = 100;
      this.mood = Math.min(100, this.mood + 18);
      lagosAudio.playPickupChime();
      this.showToast('Refreshing shower! Hygiene 100% & +18% Mood.', 'emerald');
      this.emitHud();
      return;
    }
    if (prompt.action === 'sit_eat') {
      if (this.isSitting) {
        this.standUp();
        return;
      }
      const seat = this.interiorStage?.playerSitSpot;
      if (seat) {
        this.playerPos.set(INTERIOR_ORIGIN.x + seat.x, 0, INTERIOR_ORIGIN.z + seat.z);
        this.playerHeading = seat.rotY;
        this.isSitting = true;
        this.hunger = Math.min(100, this.hunger + 55);
        this.energy = Math.min(100, this.energy + 25);
        this.mood = Math.min(100, this.mood + 25);
        lagosAudio.playPickupChime();
        this.showToast(
          'Seated at table! Eating fresh 042 plate (+55% Hunger, +25% Mood). Press WASD or E to stand.',
          'emerald',
        );
        this.interiorPrompt = this.findNearestInteriorZone();
        this.emitHud();
      }
      return;
    }
    if (prompt.action === 'wardrobe') {
      this.onOpenPhoneApp?.('wardrobe');
      return;
    }
    if (prompt.action === 'power_switch') {
      this.toggleGenerator();
      return;
    }
    if (prompt.action === 'watch_tv') {
      if (!this.isHomePowered()) {
        this.showToast('No light! EEDC outage — switch ON Generator or Solar.', 'rose');
        return;
      }
      this.tvOn = !this.tvOn;
      this.syncHomePowerVisuals();
      if (this.tvOn) {
        this.mood = Math.min(100, this.mood + 18);
        this.showToast('Watching Coal City TV! (+18% Mood)', 'emerald');
      } else {
        this.showToast('Turned TV off.', 'gold');
      }
      lagosAudio.playPickupChime();
      this.emitHud();
      return;
    }
    if (prompt.action === 'rest') {
      if (this.insideVenue === 'home') {
        const acBonus = this.ownedFurniture.includes('ac_split') && this.isHomePowered() ? 20 : 0;
        const rugBonus = this.ownedFurniture.includes('ankara_rug') ? 10 : 0;
        this.energy = Math.min(100, 80 + acBonus + (this.houseStage >= 1 ? 20 : 0));
        this.mood = Math.min(100, 85 + rugBonus + (this.houseStage >= 1 ? 15 : 0));
        if (this.houseStage >= 3) {
          this.fuel = Math.min(100, this.fuel + 50);
        }
        lagosAudio.playPickupChime();
        this.showToast(
          this.houseStage >= 3
            ? 'Rested in your GRA Villa! Energy & Mood 100% + 50% Solar Fuel.'
            : acBonus > 0
            ? 'Slept in ice-cold AC bedroom! Energy 100% & Mood boosted.'
            : 'Rested in your bed! Energy & Mood restored.',
          'emerald',
        );
        this.emitHud();
      } else {
        this.onVenueInteract?.(this.insideVenue);
      }
      return;
    }
    if (prompt.action === 'eat') {
      if (this.insideVenue === 'home') {
        const diningBonus = this.ownedFurniture.includes('dining_deluxe') ? 15 : 0;
        this.hunger = Math.min(100, this.hunger + 50 + diningBonus);
        this.energy = Math.min(100, this.energy + 45);
        this.mood = Math.min(100, this.mood + 20);
        lagosAudio.playPickupChime();
        this.showToast(
          diningBonus > 0
            ? `Mahogany Dining Feast! +${50 + diningBonus}% Hunger, +45% Energy`
            : 'Ate fresh home-cooked Okpa & Rice (+50% Hunger, +45% Energy)',
          'emerald',
        );
        this.emitHud();
      } else {
        this.onVenueInteract?.(this.insideVenue);
      }
      return;
    }
    if (prompt.action === 'workout') {
      if (this.energy < 18) {
        this.showToast('Too tired to work out! Eat Okpa or rest first.', 'rose');
        return;
      }
      this.energy = Math.max(0, this.energy - 18);
      this.hygiene = Math.max(0, this.hygiene - 10);
      this.fitness = Math.min(100, this.fitness + 15);
      this.mood = Math.min(100, this.mood + 12);
      this.fame += 3;
      lagosAudio.playPickupChime();
      this.showToast('Solid Gym session! +15% Fitness, +12% Mood, +3 Fame.', 'emerald');
      this.emitHud();
      return;
    }
    if (prompt.action === 'clinic') {
      this.onClinicHeal?.();
      return;
    }
    if (prompt.action === 'stadium_kick') {
      this.onTriggerMiniGame?.('stadium_penalty');
      return;
    }
    if (prompt.action === 'market_trade') {
      if (this.energy < 10) {
        this.showToast('Low energy for Ogbete haggling! Grab a bite first.', 'rose');
        return;
      }
      const profit = 550 + Math.round(Math.random() * 250);
      this.energy = Math.max(0, this.energy - 10);
      this.naira += profit;
      this.totalEarned += profit;
      this.fame += 3;
      this.onMissionCash?.(profit, this.completedTrips, { fameGain: 3 });
      lagosAudio.playCashChime();
      this.showToast(`Ogbete Wholesale Flip! +₦${profit.toLocaleString()} (+3 Fame)`, 'emerald');
      this.emitHud();
      return;
    }
    if (prompt.action === 'unec_study') {
      if (this.energy < 12) {
        this.showToast('Too sleepy for UNEC lectures! Take a hostel power nap.', 'rose');
        return;
      }
      const stipend = 250;
      this.energy = Math.max(0, this.energy - 12);
      this.mood = Math.min(100, this.mood + 10);
      this.fame += 6;
      this.naira += stipend;
      this.totalEarned += stipend;
      this.onMissionCash?.(stipend, this.completedTrips, { fameGain: 6 });
      lagosAudio.playPickupChime();
      this.showToast('UNEC Lecture Complete! +6 Fame, +10% Mood & +₦250 Study Stipend.', 'emerald');
      this.emitHud();
      return;
    }
    if (prompt.action === 'ngwo_relax') {
      this.mood = Math.min(100, this.mood + 55);
      this.health = Math.min(100, this.health + 25);
      this.energy = Math.min(100, this.energy + 30);
      this.hygiene = 100;
      this.fame += 5;
      lagosAudio.playPickupChime();
      this.showToast('Refreshing Ngwo Waterfall dip! +55% Mood, +25% Health & 100% Hygiene.', 'emerald');
      this.emitHud();
      return;
    }
    if (prompt.action === 'spouse_bond') {
      this.onSpouseBond?.();
      return;
    }
    if (prompt.action === 'serve') {
      this.attendFrontCustomer();
    }
  }

  private attendFrontCustomer() {
    if (!this.insideVenue || this.insideVenue === 'home') return;
    const customer = this.getNextWaitingCustomer();
    if (!customer) {
      this.showToast('Next customer is walking up to the counter...', 'gold');
      return;
    }

    const baseMap: Record<Exclude<InteriorId, 'home'>, number> = {
      restaurant: 430,
      bank: 480,
      government: 520,
      bar: 400,
      hotel: 580,
      polopark: 490,
      ogbete: 460,
      unec: 420,
      ngwo: 510,
      stadium: 540,
      gym: 470,
      owambe: 500,
    };
    let reward = baseMap[this.insideVenue] ?? 420;
    if (this.insideVenue === 'restaurant' && this.activeJob === 'chef') reward += 400;
    else if (this.insideVenue === 'bank' && this.activeJob === 'banker') reward += 400;
    else if ((this.insideVenue === 'bank' || this.insideVenue === 'polopark') && this.activeJob === 'tech_dev') reward += 350;
    else if (this.insideVenue === 'government' && this.activeJob === 'civil_servant') reward += 450;
    else if (this.insideVenue === 'hotel' && this.activeJob === 'hotel_manager') reward += 600;
    else if (
      this.insideVenue === 'polopark' &&
      (this.activeJob === 'courier' || this.activeJob === 'developer')
    ) {
      reward += 420;
    } else if (this.insideVenue === 'bar' && this.mood >= 70) {
      reward += 160;
    }

    reward += Math.min(350, Math.round(this.fame * 2));
    if (this.mood >= 70) reward = Math.round(reward * 1.18);

    customer.state = 'served';
    // Advance queued customers
    const activeOthers = this.interiorCustomers
      .filter((c) => c !== customer && c.state !== 'served')
      .sort((a, b) => a.slotIndex - b.slotIndex);
    activeOthers.forEach((c, idx) => {
      c.slotIndex = idx;
    });
    customer.slotIndex = 2;

    this.customersServed += 1;
    this.naira += reward;
    this.totalEarned += reward;
    this.fame += 3;
    this.energy = Math.max(0, this.energy - 4);
    this.mood = Math.min(100, this.mood + 4);
    lagosAudio.playCashChime();

    const msg = `Attended ${customer.name}! +₦${reward.toLocaleString()} (+3 Fame)`;
    this.liveChatter = `${customer.name}: "Daalu! Best service in 042 Enugu!"`;
    this.showToast(msg, 'emerald');
    this.onCustomerServed?.(reward, this.customersServed, msg);
    this.interiorPrompt = this.findNearestInteriorZone();
    this.emitHud();
  }

  public repairHull() {
    this.hull = 100;
    this.showToast('Panel beater restored vehicle hull to 100%', 'emerald');
    this.emitHud();
  }

  public refuel() {
    this.fuel = 100;
    this.showToast('Fuel tank filled to 100%', 'emerald');
    this.emitHud();
  }

  public triggerHonk() {
    if (this.phase !== 'playing') return;
    lagosAudio.playHorn(this.activeVehicle);
    const activePos = this.isOnFoot ? this.playerPos : this.vehiclePos;

    this.traffic.forEach((t) => {
      const dist = Math.hypot(t.x - activePos.x, t.z - activePos.z);
      if (dist < 18 && t.swerveTimer <= 0) {
        t.swerveTimer = 1.6;
        t.swerveOffset = t.z > 0 ? 1.35 : -1.35;
      }
    });

    let reacted = false;
    this.pedestrians.forEach((p) => {
      const dist = Math.hypot(p.x - activePos.x, p.z - activePos.z);
      if (dist < 15) {
        p.reactTimer = 1.2;
        reacted = true;
      }
    });
    if (reacted) {
      this.liveChatter = 'Street Voice: "Nwanne, easy with the horn! We dey hear you!"';
    }
  }

  public toggleOnFoot() {
    if (this.phase !== 'playing') return;
    if (!this.isOnFoot) {
      this.isOnFoot = true;
      this.vehicleSpeed = 0;
      const sideAngle = this.vehicleHeading + Math.PI / 2;
      this.playerPos.set(
        this.vehiclePos.x + Math.sin(sideAngle) * 2.2,
        0,
        this.vehiclePos.z + Math.cos(sideAngle) * 2.2,
      );
      this.playerHeading = this.vehicleHeading;
      this.charRig.group.position.copy(this.playerPos);
      this.charRig.group.visible = true;
      this.showToast('Walking on foot! Visit Okpa stalls or press F near your ride.', 'gold');
    } else {
      const dist = Math.hypot(
        this.playerPos.x - this.vehiclePos.x,
        this.playerPos.z - this.vehiclePos.z,
      );
      if (dist <= 4.8) {
        this.isOnFoot = false;
        this.charRig.group.visible = false;
        this.showToast(`Boarded ${VEHICLE_SPECS[this.activeVehicle].name}`, 'emerald');
      } else {
        this.showToast('Walk closer to your vehicle to board!', 'rose');
      }
    }
    this.emitHud();
  }

  public setVirtualInput(input: Partial<VirtualInputState>) {
    this.virtualInput = { ...this.virtualInput, ...input };
  }

  private showToast(msg: string, tone: 'gold' | 'emerald' | 'rose') {
    this.toastMessage = msg;
    this.toastTone = tone;
    this.toastTimer = 2.8;
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.repeat) return;
    this.keys[e.code] = true;
    if (e.code === 'Space' && this.phase === 'playing') {
      e.preventDefault();
      if (this.insideVenue === null) {
        this.triggerHonk();
      }
    } else if (e.code === 'KeyF' && this.phase === 'playing') {
      if (this.insideVenue !== null) {
        this.exitInterior();
      } else {
        this.toggleOnFoot();
      }
    } else if (e.code === 'KeyE' && this.phase === 'playing') {
      if (this.insideVenue !== null) {
        this.triggerInteriorAction();
      } else {
        const near = this.findNearbyVenue();
        if (near) {
          if (near.interiorId) {
            this.enterInterior(near.interiorId);
          } else {
            this.onVenueInteract?.(near.id);
          }
        } else if (this.streetPrompt) {
          this.triggerStreetAction();
        }
      }
    }
  };

  public triggerStreetAction() {
    if (this.insideVenue !== null || !this.streetPrompt) return;
    this.onStreetInteract?.(this.streetPrompt);
  }

  private findNearbyVenue(): VenueSpot | null {
    if (this.insideVenue !== null) return null;
    const activePos = this.isOnFoot ? this.playerPos : this.vehiclePos;
    let closest: VenueSpot | null = null;
    let minDist = 11.5;
    for (const v of ENUGU_VENUES) {
      const d = Math.hypot(activePos.x - v.x, activePos.z - v.z);
      if (d < minDist) {
        minDist = d;
        closest = v;
      }
    }
    return closest;
  }

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
  };

  private handleContextRestored = () => {
    this.contextLost = false;
  };

  private startLoop() {
    this.clock.start();
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(this.clock.getDelta(), 0.08);
      const elapsed = this.clock.elapsedTime;

      if (!this.contextLost) {
        this.update(dt, elapsed);
        this.renderer.render(this.scene, this.camera);
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private update(dt: number, elapsed: number) {
    // Animate Polo Park Ferris Wheel, Ngwo waterfall & beacon & collectibles
    if (this.poloParkWheel) {
      this.poloParkWheel.rotation.z += dt * 0.28;
    }
    if (this.ngwoExtWaterfall) {
      this.ngwoExtWaterfall.position.y = 3.8 + Math.sin(elapsed * 8) * 0.14;
    }
    this.beaconRing.scale.setScalar(1 + Math.sin(elapsed * 4.2) * 0.08);
    this.beaconBeam.rotation.y += dt * 0.8;
    const wavingArm = this.waitingPassenger.userData.wavingArm as THREE.Object3D | undefined;
    if (wavingArm && this.waitingPassenger.visible) {
      wavingArm.rotation.z = -0.5 + Math.sin(elapsed * 7) * 0.35;
    }

    this.collectibles.forEach((c) => {
      if (c.active) {
        c.mesh.rotation.y += dt * 2.1;
        c.mesh.position.y = Math.sin(elapsed * 3 + c.x) * 0.14;
      } else {
        c.respawnTimer -= dt;
        if (c.respawnTimer <= 0) {
          c.active = true;
          c.mesh.visible = true;
        }
      }
    });

    this.updateTraffic(dt, elapsed);
    this.updatePedestrians(dt, elapsed);
    if (this.insideVenue === null) {
      this.updateRain(dt);
    }

    if (this.phase === 'title') {
      const focusPos = this.isOnFoot ? this.playerPos : this.vehiclePos;
      const angle = elapsed * 0.2;
      _camTargetPos.set(
        focusPos.x + Math.cos(angle) * 10.5,
        4.4 + Math.sin(elapsed * 0.4) * 0.5,
        focusPos.z + Math.sin(angle) * 10.5,
      );
      this.camera.position.lerp(_camTargetPos, 0.08);
      _camLookTarget.set(focusPos.x, 1.4, focusPos.z);
      this.camera.lookAt(_camLookTarget);
      this.guideArrow.visible = false;
      lagosAudio.updateEngine(0, false, false, this.activeVehicle);
      return;
    }

    if (this.phase !== 'playing') {
      lagosAudio.updateEngine(0, false, false, this.activeVehicle);
      return;
    }

    // Live 042 In-Game Clock (1 game minute every 0.55s)
    this.clockAccum += dt;
    while (this.clockAccum >= 0.55) {
      this.clockAccum -= 0.55;
      this.minute += 1;
      if (this.minute >= 60) {
        this.minute = 0;
        this.hour += 1;
        this.onHourAdvance?.();
        if (this.hour >= 24) {
          this.hour = 0;
          this.dayNumber += 1;
          this.onDayAdvance?.(this.dayNumber);
        }
      }
    }

    // EEDC (NEPA) Grid Outage Simulation + Generator Fuel Drain
    this.eedcTimer -= dt;
    if (this.eedcTimer <= 0) {
      this.eedcGridOn = !this.eedcGridOn;
      this.eedcTimer = this.eedcGridOn ? 46 : 26;
      if (!this.eedcGridOn && !this.ownedFurniture.includes('solar_inverter')) {
        this.liveChatter = this.generatorOn
          ? 'EEDC Update: Grid blinked, your home Generator kicked in!'
          : 'EEDC Update: Light taken in Independence Layout! Switch ON your Generator.';
        if (this.insideVenue === 'home') {
          this.showToast(
            this.generatorOn ? 'EEDC off — Generator holding light!' : 'EEDC took light! Use breaker or Solar.',
            this.generatorOn ? 'gold' : 'rose',
          );
        }
      } else if (this.eedcGridOn) {
        this.liveChatter = '042 Neighborhood Shout: "UP NEPA!! EEDC just restored light!"';
        if (this.insideVenue === 'home') {
          this.showToast('UP NEPA! EEDC light restored.', 'emerald');
        }
      }
      this.syncHomePowerVisuals();
    }

    if (
      this.generatorOn &&
      !this.eedcGridOn &&
      !this.ownedFurniture.includes('solar_inverter') &&
      this.generatorFuel > 0
    ) {
      this.generatorFuel = Math.max(0, this.generatorFuel - dt * 1.15);
      if (this.generatorFuel <= 0) {
        this.generatorOn = false;
        this.syncHomePowerVisuals();
        this.showToast('Home Generator ran out of fuel!', 'rose');
      }
    }

    // Periodic Random Enugu City Events (while roaming streets)
    if (this.insideVenue === null) {
      this.eventTimer -= dt;
      if (this.eventTimer <= 0) {
        this.eventTimer = 58;
        const picked = ENUGU_RANDOM_EVENTS[Math.floor(Math.random() * ENUGU_RANDOM_EVENTS.length)];
        this.onRandomEvent?.(picked);
      }
    }

    // Gentle life-sim needs decay (hunger, hygiene, health)
    this.hunger = Math.max(0, this.hunger - 0.2 * dt);
    this.hygiene = Math.max(0, this.hygiene - 0.12 * dt);
    if (this.hunger < 20 || this.hygiene < 20) {
      this.mood = Math.max(0, this.mood - 0.35 * dt);
      this.health = Math.max(15, this.health - 0.18 * dt);
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastMessage = null;
    }

    if (this.bankAlertTimer > 0) {
      this.bankAlertTimer -= dt;
      if (this.bankAlertTimer <= 0) this.bankAlert = null;
    }

    this.chatterTimer -= dt;
    if (this.chatterTimer <= 0) {
      this.chatterTimer = 11;
      this.liveChatter = AMBIENT_CHATTER[Math.floor(Math.random() * AMBIENT_CHATTER.length)];
    }

    if (this.insideVenue !== null) {
      this.guideArrow.visible = false;
      this.rainPoints.visible = false;
      this.updateInterior(dt, elapsed);
      this.updateCamera(dt);
      const sunPreset = TIME_PRESETS[this.timeOfDay].sunPos;
      this.sunLight.position.set(
        INTERIOR_ORIGIN.x + sunPreset[0],
        sunPreset[1],
        INTERIOR_ORIGIN.z + sunPreset[2],
      );
      this.sunLight.target.position.copy(INTERIOR_ORIGIN);
    } else {
      const hasNavTarget = Boolean((this.hustleActive && this.mission) || this.gpsTarget);
      this.guideArrow.visible = hasNavTarget;
      this.rainPoints.visible = this.weatherMode === 'rain';
      if (this.isOnFoot) {
        this.updateOnFoot(dt, elapsed);
      } else {
        this.updateDriving(dt);
      }

      if (this.hustleActive && this.mission) {
        this.updateMission(dt);
      } else if (this.gpsTarget) {
        const activePos = this.isOnFoot ? this.playerPos : this.vehiclePos;
        this.guideArrow.position.set(activePos.x, this.isOnFoot ? 2.5 : 3.2, activePos.z);
        this.guideArrow.lookAt(this.gpsTarget.x, this.guideArrow.position.y, this.gpsTarget.z);
        if (Math.hypot(this.gpsTarget.x - activePos.x, this.gpsTarget.z - activePos.z) < 8) {
          this.showToast(`Arrived at ${this.gpsTarget.label}!`, 'emerald');
          this.gpsTarget = null;
          this.updateBeaconAppearance();
        }
      }

      this.checkCollectibles();
      this.checkFoodStalls(dt);
      this.checkServiceBays(dt);
      this.checkFrscZones(dt);
      this.updateCamera(dt);

      const activePos = this.isOnFoot ? this.playerPos : this.vehiclePos;
      const sunPreset = TIME_PRESETS[this.timeOfDay].sunPos;
      this.sunLight.position.set(activePos.x + sunPreset[0], sunPreset[1], activePos.z + sunPreset[2]);
      this.sunLight.target.position.set(activePos.x, 0, activePos.z);
    }

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private updateRain(dt: number) {
    if (!this.rainPoints.visible) return;
    const anchor = this.isOnFoot ? this.playerPos : this.vehiclePos;
    this.rainPoints.position.set(anchor.x, 0, anchor.z);
    const pos = this.rainPoints.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 1] -= 34 * dt;
      arr[i] -= 4 * dt;
      if (arr[i + 1] < 0) {
        arr[i + 1] = 26 + Math.random() * 4;
        arr[i] = (Math.random() - 0.5) * 90;
      }
    }
    pos.needsUpdate = true;
  }

  private updatePedestrians(dt: number, elapsed: number) {
    const rainMult = this.weatherMode === 'rain' ? 1.35 : 1.0;
    for (const p of this.pedestrians) {
      if (p.reactTimer > 0) {
        p.reactTimer -= dt;
      }
      const strideSpeed = p.speed * rainMult;
      p.x += p.dir * strideSpeed * dt;
      if (p.dir === 1 && p.x > 210) {
        p.dir = -1;
        p.rig.group.rotation.y = Math.PI / 2;
      } else if (p.dir === -1 && p.x < -210) {
        p.dir = 1;
        p.rig.group.rotation.y = -Math.PI / 2;
      }

      p.rig.group.position.x = p.x;
      p.rig.group.position.y = p.reactTimer > 0 ? Math.abs(Math.sin(elapsed * 14)) * 0.25 : 0;

      const swing = Math.sin(elapsed * 6.5 * rainMult + p.phaseOffset) * 0.58;
      p.rig.leftLeg.rotation.x = swing;
      p.rig.rightLeg.rotation.x = -swing;
      p.rig.leftArm.rotation.x = -swing * 0.75;
      p.rig.rightArm.rotation.x = swing * 0.75;
    }

    // Update named sidewalk neighbors & hawkers + detect proximity prompt on foot
    let closestPrompt: StreetPrompt | null = null;
    let closestDist = 3.8;
    for (const n of this.streetNeighbors) {
      n.x += n.dir * n.speed * dt;
      if (n.dir === 1 && n.x > n.maxX) {
        n.dir = -1;
        n.rig.group.rotation.y = Math.PI / 2;
      } else if (n.dir === -1 && n.x < n.minX) {
        n.dir = 1;
        n.rig.group.rotation.y = -Math.PI / 2;
      }
      n.rig.group.position.x = n.x;
      const swing = Math.sin(elapsed * 5.6 + n.phaseOffset) * 0.45;
      n.rig.leftLeg.rotation.x = swing;
      n.rig.rightLeg.rotation.x = -swing;
      n.rig.leftArm.rotation.x = -swing * 0.65;
      n.rig.rightArm.rotation.x = swing * 0.65;

      if (this.insideVenue === null && this.isOnFoot) {
        const dist = Math.hypot(this.playerPos.x - n.x, this.playerPos.z - n.z);
        if (dist < closestDist) {
          closestDist = dist;
          closestPrompt = {
            npcId: n.npcId,
            isHawker: n.isHawker,
            label: n.isHawker ? `Buy Snack from ${n.name} (₦250)` : `Talk with ${n.name}`,
          };
        }
      }
    }
    this.streetPrompt = closestPrompt;
  }

  private updateDriving(dt: number) {
    const spec = VEHICLE_SPECS[this.activeVehicle];
    const engineMult = 1 + this.upgrades.engine * 0.14;
    const jobFuelMult = this.activeJob === 'driver' ? 0.85 : 1.0;
    const fuelDrainMult = (1 - this.upgrades.tank * 0.18) * jobFuelMult;
    const suspMitigation = 1 - this.upgrades.suspension * 0.22;

    const up = this.keys['KeyW'] || this.keys['ArrowUp'];
    const down = this.keys['KeyS'] || this.keys['ArrowDown'];
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    const boosting =
      (this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.virtualInput.boost) &&
      this.fuel > 2 &&
      this.energy > 5;

    let throttle = (up ? 1 : 0) - (down ? 1 : 0);
    if (throttle === 0) throttle = this.virtualInput.throttle;
    let steer = (left ? 1 : 0) - (right ? 1 : 0);
    if (steer === 0) steer = this.virtualInput.steer;

    if (this.fuel <= 0) {
      throttle = Math.min(throttle, 0.36);
      if (Math.abs(this.vehicleSpeed) < 1.5) {
        this.fuelRescueTimer += dt;
        if (this.fuelRescueTimer > 2.2) {
          this.fuelRescueTimer = 0;
          const cost = this.naira >= 100 ? 100 : 0;
          if (cost > 0) {
            this.naira -= cost;
            this.onMissionCash?.(-cost, this.completedTrips);
          }
          this.fuel = 35;
          lagosAudio.playPickupChime();
          this.showToast(
            cost > 0
              ? 'Roadside keg vendor! +35% Fuel (-₦100)'
              : '042 Driver Solidarity! Free +35% Fuel splash',
            'gold',
          );
        }
      }
    } else {
      this.fuelRescueTimer = 0;
    }

    const energyFactor = this.energy < 15 ? 0.82 : 1.0;
    const boostMult = boosting && throttle > 0 ? 1.28 : 1.0;
    const maxSpd = spec.maxSpeed * engineMult * boostMult * energyFactor;

    if (throttle > 0) {
      this.vehicleSpeed += throttle * spec.accel * engineMult * boostMult * dt;
    } else if (throttle < 0) {
      this.vehicleSpeed += throttle * spec.accel * 1.15 * dt;
    } else {
      this.vehicleSpeed = THREE.MathUtils.damp(this.vehicleSpeed, 0, 2.2, dt);
    }

    this.vehicleSpeed = THREE.MathUtils.clamp(this.vehicleSpeed, -maxSpd * 0.38, maxSpd);

    const gripFactor = this.weatherMode === 'rain' ? 0.86 : 1.0;
    const speedFactor = THREE.MathUtils.clamp(Math.abs(this.vehicleSpeed) / 7, 0.25, 1.0);
    const turnDir = this.vehicleSpeed >= -0.2 ? 1 : -1;
    if (Math.abs(this.vehicleSpeed) > 0.4) {
      this.vehicleHeading += steer * spec.turnSpeed * speedFactor * gripFactor * turnDir * dt;
    }

    const fwdX = -Math.sin(this.vehicleHeading);
    const fwdZ = -Math.cos(this.vehicleHeading);

    this.vehiclePos.x += fwdX * this.vehicleSpeed * dt;
    this.vehiclePos.z += fwdZ * this.vehicleSpeed * dt;

    // Interconnected Road Network Bounds (Central + North Udi Bypass + South Coal Camp Bypass)
    if (this.vehiclePos.z < -58.5) {
      this.vehiclePos.z = -58.5;
      this.vehicleSpeed *= 0.7;
    } else if (this.vehiclePos.z > 58.5) {
      this.vehiclePos.z = 58.5;
      this.vehicleSpeed *= 0.7;
    }
    if (this.vehiclePos.x < -218) {
      this.vehiclePos.x = -218;
      this.vehicleSpeed *= 0.65;
    } else if (this.vehiclePos.x > 218) {
      this.vehiclePos.x = 218;
      this.vehicleSpeed *= 0.65;
    }

    // Soft deflection around West (-205, 0) and East (+205, 0) roundabout center islands
    for (const rx of [-205, 205]) {
      const dx = this.vehiclePos.x - rx;
      const dz = this.vehiclePos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 6.4 && dist > 0.01) {
        const push = (6.4 - dist) / dist;
        this.vehiclePos.x += dx * push;
        this.vehiclePos.z += dz * push;
        this.vehicleSpeed *= 0.75;
      }
    }

    if (Math.abs(this.vehicleSpeed) > 1) {
      const burn = (0.4 + (boosting ? 0.8 : 0)) * fuelDrainMult * dt;
      this.fuel = Math.max(0, this.fuel - burn);
      this.energy = Math.max(0, this.energy - 0.3 * dt);
    }

    for (const pot of this.potholes) {
      if (pot.cooldown > 0) {
        pot.cooldown -= dt;
        continue;
      }
      const dist = Math.hypot(this.vehiclePos.x - pot.x, this.vehiclePos.z - pot.z);
      if (dist < pot.radius + spec.width * 0.35 && Math.abs(this.vehicleSpeed) > 8) {
        pot.cooldown = 2.0;
        const dmg = 5.0 * suspMitigation;
        this.hull = Math.max(0, this.hull - dmg);
        this.vehicleSpeed *= 0.72;
        this.shakeIntensity = 0.45;
        lagosAudio.playImpact(0.5);
        this.showToast('Pothole hit! Watch the red-earth dip.', 'rose');
      }
    }

    for (const t of this.traffic) {
      const dx = Math.abs(this.vehiclePos.x - (t.x + (t.axis === 'z' ? t.swerveOffset : 0)));
      const dz = Math.abs(this.vehiclePos.z - (t.z + (t.axis === 'x' ? t.swerveOffset : 0)));
      const hitW = t.axis === 'x' ? t.halfLen + spec.length * 0.38 : 1.15 + spec.width * 0.38;
      const hitD = t.axis === 'x' ? 1.15 + spec.width * 0.38 : t.halfLen + spec.length * 0.38;
      if (dx < hitW && dz < hitD) {
        if (t.axis === 'x') {
          this.vehiclePos.z += (this.vehiclePos.z >= t.z ? 1 : -1) * 1.4;
        } else {
          this.vehiclePos.x += (this.vehiclePos.x >= t.x ? 1 : -1) * 1.4;
        }
        const relSpeed = Math.abs(this.vehicleSpeed - t.currentSpeed * t.dir);
        if (relSpeed > 6) {
          this.hull = Math.max(0, this.hull - Math.min(18, relSpeed * 0.45 * suspMitigation));
          this.shakeIntensity = 0.65;
          lagosAudio.playImpact(0.9);
          this.combo = 1;
          this.showToast('Traffic bump! Easy on the lane change.', 'rose');
        }
        this.vehicleSpeed *= 0.4;
      }
    }

    this.vehicleRig.group.position.copy(this.vehiclePos);
    this.vehicleRig.group.rotation.y = this.vehicleHeading;
    this.vehicleRig.group.rotation.z = THREE.MathUtils.damp(
      this.vehicleRig.group.rotation.z,
      steer * Math.min(1, Math.abs(this.vehicleSpeed) / 20) * 0.06,
      8,
      dt,
    );
    this.vehicleRig.wheels.forEach((w) => {
      w.rotation.x -= this.vehicleSpeed * dt * 1.8;
    });

    this.vehicleRig.taillightMat.emissiveIntensity = throttle < 0 ? 2.2 : 0.45;
    lagosAudio.updateEngine(this.vehicleSpeed / spec.maxSpeed, true, false, this.activeVehicle);

    // Game Never Ends: Automatic Coal Camp Roadside Recovery if hull reaches 0
    if (this.hull <= 0) {
      const towCost = this.naira >= 150 ? 150 : 0;
      if (towCost > 0) {
        this.naira -= towCost;
        this.onMissionCash?.(-towCost, this.completedTrips);
      }
      this.hull = 55;
      this.vehicleSpeed = 0;
      this.shakeIntensity = 0.4;
      lagosAudio.playPickupChime();
      this.liveChatter = 'Coal Camp Mechanic: "We patched your ride right on the road — keep moving!"';
      this.showToast(
        towCost > 0
          ? 'Coal Camp Roadside Recovery! Hull patched to 55% (-₦150)'
          : '042 Street Brotherhood Repair! Hull patched to 55%',
        'gold',
      );
      this.emitHud();
    }
  }

  private updateInterior(dt: number, elapsed: number) {
    if (!this.interiorStage) return;
    if (this.interiorStage.fanBlade && (this.insideVenue !== 'home' || this.isHomePowered())) {
      this.interiorStage.fanBlade.rotation.y += dt * 4.8;
    }
    if (this.interiorStage.waterfallMesh) {
      this.interiorStage.waterfallMesh.position.y = 2.3 + Math.sin(elapsed * 9) * 0.12;
    }
    if (this.interiorStage.animatedActor) {
      this.interiorStage.animatedActor.position.x = Math.sin(elapsed * 1.8) * 1.4;
      this.interiorStage.animatedActor.rotation.y += dt * 2.5;
    }
    if (this.spouseRig) {
      this.spouseRig.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 3.5) * 0.2;
    }

    // Move player cleanly inside room boundaries & resolve solid furniture/wall colliders
    const up = this.keys['KeyW'] || this.keys['ArrowUp'];
    const down = this.keys['KeyS'] || this.keys['ArrowDown'];
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];

    let moveZ = (up ? 1 : 0) - (down ? 1 : 0);
    if (moveZ === 0) moveZ = this.virtualInput.throttle;
    let steer = (left ? 1 : 0) - (right ? 1 : 0);
    if (steer === 0) steer = this.virtualInput.steer;

    if (this.isSitting && (Math.abs(moveZ) > 0.1 || Math.abs(steer) > 0.1)) {
      this.isSitting = false;
      this.charRig.group.position.y = 0;
    }

    if (this.isSitting) {
      this.charRig.group.position.set(this.playerPos.x, -0.22, this.playerPos.z);
      this.charRig.group.rotation.y = this.playerHeading;
      this.charRig.leftLeg.rotation.x = Math.PI / 2;
      this.charRig.rightLeg.rotation.x = Math.PI / 2;
      this.charRig.leftArm.rotation.x = -0.35;
      this.charRig.rightArm.rotation.x = -0.6 + Math.sin(elapsed * 5) * 0.22;
    } else {
      this.playerHeading += steer * 3.1 * dt;
      const speed = 5.4 * moveZ;
      this.playerPos.x += -Math.sin(this.playerHeading) * speed * dt;
      this.playerPos.z += -Math.cos(this.playerHeading) * speed * dt;
      this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x, -9.6, 9.6);
      this.playerPos.z = THREE.MathUtils.clamp(
        this.playerPos.z,
        INTERIOR_ORIGIN.z - 7.1,
        INTERIOR_ORIGIN.z + 7.4,
      );

      // Circle vs AABB collision against interior furniture & partition walls
      const r = 0.42;
      for (let iter = 0; iter < 2; iter++) {
        let lx = this.playerPos.x - INTERIOR_ORIGIN.x;
        let lz = this.playerPos.z - INTERIOR_ORIGIN.z;
        for (const box of this.interiorStage.colliders) {
          const minX = box.minX - r;
          const maxX = box.maxX + r;
          const minZ = box.minZ - r;
          const maxZ = box.maxZ + r;
          if (lx > minX && lx < maxX && lz > minZ && lz < maxZ) {
            const dLeft = lx - minX;
            const dRight = maxX - lx;
            const dTop = lz - minZ;
            const dBot = maxZ - lz;
            const m = Math.min(dLeft, dRight, dTop, dBot);
            if (m === dLeft) lx = minX;
            else if (m === dRight) lx = maxX;
            else if (m === dTop) lz = minZ;
            else lz = maxZ;
          }
        }
        this.playerPos.x = THREE.MathUtils.clamp(INTERIOR_ORIGIN.x + lx, -9.6, 9.6);
        this.playerPos.z = THREE.MathUtils.clamp(
          INTERIOR_ORIGIN.z + lz,
          INTERIOR_ORIGIN.z - 7.1,
          INTERIOR_ORIGIN.z + 7.4,
        );
      }

      this.charRig.group.position.set(this.playerPos.x, 0, this.playerPos.z);
      this.charRig.group.rotation.y = this.playerHeading;

      const stride = Math.abs(moveZ) > 0.1 ? Math.sin(elapsed * 9.5) * 0.6 : 0;
      this.charRig.leftLeg.rotation.x = stride;
      this.charRig.rightLeg.rotation.x = -stride;
      this.charRig.leftArm.rotation.x = -stride * 0.75;
      this.charRig.rightArm.rotation.x = stride * 0.75;
    }

    // Animate 3D customers walking in, waiting at counter, and walking out
    const counter = this.interiorStage.counterPos;
    for (const c of this.interiorCustomers) {
      let tx = INTERIOR_ORIGIN.x + counter.x;
      let tz = INTERIOR_ORIGIN.z + counter.z + 0.35 + c.slotIndex * 1.45;
      if (c.slotIndex > 0 && c.state !== 'served') {
        tx += c.slotIndex % 2 === 1 ? 0.55 : -0.55;
      }
      if (c.state === 'served') {
        tx = INTERIOR_ORIGIN.x + (c.slotIndex - 1) * 0.5;
        tz = INTERIOR_ORIGIN.z + 7.2;
      }

      const dx = tx - c.x;
      const dz = tz - c.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.16) {
        const step = Math.min(dist, 2.35 * dt);
        c.x += (dx / dist) * step;
        c.z += (dz / dist) * step;
        c.rig.group.position.set(c.x, 0, c.z);
        c.rig.group.rotation.y = Math.atan2(-dx, -dz);

        const cSwing = Math.sin(elapsed * 7 + c.phaseOffset) * 0.55;
        c.rig.leftLeg.rotation.x = cSwing;
        c.rig.rightLeg.rotation.x = -cSwing;
        c.rig.leftArm.rotation.x = -cSwing * 0.75;
        c.rig.rightArm.rotation.x = cSwing * 0.75;
      } else {
        c.rig.leftLeg.rotation.x = 0;
        c.rig.rightLeg.rotation.x = 0;
        c.rig.leftArm.rotation.x = 0;
        if (c.state === 'entering') {
          c.state = 'waiting';
          c.rig.group.rotation.y = 0;
        } else if (c.state === 'served') {
          c.state = 'entering';
          c.x = INTERIOR_ORIGIN.x + (Math.random() - 0.5) * 1.6;
          c.z = INTERIOR_ORIGIN.z + 7.1;
          c.name =
            INTERIOR_CUSTOMER_NAMES[Math.floor(Math.random() * INTERIOR_CUSTOMER_NAMES.length)];
        }
        if (c.state === 'waiting' && c.slotIndex === 0) {
          c.rig.rightArm.rotation.x = -0.8 + Math.sin(elapsed * 5 + c.phaseOffset) * 0.25;
        } else {
          c.rig.rightArm.rotation.x = 0;
        }
      }
    }

    this.interiorPrompt = this.findNearestInteriorZone();
    lagosAudio.updateEngine(0, true, true, this.activeVehicle);
  }

  private updateOnFoot(dt: number, elapsed: number) {
    const up = this.keys['KeyW'] || this.keys['ArrowUp'];
    const down = this.keys['KeyS'] || this.keys['ArrowDown'];
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    const sprinting =
      (this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.virtualInput.boost) &&
      this.energy > 5;

    let moveZ = (up ? 1 : 0) - (down ? 1 : 0);
    if (moveZ === 0) moveZ = this.virtualInput.throttle;
    let steer = (left ? 1 : 0) - (right ? 1 : 0);
    if (steer === 0) steer = this.virtualInput.steer;

    this.playerHeading += steer * 3.0 * dt;
    const fitBonus = this.fitness >= 60 ? 1.22 : 1.0;
    const speed = (sprinting ? 10.5 * fitBonus : 6.2) * moveZ;

    this.playerPos.x += -Math.sin(this.playerHeading) * speed * dt;
    this.playerPos.z += -Math.cos(this.playerHeading) * speed * dt;
    this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x, -218, 218);
    this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z, -60, 60);

    if (Math.abs(moveZ) > 0.1) {
      const sprintDrain = this.fitness >= 60 ? 0.85 : 1.2;
      this.energy = Math.max(0, this.energy - (sprinting ? sprintDrain : 0.45) * dt);
    }

    this.charRig.group.position.copy(this.playerPos);
    this.charRig.group.rotation.y = this.playerHeading;

    const stride = Math.abs(moveZ) > 0.1 ? Math.sin(elapsed * (sprinting ? 14 : 9)) * 0.65 : 0;
    this.charRig.leftLeg.rotation.x = stride;
    this.charRig.rightLeg.rotation.x = -stride;
    this.charRig.leftArm.rotation.x = -stride * 0.8;
    this.charRig.rightArm.rotation.x = stride * 0.8;

    lagosAudio.updateEngine(0, true, true, this.activeVehicle);
  }

  private updateTraffic(dt: number, elapsed: number) {
    // Animate and update Police Patrol cruisers + Stop-and-Search trigger
    const flash = Math.sin(elapsed * 14) > 0;
    for (const p of this.policePatrols) {
      p.beaconRed.emissiveIntensity = flash ? 2.2 : 0.15;
      p.beaconBlue.emissiveIntensity = flash ? 0.15 : 2.2;
      p.x += p.dir * p.speed * dt;
      if (p.dir === 1 && p.x > 216) p.x = -216;
      if (p.dir === -1 && p.x < -216) p.x = 216;
      p.mesh.position.x = p.x;
      if (p.cooldown > 0) p.cooldown -= dt;

      if (
        this.phase === 'playing' &&
        this.insideVenue === null &&
        !this.isOnFoot &&
        p.cooldown <= 0 &&
        Math.hypot(this.vehiclePos.x - p.x, this.vehiclePos.z - p.z) < 7.8
      ) {
        p.cooldown = 42;
        this.onPoliceStop?.();
      }
    }

    for (let i = 0; i < this.traffic.length; i++) {
      const a = this.traffic[i];
      if (a.swerveTimer > 0) {
        a.swerveTimer -= dt;
        if (a.swerveTimer <= 0) a.swerveOffset = 0;
      }

      let targetSpeed = a.baseSpeed;
      for (let j = 0; j < this.traffic.length; j++) {
        if (i === j) continue;
        const b = this.traffic[j];
        if (b.axis !== a.axis || b.dir !== a.dir) continue;
        if (a.axis === 'x' && Math.abs(b.z - a.z) > 1.5) continue;
        if (a.axis === 'z' && Math.abs(b.x - a.x) > 1.5) continue;
        const aheadDist = a.axis === 'x' ? (b.x - a.x) * a.dir : (b.z - a.z) * a.dir;
        if (aheadDist > 0 && aheadDist < 14) {
          targetSpeed = Math.min(targetSpeed, b.currentSpeed * 0.85);
        }
      }

      a.currentSpeed = THREE.MathUtils.damp(a.currentSpeed, targetSpeed, 3.5, dt);
      if (a.axis === 'x') {
        a.x += a.dir * a.currentSpeed * dt;
        if (a.dir === 1 && a.x > 218) a.x = -218;
        if (a.dir === -1 && a.x < -218) a.x = 218;
        a.mesh.position.x = a.x;
        a.mesh.position.z = THREE.MathUtils.damp(a.mesh.position.z, a.z + a.swerveOffset, 4, dt);
      } else {
        a.z += a.dir * a.currentSpeed * dt;
        if (a.dir === 1 && a.z > 58) a.z = -58;
        if (a.dir === -1 && a.z < -58) a.z = 58;
        a.mesh.position.z = a.z;
        a.mesh.position.x = THREE.MathUtils.damp(a.mesh.position.x, a.x + a.swerveOffset, 4, dt);
      }
    }
  }

  private updateMission(dt: number) {
    if (!this.mission) return;

    this.mission.timeRemaining -= dt;
    const activePos = this.isOnFoot ? this.playerPos : this.vehiclePos;
    const target =
      this.mission.stage === 'to_pickup' ? this.mission.pickup : this.mission.dropoff;
    const dist = Math.hypot(target.x - activePos.x, target.z - activePos.z);
    this.mission.distanceMeters = Math.round(dist);

    this.guideArrow.position.set(activePos.x, this.isOnFoot ? 2.5 : 3.2, activePos.z);
    this.guideArrow.lookAt(target.x, this.guideArrow.position.y, target.z);

    if (this.mission.timeRemaining <= 0) {
      this.combo = 1;
      this.showToast('Passenger boarded another 042 Keke!', 'rose');
      this.assignNewMission();
      return;
    }

    const speedCheck = this.isOnFoot || Math.abs(this.vehicleSpeed) < 16;
    if (dist <= target.radius && speedCheck) {
      if (this.mission.stage === 'to_pickup') {
        this.mission.stage = 'to_dropoff';
        this.mission.timeRemaining = Math.min(
          this.mission.totalTime + 12,
          this.mission.timeRemaining + 18,
        );
        lagosAudio.playPickupChime();
        this.updateBeaconAppearance();
        this.liveChatter = `${this.mission.passengerName}: "Oga, drop me at ${this.mission.dropoff.name} sharp!"`;
        this.showToast(
          `${this.mission.passengerName} boarded! Head to ${this.mission.dropoff.name}.`,
          'gold',
        );
      } else {
        const speedBonus = this.mission.timeRemaining > 12 ? 350 : 0;
        let jobMult = 1.0;
        let flatJobBonus = 0;
        if (this.activeJob === 'driver') jobMult = 1.15;
        else if (this.activeJob === 'courier' && this.mission.timeRemaining > 10) jobMult = 1.25;
        else if (this.activeJob === 'banker') flatJobBonus = 300;
        else if (this.activeJob === 'civil_servant') jobMult = 1.1;
        else if (this.activeJob === 'hotel_manager') jobMult = 1.35;
        else if (this.activeJob === 'developer') jobMult = 1.3;

        const moodMult = this.mood >= 70 ? 1.2 : 1.0;
        const usedVip = this.vipTripsRemaining > 0;
        const vipMult = usedVip ? 1.25 : 1.0;
        if (usedVip) this.vipTripsRemaining -= 1;

        const earned = Math.round(
          (this.mission.baseFare + speedBonus) *
            (1 + (this.combo - 1) * 0.25) *
            jobMult *
            moodMult *
            vipMult +
            flatJobBonus,
        );
        const houseDividend = HOUSE_STAGES[this.houseStage]?.passiveDividend ?? 0;

        this.naira += earned;
        this.bankBalance += houseDividend;
        this.totalEarned += earned + houseDividend;
        this.completedTrips += 1;
        this.fame += this.mood >= 70 ? 3 : 2;
        this.combo = Math.min(5, this.combo + 1);
        this.fuel = Math.min(100, this.fuel + 12);
        lagosAudio.playCashChime();
        this.onMissionCash?.(earned, this.completedTrips, {
          bankDividend: houseDividend,
          usedVip,
          fameGain: this.mood >= 70 ? 3 : 2,
        });
        this.liveChatter = `${this.mission.passengerName}: "Daalu! Safe journey across 042!"`;
        const divNote = houseDividend > 0 ? ` · +₦${houseDividend} Rent->Bank` : '';
        this.showToast(
          `Dropped off! +₦${earned.toLocaleString()} (${this.combo}x Combo${divNote})`,
          'emerald',
        );
        this.assignNewMission();
      }
    }
  }

  private checkCollectibles() {
    const activePos = this.isOnFoot ? this.playerPos : this.vehiclePos;
    for (const c of this.collectibles) {
      if (!c.active) continue;
      if (Math.hypot(activePos.x - c.x, activePos.z - c.z) < 2.6) {
        c.active = false;
        c.mesh.visible = false;
        c.respawnTimer = 15;

        if (c.kind === 'naira') {
          const bonus = 400;
          this.naira += bonus;
          this.totalEarned += bonus;
          lagosAudio.playCashChime();
          this.onMissionCash?.(bonus, this.completedTrips);
          this.showToast('+₦400 Enugu Street Tip collected!', 'gold');
        } else if (c.kind === 'fuel') {
          this.fuel = Math.min(100, this.fuel + 40);
          lagosAudio.playPickupChime();
          this.showToast('NNPC Fuel Top-up +40%', 'emerald');
        } else {
          this.hunger = Math.min(100, this.hunger + 40);
          this.energy = Math.min(100, this.energy + 35);
          this.hull = Math.min(100, this.hull + 20);
          this.mood = Math.min(100, this.mood + 10);
          lagosAudio.playPickupChime();
          this.liveChatter = 'Mama Ngozi: "Hot Enugu Okpa & Zobo! Power for the road!"';
          this.showToast('Hot Enugu Okpa! +40% Hunger, +35% Energy & +10% Mood', 'emerald');
        }
      }
    }
  }

  private checkFoodStalls(dt: number) {
    const activePos = this.isOnFoot ? this.playerPos : this.vehiclePos;
    for (const stall of this.foodStalls) {
      if (stall.cooldown > 0) {
        stall.cooldown -= dt;
        continue;
      }
      if (
        Math.hypot(activePos.x - stall.x, activePos.z - stall.z) < 4.8 &&
        (this.hunger < 90 || this.energy < 90 || this.mood < 90) &&
        (this.isOnFoot || Math.abs(this.vehicleSpeed) < 12)
      ) {
        stall.cooldown = 16;
        this.hunger = Math.min(100, this.hunger + 50);
        this.energy = 100;
        this.mood = Math.min(100, this.mood + 20);
        lagosAudio.playPickupChime();
        this.liveChatter = `${stall.name}: "Fresh plate served! Eat well and enjoy 042."`;
        this.showToast(`Stopped at ${stall.name} — +50% Hunger, Energy 100%!`, 'emerald');
      }
    }
  }

  private checkServiceBays(dt: number) {
    if (this.isOnFoot) return;
    for (const bay of this.serviceBays) {
      if (bay.cooldown > 0) {
        bay.cooldown -= dt;
        continue;
      }
      if (Math.hypot(this.vehiclePos.x - bay.x, this.vehiclePos.z - bay.z) < 4.8) {
        if (bay.kind === 'fuel' && this.fuel < 95) {
          bay.cooldown = 12;
          const cost = this.naira >= 200 ? 200 : 0;
          if (cost > 0) {
            this.naira -= cost;
            this.onMissionCash?.(-cost, this.completedTrips);
          }
          this.fuel = 100;
          lagosAudio.playPickupChime();
          this.showToast(
            cost > 0 ? 'NNPC 042 Station: Tank 100% (-₦200)' : 'NNPC Courtesy Refill: Tank 100%',
            'emerald',
          );
        } else if (bay.kind === 'mechanic' && this.hull < 95) {
          bay.cooldown = 12;
          const cost = this.naira >= 250 ? 250 : 0;
          if (cost > 0) {
            this.naira -= cost;
            this.onMissionCash?.(-cost, this.completedTrips);
          }
          this.hull = 100;
          lagosAudio.playPickupChime();
          this.showToast(
            cost > 0 ? 'Coal Camp Mechanic: Hull 100% (-₦250)' : 'Coal Camp Courtesy Repair: Hull 100%',
            'emerald',
          );
        }
      }
    }
  }

  private checkFrscZones(dt: number) {
    if (this.isOnFoot) return;
    for (const z of this.frscZones) {
      if (z.cooldown > 0) {
        z.cooldown -= dt;
        continue;
      }
      const dx = Math.abs(this.vehiclePos.x - z.x);
      const dz = Math.abs(this.vehiclePos.z);
      if (dx < 2.2 && dz < 14) {
        z.cooldown = 10;
        const speedKmh = Math.round(Math.abs(this.vehicleSpeed) * 3.1);
        if (this.activeJob === 'civil_servant') {
          const stipend = 350;
          this.naira += stipend;
          this.totalEarned += stipend;
          this.onMissionCash?.(stipend, this.completedTrips);
          lagosAudio.playCashChime();
          this.liveChatter = 'FRSC Officer: "Secretariat Official! Safe passage & clearance (+₦350)."';
          this.showToast('State Secretariat FRSC Clearance (+₦350)', 'emerald');
        } else if (speedKmh > 72) {
          const baseFine = this.hasPermit ? 250 : 500;
          const fine = Math.min(this.naira, baseFine);
          this.naira -= fine;
          this.onMissionCash?.(-fine, this.completedTrips);
          lagosAudio.playImpact(0.4);
          this.liveChatter = this.hasPermit
            ? 'FRSC Officer: "042 Permit noted — reduced fine ₦250. Slow down!"'
            : 'FRSC Officer: "Exceeding 65 km/h speed limit! Pay ₦500 fine."';
          this.showToast(`FRSC Speeding Fine (-₦${fine}) — Slow at checkpoints!`, 'rose');
        } else {
          const bonus = 250;
          this.naira += bonus;
          this.totalEarned += bonus;
          this.onMissionCash?.(bonus, this.completedTrips);
          lagosAudio.playCashChime();
          this.liveChatter = 'FRSC Officer: "Good driving, 042 citizen! Safe Driver bonus."';
          this.showToast('FRSC Safe Speed Bonus (+₦250)', 'emerald');
        }
      }
    }
  }

  private updateCamera(dt: number) {
    if (this.insideVenue !== null) {
      _camTargetPos.set(
        this.playerPos.x * 0.45,
        5.8,
        INTERIOR_ORIGIN.z + 11.2,
      );
      _camLookTarget.set(this.playerPos.x * 0.5, 1.5, INTERIOR_ORIGIN.z - 2.0);
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camTargetPos.x, 7.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camTargetPos.y, 7.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camTargetPos.z, 7.5, dt);
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 54, 5, dt);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(_camLookTarget);
      return;
    }

    const targetPos = this.isOnFoot ? this.playerPos : this.vehiclePos;
    const heading = this.isOnFoot ? this.playerHeading : this.vehicleHeading;

    const fwdX = -Math.sin(heading);
    const fwdZ = -Math.cos(heading);

    if (this.cameraMode === 'chase') {
      const dist = this.isOnFoot ? 5.8 : 9.6;
      const height = this.isOnFoot ? 3.1 : 4.2;
      _camTargetPos.set(targetPos.x - fwdX * dist, height, targetPos.z - fwdZ * dist);
      _camLookTarget.set(targetPos.x + fwdX * 7, 1.5, targetPos.z + fwdZ * 7);
    } else if (this.cameraMode === 'hood') {
      _camTargetPos.set(
        targetPos.x + fwdX * 0.4,
        this.isOnFoot ? 1.75 : 2.1,
        targetPos.z + fwdZ * 0.4,
      );
      _camLookTarget.set(targetPos.x + fwdX * 18, 1.3, targetPos.z + fwdZ * 18);
    } else {
      _camTargetPos.set(targetPos.x - 10, 22, targetPos.z + 24);
      _camLookTarget.set(targetPos.x, 0.8, targetPos.z);
    }

    if (this.shakeIntensity > 0.01) {
      _camTargetPos.x += (Math.random() - 0.5) * this.shakeIntensity;
      _camTargetPos.y += (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 9, dt);
    }

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camTargetPos.x, 7.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camTargetPos.y, 7.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camTargetPos.z, 7.5, dt);

    const speedRatio = this.isOnFoot ? 0 : Math.min(1, Math.abs(this.vehicleSpeed) / 38);
    const desiredFov = this.cameraMode === 'aerial' ? 48 : 58 + speedRatio * 10;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, desiredFov, 5, dt);
    this.camera.updateProjectionMatrix();

    this.camera.lookAt(_camLookTarget);
  }

  private emitHud() {
    const outdoorPos = this.isOnFoot ? this.playerPos : this.vehiclePos;
    const activePos =
      this.insideVenue !== null ? this.savedExteriorVehiclePos : outdoorPos;
    let directionAngleRad = 0;
    let targetRadar: { x: number; z: number } | null = null;
    const navTarget =
      this.hustleActive && this.mission
        ? this.mission.stage === 'to_pickup'
          ? this.mission.pickup
          : this.mission.dropoff
        : this.gpsTarget;

    if (navTarget) {
      const dx = navTarget.x - activePos.x;
      const dz = navTarget.z - activePos.z;
      const heading = this.isOnFoot ? this.playerHeading : this.vehicleHeading;
      const fwdX = -Math.sin(heading);
      const fwdZ = -Math.cos(heading);
      const rightX = Math.cos(heading);
      const rightZ = -Math.sin(heading);
      directionAngleRad = Math.atan2(dx * rightX + dz * rightZ, dx * fwdX + dz * fwdZ);
      targetRadar = {
        x: THREE.MathUtils.clamp(navTarget.x / 220, -1, 1),
        z: THREE.MathUtils.clamp(navTarget.z / 60, -1, 1),
      };
    }

    const nearVehicle =
      this.insideVenue === null &&
      this.isOnFoot &&
      Math.hypot(this.playerPos.x - this.vehiclePos.x, this.playerPos.z - this.vehiclePos.z) <= 4.8;

    const nearCheckpointWarning =
      this.insideVenue === null &&
      !this.isOnFoot &&
      Math.abs(this.vehiclePos.z) < 16 &&
      this.frscZones.some((z) => Math.abs(this.vehiclePos.x - z.x) < 26);

    const nearbyVenue = this.findNearbyVenue();

    this.onHudUpdate({
      phase: this.phase,
      naira: this.naira,
      bankBalance: this.bankBalance,
      speedKmh:
        this.insideVenue !== null || this.isOnFoot
          ? 0
          : Math.round(Math.abs(this.vehicleSpeed) * 3.1),
      hull: Math.round(this.hull),
      fuel: Math.round(this.fuel),
      hunger: Math.round(this.hunger),
      energy: Math.round(this.energy),
      hygiene: Math.round(this.hygiene),
      mood: Math.round(this.mood),
      fitness: Math.round(this.fitness),
      health: Math.round(this.health),
      bladder: Math.round(this.bladder),
      social: Math.round(this.social),
      fame: Math.round(this.fame),
      combo: this.combo,
      isOnFoot: this.isOnFoot,
      isSitting: this.isSitting,
      hustleActive: this.hustleActive,
      tvOn: this.tvOn,
      clock: this.getClockState(),
      gpsTarget: this.gpsTarget,
      insideVenue: this.insideVenue,
      interiorPrompt: this.interiorPrompt,
      streetPrompt: this.streetPrompt,
      customersServed: this.customersServed,
      activeVehicle: this.activeVehicle,
      activeJob: this.activeJob,
      houseStage: this.houseStage,
      vipTripsRemaining: this.vipTripsRemaining,
      hasPermit: this.hasPermit,
      mission: this.hustleActive && this.mission ? { ...this.mission } : null,
      toastMessage: this.toastMessage,
      toastTone: this.toastTone,
      bankAlert: this.bankAlert,
      liveChatter: this.liveChatter,
      nearVehiclePrompt: nearVehicle,
      nearCheckpointWarning,
      nearbyVenue,
      completedTrips: this.completedTrips,
      rankTitle: getEnuguRank(this.totalEarned),
      directionAngleRad,
      playerRadar: {
        x: THREE.MathUtils.clamp(activePos.x / 220, -1, 1),
        z: THREE.MathUtils.clamp(activePos.z / 60, -1, 1),
      },
      targetRadar,
    });
  }

  private disposeObject(obj: THREE.Object3D) {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
  }

  public dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.disposeObject(this.scene);
    this.envMap?.dispose();
    this.shadowTex?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    lagosAudio.dispose();
  }
}
