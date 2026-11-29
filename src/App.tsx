/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { lagosAudio } from './audio/lagosAudio';
import { CareerMiniGameModal } from './components/CareerMiniGameModal';
import { CityHubModal } from './components/CityHubModal';
import { GameHUD } from './components/GameHUD';
import { GarageModal } from './components/GarageModal';
import { RandomEventModal } from './components/RandomEventModal';
import { StartOverlay } from './components/StartOverlay';
import { LagosWorldScene, VirtualInputState } from './game/LagosWorldScene';
import {
  BarMenuItem,
  CameraMode,
  CareerData,
  CharacterStyle,
  FurnitureId,
  GpsTarget,
  HOME_FURNITURE_CATALOG,
  HOUSE_STAGES,
  HudSnapshot,
  INVENTORY_CATALOG,
  InteriorId,
  InventoryItemId,
  JOB_SPECS,
  JobId,
  MiniGameKind,
  NPC_CONTACTS,
  PhoneAppId,
  RENTAL_PROPERTIES,
  RandomEventChoice,
  RandomEventSpec,
  RelationshipState,
  RentalPropertyId,
  STOCK_CATALOG,
  SightseeingSpot,
  SkillCourseSpec,
  StockId,
  StreetPrompt,
  TimeOfDay,
  UpgradeLevels,
  VEHICLE_SPECS,
  VehicleId,
  VenueId,
  WeatherMode,
  getEnuguRank,
  UITheme,
  LgaLawId,
  LGA_LAWS,
  SocialPost,
  BankTransaction,
  INITIAL_GRAM_POSTS,
} from './types/game';

const STORAGE_KEY = 'enugu_state_live_career_v3';

const DEFAULT_CHARACTER: CharacterStyle = {
  name: 'Chidi',
  skinHex: 0x5c3a21,
  hairStyle: 'fade',
  outfitStyle: 'emerald_tee',
  hatStyle: 'none',
  aspiration: 'landlord',
};

const DEFAULT_INVENTORY: Record<InventoryItemId, number> = {
  pure_water: 2,
  okpa_pack: 1,
  suya_wrap: 0,
  raw_groceries: 0,
  fuel_keg: 1,
  soap_kit: 1,
};

const DEFAULT_AFFINITIES: Record<string, number> = {
  chief_okafor: 30,
  adaeze_unec: 45,
  chef_nkechi: 35,
  ifeanyi_tech: 25,
  officer_emeka: 20,
};

const DEFAULT_RELATIONSHIP: RelationshipState = {
  partnerId: null,
  stage: 'single',
  datesCompleted: 0,
  lastSpouseBonusDay: 0,
};

const DEFAULT_STOCK_HOLDINGS: Record<StockId, number> = {
  TECH042: 0,
  OGBETE: 0,
  COALBNK: 0,
  UDIENRG: 0,
  RANGERS: 0,
};

const DEFAULT_STOCK_PRICES: Record<StockId, number> = {
  TECH042: 480,
  OGBETE: 310,
  COALBNK: 620,
  UDIENRG: 840,
  RANGERS: 260,
};

const DEFAULT_CAREER: CareerData = {
  naira: 2500,
  bankBalance: 1500,
  loanDebt: 0,
  totalEarned: 2500,
  completedTrips: 0,
  customersServed: 0,
  fame: 10,
  uiTheme: 'gold',
  streakDays: 1,
  lastStreakDay: 0,
  bladder: 80,
  social: 75,
  billboardText: '042 Enugu State Live · Coal City Home of Peace & Progress',
  lgaApproval: 60,
  isLgaChairman: false,
  activeLaws: [],
  transactions: [],
  gramPosts: INITIAL_GRAM_POSTS,
  fitness: 60,
  health: 100,
  houseStage: 0,
  hasPermit: false,
  activeJob: 'citizen',
  appliedJobs: ['citizen'],
  skills: {
    hustle: 0,
    tech: 0,
    cooking: 0,
    charisma: 0,
  },
  character: DEFAULT_CHARACTER,
  ownedFurniture: [],
  inventory: DEFAULT_INVENTORY,
  npcAffinities: DEFAULT_AFFINITIES,
  relationship: DEFAULT_RELATIONSHIP,
  stockHoldings: DEFAULT_STOCK_HOLDINGS,
  stockPrices: DEFAULT_STOCK_PRICES,
  ownedProperties: [],
  dayNumber: 1,
  lastBillDay: 0,
  visitedSights: [],
  vipTripsRemaining: 0,
  lastGrantTrip: -3,
  unlockedVehicles: ['sedan'],
  activeVehicle: 'sedan',
  upgrades: {
    engine: 0,
    suspension: 0,
    tank: 0,
  },
};

function loadCareer(): CareerData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('enugu_state_live_career_v2');
    if (!raw) return DEFAULT_CAREER;
    const parsed = JSON.parse(raw) as Partial<CareerData>;
    return {
      naira: typeof parsed.naira === 'number' ? parsed.naira : DEFAULT_CAREER.naira,
      bankBalance:
        typeof parsed.bankBalance === 'number' ? parsed.bankBalance : DEFAULT_CAREER.bankBalance,
      loanDebt: typeof parsed.loanDebt === 'number' ? parsed.loanDebt : DEFAULT_CAREER.loanDebt,
      totalEarned:
        typeof parsed.totalEarned === 'number' ? parsed.totalEarned : DEFAULT_CAREER.totalEarned,
      completedTrips:
        typeof parsed.completedTrips === 'number'
          ? parsed.completedTrips
          : DEFAULT_CAREER.completedTrips,
      customersServed:
        typeof parsed.customersServed === 'number'
          ? parsed.customersServed
          : DEFAULT_CAREER.customersServed,
      fame: typeof parsed.fame === 'number' ? parsed.fame : DEFAULT_CAREER.fame,
      uiTheme: parsed.uiTheme ?? DEFAULT_CAREER.uiTheme,
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : DEFAULT_CAREER.streakDays,
      lastStreakDay: typeof parsed.lastStreakDay === 'number' ? parsed.lastStreakDay : DEFAULT_CAREER.lastStreakDay,
      bladder: typeof parsed.bladder === 'number' ? parsed.bladder : DEFAULT_CAREER.bladder,
      social: typeof parsed.social === 'number' ? parsed.social : DEFAULT_CAREER.social,
      billboardText: parsed.billboardText ?? DEFAULT_CAREER.billboardText,
      lgaApproval: typeof parsed.lgaApproval === 'number' ? parsed.lgaApproval : DEFAULT_CAREER.lgaApproval,
      isLgaChairman: typeof parsed.isLgaChairman === 'boolean' ? parsed.isLgaChairman : DEFAULT_CAREER.isLgaChairman,
      activeLaws: Array.isArray(parsed.activeLaws) ? parsed.activeLaws : DEFAULT_CAREER.activeLaws,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : DEFAULT_CAREER.transactions,
      gramPosts: Array.isArray(parsed.gramPosts) ? parsed.gramPosts : DEFAULT_CAREER.gramPosts,
      fitness: typeof parsed.fitness === 'number' ? parsed.fitness : DEFAULT_CAREER.fitness,
      health: typeof parsed.health === 'number' ? parsed.health : DEFAULT_CAREER.health,
      houseStage:
        typeof parsed.houseStage === 'number'
          ? Math.max(0, Math.min(3, parsed.houseStage))
          : DEFAULT_CAREER.houseStage,
      hasPermit: typeof parsed.hasPermit === 'boolean' ? parsed.hasPermit : DEFAULT_CAREER.hasPermit,
      activeJob: parsed.activeJob && JOB_SPECS[parsed.activeJob] ? parsed.activeJob : 'citizen',
      appliedJobs:
        Array.isArray(parsed.appliedJobs) && parsed.appliedJobs.length > 0
          ? parsed.appliedJobs.filter((j): j is JobId => Boolean(JOB_SPECS[j as JobId]))
          : DEFAULT_CAREER.appliedJobs,
      skills: {
        hustle: parsed.skills?.hustle ?? 0,
        tech: parsed.skills?.tech ?? 0,
        cooking: parsed.skills?.cooking ?? 0,
        charisma: parsed.skills?.charisma ?? 0,
      },
      character: parsed.character
        ? { ...DEFAULT_CHARACTER, ...parsed.character }
        : DEFAULT_CHARACTER,
      ownedFurniture: Array.isArray(parsed.ownedFurniture) ? parsed.ownedFurniture : [],
      inventory: {
        ...DEFAULT_INVENTORY,
        ...(parsed.inventory ?? {}),
      },
      npcAffinities: {
        ...DEFAULT_AFFINITIES,
        ...(parsed.npcAffinities ?? {}),
      },
      relationship: parsed.relationship
        ? { ...DEFAULT_RELATIONSHIP, ...parsed.relationship }
        : DEFAULT_RELATIONSHIP,
      stockHoldings: {
        ...DEFAULT_STOCK_HOLDINGS,
        ...(parsed.stockHoldings ?? {}),
      },
      stockPrices: {
        ...DEFAULT_STOCK_PRICES,
        ...(parsed.stockPrices ?? {}),
      },
      ownedProperties: Array.isArray(parsed.ownedProperties)
        ? parsed.ownedProperties.filter((p): p is RentalPropertyId =>
            RENTAL_PROPERTIES.some((spec) => spec.id === p),
          )
        : [],
      dayNumber: typeof parsed.dayNumber === 'number' ? parsed.dayNumber : 1,
      lastBillDay: typeof parsed.lastBillDay === 'number' ? parsed.lastBillDay : 0,
      visitedSights: Array.isArray(parsed.visitedSights) ? parsed.visitedSights : [],
      vipTripsRemaining:
        typeof parsed.vipTripsRemaining === 'number' ? parsed.vipTripsRemaining : 0,
      lastGrantTrip:
        typeof parsed.lastGrantTrip === 'number'
          ? parsed.lastGrantTrip
          : DEFAULT_CAREER.lastGrantTrip,
      unlockedVehicles: Array.isArray(parsed.unlockedVehicles)
        ? parsed.unlockedVehicles.filter((v): v is VehicleId => Boolean(VEHICLE_SPECS[v as VehicleId]))
        : DEFAULT_CAREER.unlockedVehicles,
      activeVehicle:
        parsed.activeVehicle && VEHICLE_SPECS[parsed.activeVehicle]
          ? parsed.activeVehicle
          : DEFAULT_CAREER.activeVehicle,
      upgrades: {
        engine: parsed.upgrades?.engine ?? 0,
        suspension: parsed.upgrades?.suspension ?? 0,
        tank: parsed.upgrades?.tank ?? 0,
      },
    };
  } catch {
    return DEFAULT_CAREER;
  }
}

function spendFunds(
  prev: CareerData,
  amount: number,
): { naira: number; bankBalance: number } | null {
  if (prev.naira + prev.bankBalance < amount) return null;
  if (prev.naira >= amount) {
    return { naira: prev.naira - amount, bankBalance: prev.bankBalance };
  }
  const remainder = amount - prev.naira;
  return { naira: 0, bankBalance: prev.bankBalance - remainder };
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<LagosWorldScene | null>(null);

  const [career, setCareer] = useState<CareerData>(() => loadCareer());
  const careerRef = useRef<CareerData>(career);
  careerRef.current = career;

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    phase: 'title',
    naira: career.naira,
    bankBalance: career.bankBalance,
    speedKmh: 0,
    hull: 100,
    fuel: 100,
    hunger: 88,
    energy: 100,
    hygiene: 92,
    mood: 85,
    fitness: career.fitness,
    health: career.health,
    bladder: career.bladder,
    social: career.social,
    fame: career.fame,
    combo: 1,
    isOnFoot: true,
    isSitting: false,
    hustleActive: false,
    tvOn: true,
    clock: {
      dayNumber: career.dayNumber,
      dayName: 'Mon',
      hour: 8,
      minute: 30,
      eedcGridOn: true,
      generatorOn: false,
      generatorFuel: 80,
      hasGenerator: career.ownedFurniture.includes('generator'),
      hasSolar: career.ownedFurniture.includes('solar_inverter'),
      homePowered: true,
    },
    gpsTarget: null,
    insideVenue: null,
    interiorPrompt: null,
    streetPrompt: null,
    customersServed: career.customersServed,
    activeVehicle: career.activeVehicle,
    activeJob: career.activeJob,
    houseStage: career.houseStage,
    vipTripsRemaining: career.vipTripsRemaining,
    hasPermit: career.hasPermit,
    mission: null,
    toastMessage: null,
    toastTone: 'gold',
    bankAlert: null,
    liveChatter: '042 Live: Independence Layout, Mama Enugu, Ogbete Market, UNEC & Ngwo Waterfall!',
    nearVehiclePrompt: true,
    nearCheckpointWarning: false,
    nearbyVenue: null,
    completedTrips: career.completedTrips,
    rankTitle: getEnuguRank(career.totalEarned),
    directionAngleRad: 0,
    playerRadar: { x: 0.39, z: -0.29 },
    targetRadar: null,
  }));

  const [cameraMode, setCameraMode] = useState<CameraMode>('chase');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [weatherMode, setWeatherMode] = useState<WeatherMode>('clear');
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);

  const [garageOpen, setGarageOpen] = useState(false);
  const [cityHubTab, setCityHubTab] = useState<PhoneAppId | null>(null);
  const [activeRandomEvent, setActiveRandomEvent] = useState<RandomEventSpec | null>(null);
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameKind | null>(null);
  const [phaseBeforeModal, setPhaseBeforeModal] = useState<'title' | 'playing' | 'gameover'>(
    'title',
  );
  const phaseRef = useRef(hud.phase);
  phaseRef.current = hud.phase;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(career));
    } catch {
      // ignore storage quota errors
    }
  }, [career]);

  const openCityHubWithTab = useCallback((tab: PhoneAppId = 'home') => {
    const currentPhase = phaseRef.current;
    if (currentPhase === 'playing') {
      setPhaseBeforeModal('playing');
      sceneRef.current?.setPhase('paused');
    } else if (currentPhase === 'title') {
      setPhaseBeforeModal('title');
    }
    setGarageOpen(false);
    setCityHubTab(tab);
  }, []);

  const handleCloseCityHub = useCallback(() => {
    setCityHubTab(null);
    if (phaseBeforeModal === 'playing') {
      sceneRef.current?.setPhase('playing');
    }
  }, [phaseBeforeModal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'KeyP') {
        if (cityHubTab !== null) {
          handleCloseCityHub();
        } else if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
          openCityHubWithTab('home');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cityHubTab, handleCloseCityHub, openCityHubWithTab]);

  const syncSceneWithCareer = useCallback(
    (
      next: CareerData,
      extras?: {
        hungerDelta?: number;
        energyDelta?: number;
        hygieneDelta?: number;
        moodDelta?: number;
        fitnessDelta?: number;
        healthDelta?: number;
        fuelDelta?: number;
        toast?: string;
      },
    ) => {
      sceneRef.current?.syncCareer(
        next.naira,
        next.totalEarned,
        next.completedTrips,
        next.upgrades,
        {
          bankBalance: next.bankBalance,
          fame: next.fame,
          fitness: next.fitness,
          health: next.health,
          relationship: next.relationship,
          houseStage: next.houseStage,
          activeJob: next.activeJob,
          hasPermit: next.hasPermit,
          vipTripsRemaining: next.vipTripsRemaining,
          hungerDelta: extras?.hungerDelta,
          energyDelta: extras?.energyDelta,
          hygieneDelta: extras?.hygieneDelta,
          moodDelta: extras?.moodDelta,
          fitnessDelta: extras?.fitnessDelta,
          healthDelta: extras?.healthDelta,
          fuelDelta: extras?.fuelDelta,
          toast: extras?.toast,
        },
      );
    },
    [],
  );

  const openStreetOrPoliceEvent = useCallback((ev: RandomEventSpec) => {
    if (phaseRef.current === 'playing') {
      setPhaseBeforeModal('playing');
      sceneRef.current?.setPhase('paused');
    }
    setActiveRandomEvent(ev);
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const initial = careerRef.current;
    const world = new LagosWorldScene(
      mount,
      initial.activeVehicle,
      initial.naira,
      initial.bankBalance,
      initial.totalEarned,
      initial.completedTrips,
      initial.customersServed,
      initial.fame,
      initial.houseStage,
      initial.activeJob,
      initial.hasPermit,
      initial.vipTripsRemaining,
      initial.upgrades,
      (snapshot) => {
        setHud(snapshot);
        if (
          snapshot.fitness !== careerRef.current.fitness ||
          snapshot.health !== careerRef.current.health
        ) {
          setCareer((prev) => ({
            ...prev,
            fitness: snapshot.fitness,
            health: snapshot.health,
          }));
        }
      },
      (deltaNaira, totalTrips, meta) => {
        setCareer((prev) => {
          const dividend = meta?.bankDividend ?? 0;
          const fameGain = meta?.fameGain ?? (deltaNaira > 0 ? 2 : 0);
          return {
            ...prev,
            naira: Math.max(0, prev.naira + deltaNaira),
            bankBalance: prev.bankBalance + dividend,
            totalEarned:
              deltaNaira > 0
                ? prev.totalEarned + deltaNaira + dividend
                : prev.totalEarned + dividend,
            completedTrips: totalTrips,
            fame: prev.fame + fameGain,
            vipTripsRemaining: meta?.usedVip
              ? Math.max(0, prev.vipTripsRemaining - 1)
              : prev.vipTripsRemaining,
          };
        });
      },
      (venueId) => {
        openCityHubWithTab(venueId);
      },
      (reward, servedCount) => {
        setCareer((prev) => ({
          ...prev,
          naira: prev.naira + reward,
          totalEarned: prev.totalEarned + reward,
          customersServed: servedCount,
          fame: prev.fame + 3,
        }));
      },
      {
        character: initial.character,
        ownedFurniture: initial.ownedFurniture,
        dayNumber: initial.dayNumber,
        fitness: initial.fitness,
        health: initial.health,
        relationship: initial.relationship,
        onOpenPhoneApp: (app) => {
          openCityHubWithTab(app);
        },
        onRandomEvent: (ev) => {
          if (phaseRef.current === 'playing') {
            setPhaseBeforeModal('playing');
            sceneRef.current?.setPhase('paused');
            setActiveRandomEvent(ev);
          }
        },
        onHourAdvance: () => {
          setCareer((prev) => {
            const nextPrices = { ...prev.stockPrices };
            for (const stock of STOCK_CATALOG) {
              const cur = nextPrices[stock.id] ?? stock.basePrice;
              const step = (Math.random() * 2 - 0.96) * stock.volatility;
              const updated = Math.round(
                Math.max(stock.minPrice, Math.min(stock.maxPrice, cur * (1 + step))),
              );
              nextPrices[stock.id] = updated;
            }
            return { ...prev, stockPrices: nextPrices };
          });
        },
        onDayAdvance: (newDay) => {
          setCareer((prev) => {
            let next: CareerData = { ...prev, dayNumber: newDay };
            const rentalSum = RENTAL_PROPERTIES.reduce(
              (sum, p) => (prev.ownedProperties.includes(p.id) ? sum + p.dailyRent : sum),
              0,
            );
            if (rentalSum > 0) {
              next.bankBalance += rentalSum;
              next.totalEarned += rentalSum;
              sceneRef.current?.syncCareer(
                next.naira,
                next.totalEarned,
                next.completedTrips,
                next.upgrades,
                { bankBalance: next.bankBalance },
              );
              sceneRef.current?.showBankAlert(
                `Daily Real Estate Rent +₦${rentalSum.toLocaleString()} credited!`,
              );
            }
            // Every Saturday (Day 6, 13, 20...) collect weekly Rent & EEDC utility
            if (newDay % 7 === 6 && prev.lastBillDay < newDay) {
              const rent = prev.houseStage === 0 ? 1200 : 0;
              const eedc = prev.ownedFurniture.includes('solar_inverter') ? 0 : 450;
              const totalDue = rent + eedc;
              next.lastBillDay = newDay;
              if (totalDue > 0) {
                const paid = spendFunds(next, totalDue);
                if (paid) {
                  next = { ...next, ...paid };
                  sceneRef.current?.syncCareer(
                    next.naira,
                    next.totalEarned,
                    next.completedTrips,
                    next.upgrades,
                    { bankBalance: next.bankBalance },
                  );
                  sceneRef.current?.showBankAlert(
                    `Saturday Debit -₦${totalDue.toLocaleString()} (${
                      rent > 0 ? 'Rent + ' : 'Owner ₦0 Rent · '
                    }${eedc > 0 ? 'EEDC Bill' : 'Solar ₦0'})`,
                  );
                } else {
                  const totalAvail = next.naira + next.bankBalance;
                  next.naira = 0;
                  next.bankBalance = 0;
                  sceneRef.current?.syncCareer(0, next.totalEarned, next.completedTrips, next.upgrades, {
                    bankBalance: 0,
                  });
                  sceneRef.current?.showBankAlert(
                    `Saturday Rent/EEDC cleared ₦${totalAvail.toLocaleString()} — Keep working!`,
                  );
                }
              } else {
                sceneRef.current?.showBankAlert(
                  'Homeowner + Solar! ₦0 Rent & ₦0 EEDC Bill this Saturday!',
                );
              }
            }
            return next;
          });
        },
        onTriggerMiniGame: (kind) => {
          setPhaseBeforeModal('playing');
          sceneRef.current?.setPhase('paused');
          setActiveMiniGame(kind);
        },
        onStreetInteract: (prompt: StreetPrompt) => {
          if (prompt.isHawker) {
            openStreetOrPoliceEvent({
              id: `hawker_${prompt.npcId}`,
              title: prompt.label,
              sender: '042 Street Vendor',
              description: 'Fresh snacks & chilled drinks ready right on the Enugu sidewalk!',
              choices: [
                {
                  label: 'Buy Fresh Snack & Drink (-₦250)',
                  resultText: 'Hot Okpa & chilled Zobo hit the spot! +40% Hunger, +20% Energy, +12% Mood.',
                  nairaDelta: -250,
                  hungerDelta: 40,
                  energyDelta: 20,
                  moodDelta: 12,
                  fameDelta: 2,
                },
                {
                  label: 'Greet & Keep Walking',
                  resultText: 'Friendly 042 street greeting! +4% Mood.',
                  moodDelta: 4,
                },
              ],
            });
          } else {
            const npc = NPC_CONTACTS.find((c) => c.id === prompt.npcId);
            openStreetOrPoliceEvent({
              id: `street_${prompt.npcId}`,
              title: `${npc?.name ?? prompt.label} on the Street`,
              sender: npc?.role ?? '042 Neighbor',
              description:
                npc?.greeting ?? 'Great seeing you walking around Independence Layout today!',
              choices: [
                {
                  label: 'Catch Up & Chat (+8 Bond, +10% Mood)',
                  resultText: `Awesome street catch-up with ${npc?.name ?? 'your neighbor'}!`,
                  moodDelta: 10,
                  fameDelta: 3,
                  npcId: prompt.npcId,
                  affinityDelta: 8,
                },
                {
                  label: 'Buy Gala & Malt Together (-₦350, +16 Bond)',
                  resultText: `Shared cold Malt with ${npc?.name ?? 'your neighbor'}! (+16 Bond, +6 Fame)`,
                  nairaDelta: -350,
                  moodDelta: 20,
                  energyDelta: 15,
                  fameDelta: 6,
                  npcId: prompt.npcId,
                  affinityDelta: 16,
                },
              ],
            });
          }
        },
        onPoliceStop: () => {
          const cur = careerRef.current;
          openStreetOrPoliceEvent({
            id: 'police_stop_042',
            title: '042 Police & FRSC Patrol Stop',
            sender: 'Enugu Metro Patrol Unit',
            description:
              'A flashing Coal City patrol cruiser pulls up beside your vehicle for a routine Enugu road safety check.',
            choices: [
              cur.hasPermit
                ? {
                    label: 'Present Official 042 Permit',
                    resultText:
                      'Patrol salutes your valid 042 Permit! Awarded +₦250 Good Citizen commendation.',
                    nairaDelta: 250,
                    fameDelta: 5,
                    moodDelta: 8,
                  }
                : {
                    label: 'Pay Routine Clearance Fee (-₦400)',
                    resultText:
                      'Cleared quickly! Register your 042 Permit at Lion Building to skip future fees.',
                    nairaDelta: -400,
                    moodDelta: -4,
                  },
              {
                label: 'Assert Citizen Rights & Show Safe Driving',
                resultText:
                  'Officers respect your composure and wave you onward! (+8 Fame)',
                fameDelta: 8,
                moodDelta: 10,
              },
            ],
          });
        },
        onClinicHeal: () => {
          setCareer((prev) => {
            const paid = spendFunds(prev, 400);
            if (!paid) {
              sceneRef.current?.syncCareer(
                prev.naira,
                prev.totalEarned,
                prev.completedTrips,
                prev.upgrades,
                { toast: 'Need ₦400 for 042 Clinic Medical Checkup!' },
              );
              return prev;
            }
            const next: CareerData = { ...prev, ...paid, health: 100 };
            syncSceneWithCareer(next, {
              healthDelta: 100,
              energyDelta: 35,
              moodDelta: 15,
              toast: '042 Clinic Checkup complete! Health 100% & +35% Energy.',
            });
            lagosAudio.playPickupChime();
            return next;
          });
        },
        onSpouseBond: () => {
          setCareer((prev) => {
            const partner = NPC_CONTACTS.find((n) => n.id === prev.relationship.partnerId);
            const isNewDay = prev.relationship.lastSpouseBonusDay < prev.dayNumber;
            const gift = isNewDay ? 500 : 0;
            const next: CareerData = {
              ...prev,
              naira: prev.naira + gift,
              totalEarned: prev.totalEarned + gift,
              fame: prev.fame + 3,
              relationship: {
                ...prev.relationship,
                lastSpouseBonusDay: isNewDay
                  ? prev.dayNumber
                  : prev.relationship.lastSpouseBonusDay,
              },
            };
            syncSceneWithCareer(next, {
              moodDelta: 28,
              hungerDelta: isNewDay ? 50 : 0,
              energyDelta: isNewDay ? 30 : 0,
              toast: isNewDay
                ? `${partner?.name ?? 'Your spouse'} served hot Okpa & Ofe Nsala + ₦500 gift!`
                : `Shared a warm moment with ${partner?.name ?? 'your spouse'} (+28% Mood)!`,
            });
            lagosAudio.playPickupChime();
            return next;
          });
        },
      },
    );

    sceneRef.current = world;

    return () => {
      world.dispose();
      sceneRef.current = null;
    };
  }, [openCityHubWithTab, openStreetOrPoliceEvent, syncSceneWithCareer]);

  const handleStart = useCallback(() => {
    sceneRef.current?.startGame();
  }, []);

  const handleCameraChange = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    sceneRef.current?.setCameraMode(mode);
  }, []);

  const handleTimeChange = useCallback((tod: TimeOfDay) => {
    setTimeOfDay(tod);
    sceneRef.current?.applyTimeOfDay(tod);
  }, []);

  const handleWeatherChange = useCallback((weather: WeatherMode) => {
    lagosAudio.unlock();
    setWeatherMode(weather);
    sceneRef.current?.setWeather(weather);
  }, []);

  const handleToggleMute = useCallback(() => {
    lagosAudio.unlock();
    setMuted((prev) => {
      const next = !prev;
      lagosAudio.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    lagosAudio.unlock();
    setMusicEnabled((prev) => {
      const next = !prev;
      lagosAudio.setMusicEnabled(next);
      return next;
    });
  }, []);

  const handleHonk = useCallback(() => {
    lagosAudio.unlock();
    sceneRef.current?.triggerHonk();
  }, []);

  const handleToggleFoot = useCallback(() => {
    sceneRef.current?.toggleOnFoot();
  }, []);

  const handleToggleHustle = useCallback(() => {
    sceneRef.current?.toggleHustle();
  }, []);

  const handleSetGpsTarget = useCallback((target: GpsTarget | null) => {
    sceneRef.current?.setGpsTarget(target);
  }, []);

  const handleEnterVenue3D = useCallback((id: InteriorId) => {
    setCityHubTab(null);
    setGarageOpen(false);
    sceneRef.current?.enterInterior(id);
  }, []);

  const handleExitInterior = useCallback(() => {
    sceneRef.current?.exitInterior();
  }, []);

  const handleTriggerInteriorAction = useCallback(() => {
    sceneRef.current?.triggerInteriorAction();
  }, []);

  const handleVirtualInput = useCallback((input: Partial<VirtualInputState>) => {
    sceneRef.current?.setVirtualInput(input);
  }, []);

  const handleOpenGarage = useCallback(() => {
    if (hud.phase === 'playing') {
      setPhaseBeforeModal('playing');
      sceneRef.current?.setPhase('paused');
    } else {
      setPhaseBeforeModal('title');
    }
    setCityHubTab(null);
    setGarageOpen(true);
  }, [hud.phase]);

  const handleCloseGarage = useCallback(() => {
    setGarageOpen(false);
    if (phaseBeforeModal === 'playing') {
      sceneRef.current?.setPhase('playing');
    }
  }, [phaseBeforeModal]);

  // Character, Furniture, Inventory, Generator, Contacts & Events
  const handleUpdateCharacter = useCallback((style: CharacterStyle) => {
    setCareer((prev) => ({ ...prev, character: style }));
    sceneRef.current?.updateCharacterStyle(style);
  }, []);

  const handleBuyFurniture = useCallback(
    (id: FurnitureId) => {
      const spec = HOME_FURNITURE_CATALOG.find((f) => f.id === id);
      if (!spec) return;
      setCareer((prev) => {
        if (prev.ownedFurniture.includes(id)) return prev;
        const paid = spendFunds(prev, spec.price);
        if (!paid) return prev;
        const nextOwned = [...prev.ownedFurniture, id];
        const next: CareerData = {
          ...prev,
          ...paid,
          ownedFurniture: nextOwned,
          fame: prev.fame + 6,
        };
        syncSceneWithCareer(next, {
          moodDelta: 15,
          toast: `Installed ${spec.name} inside your 3D Home!`,
        });
        sceneRef.current?.updateOwnedFurniture(nextOwned);
        lagosAudio.playCashChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleBuyInventoryItem = useCallback(
    (id: InventoryItemId) => {
      const spec = INVENTORY_CATALOG.find((i) => i.id === id);
      if (!spec) return;
      setCareer((prev) => {
        const paid = spendFunds(prev, spec.price);
        if (!paid) return prev;
        const next: CareerData = {
          ...prev,
          ...paid,
          inventory: {
            ...prev.inventory,
            [id]: (prev.inventory[id] ?? 0) + 1,
          },
        };
        syncSceneWithCareer(next, {
          toast: `Added ${spec.name} to your Ogbete Bag!`,
        });
        lagosAudio.playCashChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleUseInventoryItem = useCallback(
    (id: InventoryItemId) => {
      const spec = INVENTORY_CATALOG.find((i) => i.id === id);
      if (!spec) return;
      setCareer((prev) => {
        const qty = prev.inventory[id] ?? 0;
        if (qty <= 0) return prev;
        const next: CareerData = {
          ...prev,
          inventory: {
            ...prev.inventory,
            [id]: qty - 1,
          },
        };
        if (spec.fuelGain > 0) {
          sceneRef.current?.refuelGenerator(spec.fuelGain);
        }
        syncSceneWithCareer(next, {
          hungerDelta: spec.hungerGain,
          energyDelta: spec.energyGain,
          hygieneDelta: spec.hygieneGain,
          moodDelta: spec.moodGain,
          fuelDelta: spec.fuelGain,
          toast:
            spec.fuelGain > 0
              ? `Used ${spec.name}! Car Fuel & Home Generator +${spec.fuelGain}%`
              : `Used ${spec.name}!`,
        });
        lagosAudio.playPickupChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleToggleGenerator = useCallback(() => {
    sceneRef.current?.toggleGenerator();
  }, []);

  const handleChatNpc = useCallback(
    (npcId: string, action: 'chat' | 'tip' | 'gift') => {
      const npc = NPC_CONTACTS.find((c) => c.id === npcId);
      if (!npc) return;
      setCareer((prev) => {
        const curAffinity = prev.npcAffinities[npcId] ?? 25;
        if (action === 'gift') {
          const paid = spendFunds(prev, 500);
          if (!paid) return prev;
          const next: CareerData = {
            ...prev,
            ...paid,
            fame: prev.fame + 4,
            npcAffinities: {
              ...prev.npcAffinities,
              [npcId]: Math.min(100, curAffinity + 15),
            },
          };
          syncSceneWithCareer(next, {
            moodDelta: 15,
            toast: `Sent ₦500 gift to ${npc.name}! (+15 Bond, +4 Fame)`,
          });
          lagosAudio.playCashChime();
          return next;
        }
        if (action === 'chat') {
          const next: CareerData = {
            ...prev,
            npcAffinities: {
              ...prev.npcAffinities,
              [npcId]: Math.min(100, curAffinity + 6),
            },
          };
          syncSceneWithCareer(next, { moodDelta: 8 });
          lagosAudio.playPickupChime();
          return next;
        }
        return prev;
      });
    },
    [syncSceneWithCareer],
  );

  const handleResolveRandomEvent = useCallback(
    (choice: RandomEventChoice) => {
      setActiveRandomEvent(null);
      setCareer((prev) => {
        let next = { ...prev };
        if (choice.nairaDelta && choice.nairaDelta < 0) {
          const paid = spendFunds(prev, -choice.nairaDelta);
          if (!paid) return prev;
          next = { ...next, ...paid };
        } else if (choice.nairaDelta && choice.nairaDelta > 0) {
          next.naira += choice.nairaDelta;
          next.totalEarned += choice.nairaDelta;
        }
        if (choice.bankDelta) {
          next.bankBalance += choice.bankDelta;
          if (choice.bankDelta > 0) next.totalEarned += choice.bankDelta;
        }
        if (choice.fameDelta) {
          next.fame = Math.max(0, next.fame + choice.fameDelta);
        }
        if (choice.npcId && choice.affinityDelta) {
          const cur = prev.npcAffinities[choice.npcId] ?? 25;
          next.npcAffinities = {
            ...prev.npcAffinities,
            [choice.npcId]: Math.max(0, Math.min(100, cur + choice.affinityDelta)),
          };
        }
        syncSceneWithCareer(next, {
          hungerDelta: choice.hungerDelta,
          energyDelta: choice.energyDelta,
          hygieneDelta: choice.hygieneDelta,
          moodDelta: choice.moodDelta,
          fuelDelta: choice.fuelDelta,
          toast: choice.resultText,
        });
        lagosAudio.playPickupChime();
        return next;
      });
      sceneRef.current?.setPhase('playing');
    },
    [syncSceneWithCareer],
  );

  // Dealership / Garage handlers
  const handleSelectOrBuyVehicle = useCallback(
    (id: VehicleId) => {
      const spec = VEHICLE_SPECS[id];
      setCareer((prev) => {
        const unlocked = prev.unlockedVehicles.includes(id);
        if (unlocked) {
          const next = { ...prev, activeVehicle: id };
          sceneRef.current?.switchVehicle(id);
          return next;
        }
        const paid = spendFunds(prev, spec.price);
        if (!paid) return prev;
        const next: CareerData = {
          ...prev,
          ...paid,
          unlockedVehicles: [...prev.unlockedVehicles, id],
          activeVehicle: id,
        };
        syncSceneWithCareer(next);
        sceneRef.current?.switchVehicle(id);
        lagosAudio.playCashChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleBuyUpgrade = useCallback(
    (key: keyof UpgradeLevels) => {
      const costsMap: Record<keyof UpgradeLevels, number[]> = {
        engine: [1800, 3600, 6500],
        suspension: [1500, 3200, 5800],
        tank: [1400, 2800, 5000],
      };
      setCareer((prev) => {
        const level = prev.upgrades[key];
        if (level >= 3) return prev;
        const cost = costsMap[key][level];
        const paid = spendFunds(prev, cost);
        if (!paid) return prev;
        const next: CareerData = {
          ...prev,
          ...paid,
          upgrades: {
            ...prev.upgrades,
            [key]: level + 1,
          },
        };
        syncSceneWithCareer(next);
        lagosAudio.playCashChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleRepairHull = useCallback(() => {
    setCareer((prev) => {
      const paid = spendFunds(prev, 300);
      if (!paid) return prev;
      const next = { ...prev, ...paid };
      syncSceneWithCareer(next);
      sceneRef.current?.repairHull();
      lagosAudio.playPickupChime();
      return next;
    });
  }, [syncSceneWithCareer]);

  const handleRefuel = useCallback(() => {
    setCareer((prev) => {
      const paid = spendFunds(prev, 250);
      if (!paid) return prev;
      const next = { ...prev, ...paid };
      syncSceneWithCareer(next);
      sceneRef.current?.refuel();
      lagosAudio.playPickupChime();
      return next;
    });
  }, [syncSceneWithCareer]);

  // City Life handlers
  const handleBuildHouse = useCallback(() => {
    setCareer((prev) => {
      if (prev.houseStage >= HOUSE_STAGES.length - 1) return prev;
      const nextStage = HOUSE_STAGES[prev.houseStage + 1];
      const finalCost =
        prev.activeJob === 'developer' ? Math.round(nextStage.cost * 0.8) : nextStage.cost;
      const paid = spendFunds(prev, finalCost);
      if (!paid) return prev;
      const next: CareerData = {
        ...prev,
        ...paid,
        houseStage: nextStage.stage,
        fame: prev.fame + nextStage.restBonusFame,
      };
      syncSceneWithCareer(next, {
        moodDelta: 25,
        toast: `Built ${nextStage.name} in GRA! (+${nextStage.restBonusFame} Fame, +₦${nextStage.passiveDividend}/trip rent)`,
      });
      lagosAudio.playCashChime();
      return next;
    });
  }, [syncSceneWithCareer]);

  const handleRestAtHome = useCallback(() => {
    const stage = careerRef.current.houseStage;
    const hasAc = careerRef.current.ownedFurniture.includes('ac_split') && hud.clock.homePowered;
    const hasRug = careerRef.current.ownedFurniture.includes('ankara_rug');
    const energyGain = (stage >= 1 ? 100 : 70) + (hasAc ? 20 : 0);
    const moodGain = (stage >= 1 ? 100 : 25) + (hasRug ? 10 : 0);
    const fuelGain = stage >= 3 ? 50 : 0;
    syncSceneWithCareer(careerRef.current, {
      energyDelta: energyGain,
      moodDelta: moodGain,
      fuelDelta: fuelGain,
      toast:
        stage >= 3
          ? 'Rested at GRA Villa — Energy/Mood 100% & +50% Solar Fuel!'
          : stage >= 1
          ? 'Rested soundly at home — Energy & Mood 100%!'
          : 'Slept in your Starter Room (+70% Energy)',
    });
    lagosAudio.playPickupChime();
  }, [hud.clock.homePowered, syncSceneWithCareer]);

  const handleShowerAtHome = useCallback(() => {
    syncSceneWithCareer(careerRef.current, {
      hygieneDelta: 100,
      moodDelta: 15,
      toast: 'Fresh shower! Hygiene 100% & +15% Mood.',
    });
    lagosAudio.playPickupChime();
  }, [syncSceneWithCareer]);

  const handleTrainSkill = useCallback(
    (course: SkillCourseSpec) => {
      if (hud.energy < course.energyCost) return;
      setCareer((prev) => {
        const currentLvl = prev.skills[course.key] ?? 0;
        if (currentLvl >= 5) return prev;
        const paid = spendFunds(prev, course.cost);
        if (!paid) return prev;
        const nextLvl = currentLvl + 1;
        const next: CareerData = {
          ...prev,
          ...paid,
          fame: prev.fame + 4,
          skills: {
            ...prev.skills,
            [course.key]: nextLvl,
          },
        };
        syncSceneWithCareer(next, {
          energyDelta: -course.energyCost,
          moodDelta: 5,
          toast: `Completed ${course.label} Lv ${nextLvl}/5! (+4 Fame)`,
        });
        lagosAudio.playPickupChime();
        return next;
      });
    },
    [hud.energy, syncSceneWithCareer],
  );

  const handleApplyOrSwitchJob = useCallback(
    (jobId: JobId) => {
      const spec = JOB_SPECS[jobId];
      setCareer((prev) => {
        if (prev.fame < spec.minFame) return prev;
        if (spec.requiresPermit && !prev.hasPermit) return prev;
        if (spec.minSkill && (prev.skills[spec.minSkill.key] ?? 0) < spec.minSkill.level) {
          return prev;
        }
        const alreadyApplied = prev.appliedJobs.includes(jobId);
        const next: CareerData = {
          ...prev,
          activeJob: jobId,
          appliedJobs: alreadyApplied ? prev.appliedJobs : [...prev.appliedJobs, jobId],
          fame: alreadyApplied ? prev.fame : prev.fame + 5,
        };
        syncSceneWithCareer(next, {
          toast: alreadyApplied
            ? `Switched active role to ${spec.title}`
            : `Hired! Started as ${spec.title} at ${spec.employer}`,
        });
        lagosAudio.playPickupChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleWorkShift = useCallback(
    (jobId: JobId) => {
      const spec = JOB_SPECS[jobId];
      if (hud.energy < spec.energyCost) return;
      setCareer((prev) => {
        const dividend = HOUSE_STAGES[prev.houseStage]?.passiveDividend ?? 0;
        const next: CareerData = {
          ...prev,
          naira: prev.naira + spec.shiftPay,
          bankBalance: prev.bankBalance + dividend,
          totalEarned: prev.totalEarned + spec.shiftPay + dividend,
          fame: prev.fame + 4,
          activeJob: jobId,
        };
        syncSceneWithCareer(next, {
          energyDelta: -spec.energyCost,
          hungerDelta: -8,
          hygieneDelta: -5,
          moodDelta: -4,
          toast: `Shift complete at ${spec.employer}: +₦${spec.shiftPay.toLocaleString()}`,
        });
        lagosAudio.playCashChime();
        return next;
      });
    },
    [hud.energy, syncSceneWithCareer],
  );

  const handleOrderFoodItem = useCallback(
    (item: BarMenuItem) => {
      setCareer((prev) => {
        const paid = spendFunds(prev, item.price);
        if (!paid) return prev;
        const next: CareerData = {
          ...prev,
          ...paid,
          fame: prev.fame + item.fameGain,
        };
        syncSceneWithCareer(next, {
          hungerDelta: item.hungerGain,
          energyDelta: item.energyGain,
          moodDelta: item.moodGain,
          toast: `Paid ₦${item.price.toLocaleString()} for ${item.name} (+${item.hungerGain}% Hunger)!`,
        });
        lagosAudio.playPickupChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleBankAction = useCallback(
    (
      action:
        | 'deposit_1k'
        | 'deposit_all'
        | 'withdraw_1k'
        | 'withdraw_all'
        | 'interest'
        | 'borrow'
        | 'repay_2500'
        | 'repay_all',
    ) => {
      setCareer((prev) => {
        let next = { ...prev };
        let toast = '';
        const rate = prev.activeJob === 'banker' ? 0.08 : 0.05;

        if (action === 'deposit_1k' && prev.naira >= 1000) {
          next.naira -= 1000;
          next.bankBalance += 1000;
          toast = 'Deposited ₦1,000 into Coal City Bank';
        } else if (action === 'deposit_all' && prev.naira > 0) {
          toast = `Deposited ₦${prev.naira.toLocaleString()} into Coal City Bank`;
          next.bankBalance += prev.naira;
          next.naira = 0;
        } else if (action === 'withdraw_1k' && prev.bankBalance >= 1000) {
          next.bankBalance -= 1000;
          next.naira += 1000;
          toast = 'Withdrew ₦1,000 cash';
        } else if (action === 'withdraw_all' && prev.bankBalance > 0) {
          toast = `Withdrew ₦${prev.bankBalance.toLocaleString()} cash`;
          next.naira += prev.bankBalance;
          next.bankBalance = 0;
        } else if (action === 'interest' && prev.bankBalance >= 100) {
          const yieldAmt = Math.round(prev.bankBalance * rate);
          next.bankBalance += yieldAmt;
          next.totalEarned += yieldAmt;
          toast = `Earned +₦${yieldAmt.toLocaleString()} bank savings interest`;
        } else if (action === 'borrow' && prev.loanDebt + 5000 <= 15000) {
          next.naira += 5000;
          next.loanDebt += 5000;
          toast = 'Approved ₦5,000 Coal City Bank loan';
        } else if (action === 'repay_2500' && prev.loanDebt > 0) {
          const pay = Math.min(2500, prev.loanDebt);
          const paid = spendFunds(prev, pay);
          if (!paid) return prev;
          next = { ...next, ...paid, loanDebt: prev.loanDebt - pay };
          toast = `Repaid ₦${pay.toLocaleString()} toward bank loan`;
        } else if (action === 'repay_all' && prev.loanDebt > 0) {
          const paid = spendFunds(prev, prev.loanDebt);
          if (!paid) return prev;
          toast = `Cleared ₦${prev.loanDebt.toLocaleString()} bank loan! (+5 Fame)`;
          next = { ...next, ...paid, loanDebt: 0, fame: prev.fame + 5 };
        } else {
          return prev;
        }

        syncSceneWithCareer(next, { toast });
        lagosAudio.playCashChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleBuyPermit = useCallback(() => {
    setCareer((prev) => {
      if (prev.hasPermit) return prev;
      const paid = spendFunds(prev, 2500);
      if (!paid) return prev;
      const next: CareerData = {
        ...prev,
        ...paid,
        hasPermit: true,
        fame: prev.fame + 15,
      };
      syncSceneWithCareer(next, {
        toast: 'Official 042 Permit approved! FRSC fines halved & senior jobs unlocked.',
      });
      lagosAudio.playCashChime();
      return next;
    });
  }, [syncSceneWithCareer]);

  const handleClaimGrant = useCallback(() => {
    setCareer((prev) => {
      if (prev.fame < 30 || prev.completedTrips - prev.lastGrantTrip < 3) return prev;
      const next: CareerData = {
        ...prev,
        naira: prev.naira + 2000,
        totalEarned: prev.totalEarned + 2000,
        lastGrantTrip: prev.completedTrips,
      };
      syncSceneWithCareer(next, {
        toast: 'Collected ₦2,000 Enugu Citizen Enterprise Grant!',
      });
      lagosAudio.playCashChime();
      return next;
    });
  }, [syncSceneWithCareer]);

  const handleHotelStay = useCallback(
    (tier: 'executive' | 'penthouse') => {
      setCareer((prev) => {
        const baseCost = tier === 'executive' ? 1800 : 4200;
        const cost = prev.activeJob === 'hotel_manager' ? Math.round(baseCost * 0.75) : baseCost;
        const paid = spendFunds(prev, cost);
        if (!paid) return prev;
        const fameGain = tier === 'executive' ? 10 : 25;
        const vipBoost = tier === 'executive' ? 3 : 5;
        const next: CareerData = {
          ...prev,
          ...paid,
          fame: prev.fame + fameGain,
          vipTripsRemaining: prev.vipTripsRemaining + vipBoost,
        };
        syncSceneWithCareer(next, {
          energyDelta: tier === 'executive' ? 80 : 100,
          hygieneDelta: 100,
          moodDelta: tier === 'executive' ? 50 : 100,
          toast:
            tier === 'executive'
              ? `Checked into Hotel Presidential! (+${vipBoost} VIP Fare Trips)`
              : `Penthouse & Valet complete! Hull 100% & +${vipBoost} VIP Fare Trips`,
        });
        if (tier === 'penthouse') {
          sceneRef.current?.repairHull();
        }
        lagosAudio.playCashChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleVisitSight = useCallback(
    (spot: SightseeingSpot) => {
      setCareer((prev) => {
        const firstVisit = !prev.visitedSights.includes(spot.id);
        const next: CareerData = {
          ...prev,
          naira: firstVisit ? prev.naira + spot.cashBonus : prev.naira,
          totalEarned: firstVisit ? prev.totalEarned + spot.cashBonus : prev.totalEarned,
          fame: firstVisit ? prev.fame + spot.fameReward : prev.fame,
          visitedSights: firstVisit ? [...prev.visitedSights, spot.id] : prev.visitedSights,
        };
        syncSceneWithCareer(next, {
          moodDelta: firstVisit ? 20 : 5,
          toast: firstVisit
            ? `Sightseeing at ${spot.name}! +₦${spot.cashBonus} & +${spot.fameReward} Fame`
            : `Enjoyed the scenic view at ${spot.name} (+5% Mood)`,
        });
        if (firstVisit) {
          lagosAudio.playCashChime();
        } else {
          lagosAudio.playPickupChime();
        }
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleMallAction = useCallback(
    (choice: 'cinema' | 'food_court' | 'shoprite') => {
      const specs = {
        cinema: { cost: 900, hunger: 10, energy: 0, mood: 60, fame: 8, msg: 'Watched blockbuster at Genesis Cinema Polo Park!' },
        food_court: { cost: 650, hunger: 65, energy: 65, mood: 25, fame: 3, msg: 'Enjoyed Polo Park Food Court meal!' },
        shoprite: { cost: 1400, hunger: 35, energy: 40, mood: 35, fame: 14, msg: 'Shopped at Shoprite Polo Park Mall!' },
      }[choice];
      setCareer((prev) => {
        const paid = spendFunds(prev, specs.cost);
        if (!paid) return prev;
        const next: CareerData = {
          ...prev,
          ...paid,
          fame: prev.fame + specs.fame,
        };
        syncSceneWithCareer(next, {
          hungerDelta: specs.hunger,
          energyDelta: specs.energy,
          moodDelta: specs.mood,
          toast: specs.msg,
        });
        lagosAudio.playCashChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleFastTravel = useCallback(
    (venueId: VenueId) => {
      setCityHubTab(null);
      if (phaseBeforeModal === 'playing') {
        sceneRef.current?.setPhase('playing');
      } else if (phaseBeforeModal === 'title') {
        sceneRef.current?.startGame();
      }
      if (venueId !== 'jobs') {
        sceneRef.current?.fastTravelToVenue(venueId);
      }
      lagosAudio.playPickupChime();
    },
    [phaseBeforeModal],
  );

  const handleTriggerStreetAction = useCallback(() => {
    sceneRef.current?.triggerStreetAction();
  }, []);

  const handleTradeStock = useCallback(
    (id: StockId, qtyDelta: number) => {
      if (qtyDelta === 0) return;
      setCareer((prev) => {
        const price = prev.stockPrices[id] ?? 300;
        const curQty = prev.stockHoldings[id] ?? 0;
        if (qtyDelta > 0) {
          const totalCost = price * qtyDelta;
          const paid = spendFunds(prev, totalCost);
          if (!paid) return prev;
          const next: CareerData = {
            ...prev,
            ...paid,
            stockHoldings: {
              ...prev.stockHoldings,
              [id]: curQty + qtyDelta,
            },
          };
          syncSceneWithCareer(next, {
            toast: `Bought ${qtyDelta} ${id} shares for ₦${totalCost.toLocaleString()}!`,
          });
          lagosAudio.playCashChime();
          return next;
        }
        const sellQty = Math.min(curQty, Math.abs(qtyDelta));
        if (sellQty <= 0) return prev;
        const payout = price * sellQty;
        const next: CareerData = {
          ...prev,
          bankBalance: prev.bankBalance + payout,
          totalEarned: prev.totalEarned + payout,
          stockHoldings: {
            ...prev.stockHoldings,
            [id]: curQty - sellQty,
          },
        };
        syncSceneWithCareer(next, {
          toast: `Sold ${sellQty} ${id} shares -> +₦${payout.toLocaleString()} banked!`,
        });
        lagosAudio.playCashChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleBuyProperty = useCallback(
    (id: RentalPropertyId) => {
      const prop = RENTAL_PROPERTIES.find((p) => p.id === id);
      if (!prop) return;
      setCareer((prev) => {
        if (prev.ownedProperties.includes(id)) return prev;
        const paid = spendFunds(prev, prop.price);
        if (!paid) return prev;
        const next: CareerData = {
          ...prev,
          ...paid,
          fame: prev.fame + prop.fameReward,
          ownedProperties: [...prev.ownedProperties, id],
        };
        syncSceneWithCareer(next, {
          moodDelta: 20,
          toast: `Acquired ${prop.name}! Pays +₦${prop.dailyRent.toLocaleString()}/day automatically.`,
        });
        lagosAudio.playCashChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleUpdateTheme = useCallback((theme: UITheme) => {
    setCareer((prev) => {
      const next = { ...prev, uiTheme: theme };
      document.documentElement.setAttribute('data-ui-theme', theme);
      return next;
    });
  }, []);

  const handlePostGram = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      setCareer((prev) => {
        const newPost: SocialPost = {
          id: `post_${Date.now()}`,
          authorName: prev.character.name || 'Citizen',
          authorHandle: `@${(prev.character.name || 'citizen').toLowerCase()}_042`,
          text: text.trim(),
          likes: 1,
          likedByMe: true,
          timeLabel: 'Just now',
        };
        const next = {
          ...prev,
          fame: prev.fame + 4,
          gramPosts: [newPost, ...prev.gramPosts],
        };
        syncSceneWithCareer(next, {
          toast: 'Published post to 042Gram! +4 Fame',
        });
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleLikeGram = useCallback((postId: string) => {
    setCareer((prev) => {
      const nextPosts = prev.gramPosts.map((p) => {
        if (p.id === postId) {
          const liked = !p.likedByMe;
          return {
            ...p,
            likedByMe: liked,
            likes: liked ? p.likes + 1 : Math.max(0, p.likes - 1),
          };
        }
        return p;
      });
      return { ...prev, gramPosts: nextPosts };
    });
  }, []);

  const handleEnactLaw = useCallback(
    (lawId: LgaLawId) => {
      const lawSpec = LGA_LAWS.find((l) => l.id === lawId);
      if (!lawSpec) return;
      setCareer((prev) => {
        if (prev.activeLaws.includes(lawId)) return prev;
        const paid = spendFunds(prev, lawSpec.cost);
        if (!paid) return prev;
        const next: CareerData = {
          ...prev,
          ...paid,
          fame: prev.fame + 15,
          activeLaws: [...prev.activeLaws, lawId],
        };
        syncSceneWithCareer(next, {
          toast: `Enacted ${lawSpec.title}! Enugu State life improved.`,
        });
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleBankTransfer = useCallback(
    (recipient: string, amount: number) => {
      if (amount <= 0) return;
      setCareer((prev) => {
        const paid = spendFunds(prev, amount);
        if (!paid) return prev;
        const tx: BankTransaction = {
          id: `tx_${Date.now()}`,
          title: `Transfer to ${recipient}`,
          amount,
          kind: 'debit',
          timeLabel: 'Today',
        };
        const next: CareerData = {
          ...prev,
          ...paid,
          transactions: [tx, ...prev.transactions],
        };
        syncSceneWithCareer(next, {
          toast: `Transferred ₦${amount.toLocaleString()} to ${recipient}!`,
        });
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleRomanceAction = useCallback(
    (
      npcId: string,
      action: 'date_restaurant' | 'date_bar' | 'date_ngwo' | 'exclusive' | 'marry',
    ) => {
      const npc = NPC_CONTACTS.find((c) => c.id === npcId);
      if (!npc) return;
      setCareer((prev) => {
        const curAff = prev.npcAffinities[npcId] ?? 25;
        if (action === 'exclusive') {
          if (curAff < 70 || prev.relationship.stage === 'married') return prev;
          const next: CareerData = {
            ...prev,
            fame: prev.fame + 8,
            relationship: {
              ...prev.relationship,
              partnerId: npcId,
              stage: 'exclusive',
            },
          };
          syncSceneWithCareer(next, {
            moodDelta: 30,
            toast: `You & ${npc.name} are officially Exclusive!`,
          });
          lagosAudio.playPickupChime();
          return next;
        }
        if (action === 'marry') {
          if (curAff < 88 || prev.relationship.stage === 'married') return prev;
          const paid = spendFunds(prev, 3500);
          if (!paid) return prev;
          const next: CareerData = {
            ...prev,
            ...paid,
            fame: prev.fame + 30,
            npcAffinities: { ...prev.npcAffinities, [npcId]: 100 },
            relationship: {
              ...prev.relationship,
              partnerId: npcId,
              stage: 'married',
            },
          };
          syncSceneWithCareer(next, {
            moodDelta: 100,
            toast: `Married ${npc.name}! Visit your 3D GRA Home to live & bond together!`,
          });
          lagosAudio.playCashChime();
          return next;
        }

        const dateSpec = {
          date_restaurant: { cost: 650, aff: 14, mood: 30, hunger: 55, fame: 5, place: 'Mama Enugu' },
          date_bar: { cost: 800, aff: 16, mood: 40, hunger: 35, fame: 7, place: 'New Haven Open Bar' },
          date_ngwo: { cost: 500, aff: 18, mood: 45, hunger: 15, fame: 8, place: 'Ngwo Waterfall' },
        }[action];
        if (curAff < 35) return prev;
        const paid = spendFunds(prev, dateSpec.cost);
        if (!paid) return prev;

        const nextStage =
          prev.relationship.stage === 'single' ? 'dating' : prev.relationship.stage;
        const next: CareerData = {
          ...prev,
          ...paid,
          fame: prev.fame + dateSpec.fame,
          npcAffinities: {
            ...prev.npcAffinities,
            [npcId]: Math.min(100, curAff + dateSpec.aff),
          },
          relationship: {
            ...prev.relationship,
            partnerId: prev.relationship.partnerId ?? npcId,
            stage: nextStage,
            datesCompleted: prev.relationship.datesCompleted + 1,
          },
        };
        syncSceneWithCareer(next, {
          moodDelta: dateSpec.mood,
          hungerDelta: dateSpec.hunger,
          toast: `Great date at ${dateSpec.place} with ${npc.name}! (+${dateSpec.aff} Bond)`,
        });
        lagosAudio.playPickupChime();
        return next;
      });
    },
    [syncSceneWithCareer],
  );

  const handleLaunchMiniGame = useCallback((kind: MiniGameKind) => {
    setCityHubTab(null);
    setGarageOpen(false);
    setPhaseBeforeModal('playing');
    sceneRef.current?.setPhase('paused');
    setActiveMiniGame(kind);
  }, []);

  const handleMiniGameComplete = useCallback(
    (kind: MiniGameKind, scoreMultiplier: number, won: boolean) => {
      setActiveMiniGame(null);
      if (kind === 'stadium_penalty') {
        const cash = won ? 800 : 200;
        const fameGain = won ? 10 : 3;
        setCareer((prev) => {
          const next: CareerData = {
            ...prev,
            naira: prev.naira + cash,
            totalEarned: prev.totalEarned + cash,
            fame: prev.fame + fameGain,
          };
          syncSceneWithCareer(next, {
            energyDelta: -10,
            fitnessDelta: 5,
            moodDelta: won ? 25 : 8,
            toast: won
              ? `Rangers Penalty Victory! +₦${cash} & +${fameGain} Fame!`
              : `Stadium Shootout Complete: +₦${cash} & +5% Fitness`,
          });
          lagosAudio.playCashChime();
          return next;
        });
      } else {
        const spec = JOB_SPECS[kind];
        const payout = Math.round(spec.shiftPay * scoreMultiplier);
        setCareer((prev) => {
          const dividend = HOUSE_STAGES[prev.houseStage]?.passiveDividend ?? 0;
          const next: CareerData = {
            ...prev,
            naira: prev.naira + payout,
            bankBalance: prev.bankBalance + dividend,
            totalEarned: prev.totalEarned + payout + dividend,
            fame: prev.fame + (won ? 8 : 4),
            activeJob: kind,
          };
          syncSceneWithCareer(next, {
            energyDelta: -spec.energyCost,
            hungerDelta: -8,
            hygieneDelta: -5,
            moodDelta: won ? 10 : 0,
            toast: `Interactive ${spec.title} Shift (${scoreMultiplier}x): +₦${payout.toLocaleString()}!`,
          });
          lagosAudio.playCashChime();
          return next;
        });
      }
      sceneRef.current?.setPhase('playing');
    },
    [syncSceneWithCareer],
  );

  const handleCancelMiniGame = useCallback(() => {
    setActiveMiniGame(null);
    if (phaseBeforeModal === 'playing') {
      sceneRef.current?.setPhase('playing');
    }
  }, [phaseBeforeModal]);

  const anyModalOpen =
    garageOpen || cityHubTab !== null || activeRandomEvent !== null || activeMiniGame !== null;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b0e14]">
      <div ref={canvasMountRef} className="fixed inset-0 h-full w-full" />

      {hud.phase === 'playing' && !anyModalOpen && (
        <GameHUD
          hud={hud}
          cameraMode={cameraMode}
          timeOfDay={timeOfDay}
          weatherMode={weatherMode}
          muted={muted}
          musicEnabled={musicEnabled}
          onCameraChange={handleCameraChange}
          onTimeChange={handleTimeChange}
          onWeatherChange={handleWeatherChange}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onHonk={handleHonk}
          onToggleFoot={handleToggleFoot}
          onToggleHustle={handleToggleHustle}
          onClearGps={() => handleSetGpsTarget(null)}
          onOpenGarage={handleOpenGarage}
          onOpenCityHub={(tab) => openCityHubWithTab(tab ?? 'home')}
          onEnterVenue3D={handleEnterVenue3D}
          onExitInterior={handleExitInterior}
          onTriggerInteriorAction={handleTriggerInteriorAction}
          onTriggerStreetAction={handleTriggerStreetAction}
          onVirtualInput={handleVirtualInput}
        />
      )}

      {!anyModalOpen && hud.phase === 'title' && (
        <StartOverlay
          phase={hud.phase}
          career={career}
          onStart={handleStart}
          onOpenGarage={handleOpenGarage}
          onUpdateCharacter={handleUpdateCharacter}
        />
      )}

      {garageOpen && (
        <GarageModal
          career={career}
          hull={hud.hull}
          fuel={hud.fuel}
          onClose={handleCloseGarage}
          onSelectOrBuyVehicle={handleSelectOrBuyVehicle}
          onBuyUpgrade={handleBuyUpgrade}
          onRepairHull={handleRepairHull}
          onRefuel={handleRefuel}
        />
      )}

      {cityHubTab && (
        <CityHubModal
          initialTab={cityHubTab}
          career={career}
          clock={hud.clock}
          hunger={hud.hunger}
          energy={hud.energy}
          hygiene={hud.hygiene}
          mood={hud.mood}
          fitness={hud.fitness}
          health={hud.health}
          hull={hud.hull}
          hustleActive={hud.hustleActive}
          onClose={handleCloseCityHub}
          onBuildHouse={handleBuildHouse}
          onRestAtHome={handleRestAtHome}
          onShowerAtHome={handleShowerAtHome}
          onTrainSkill={handleTrainSkill}
          onApplyOrSwitchJob={handleApplyOrSwitchJob}
          onWorkShift={handleWorkShift}
          onLaunchMiniGame={handleLaunchMiniGame}
          onOrderRestaurantItem={handleOrderFoodItem}
          onOrderBarItem={handleOrderFoodItem}
          onBankAction={handleBankAction}
          onTradeStock={handleTradeStock}
          onBuyProperty={handleBuyProperty}
          onBuyPermit={handleBuyPermit}
          onClaimGrant={handleClaimGrant}
          onHotelStay={handleHotelStay}
          onMallAction={handleMallAction}
          onVisitSight={handleVisitSight}
          onFastTravel={handleFastTravel}
          onSetGpsTarget={handleSetGpsTarget}
          onToggleHustle={handleToggleHustle}
          onEnterVenue3D={handleEnterVenue3D}
          onUpdateCharacter={handleUpdateCharacter}
          onBuyFurniture={handleBuyFurniture}
          onBuyInventoryItem={handleBuyInventoryItem}
          onUseInventoryItem={handleUseInventoryItem}
          onToggleGenerator={handleToggleGenerator}
          onChatNpc={handleChatNpc}
          onRomanceAction={handleRomanceAction}
          onUpdateTheme={handleUpdateTheme}
          onPostGram={handlePostGram}
          onLikeGram={handleLikeGram}
          onEnactLaw={handleEnactLaw}
          onBankTransfer={handleBankTransfer}
        />
      )}

      {activeRandomEvent && (
        <RandomEventModal
          event={activeRandomEvent}
          naira={career.naira}
          bankBalance={career.bankBalance}
          onSelectChoice={handleResolveRandomEvent}
        />
      )}

      {activeMiniGame && (
        <CareerMiniGameModal
          kind={activeMiniGame}
          jobTitle={
            activeMiniGame === 'stadium_penalty'
              ? 'Nnamdi Azikiwe Stadium'
              : JOB_SPECS[activeMiniGame].title
          }
          onComplete={handleMiniGameComplete}
          onCancel={handleCancelMiniGame}
        />
      )}
    </div>
  );
}
