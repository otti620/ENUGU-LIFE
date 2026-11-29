import React, { useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  Briefcase,
  Building2,
  Camera,
  Check,
  Compass,
  Droplets,
  Dumbbell,
  Gamepad2,
  Gift,
  GraduationCap,
  Grid,
  Hammer,
  Heart,
  Hotel,
  Landmark as BankIcon,
  Lock,
  MessageCircle,
  Navigation,
  Package,
  Power,
  Shirt,
  ShoppingBag,
  Signal,
  Sofa,
  Sparkles,
  TrendingUp,
  Trophy,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  ASPIRATION_LABELS,
  AspirationId,
  BAR_MENU,
  BarMenuItem,
  CareerData,
  CharacterStyle,
  ClockState,
  ENUGU_VENUES,
  FurnitureId,
  GpsTarget,
  HOME_FURNITURE_CATALOG,
  HOUSE_STAGES,
  HairStyleId,
  HatStyleId,
  INVENTORY_CATALOG,
  InteriorId,
  InventoryItemId,
  JOB_SPECS,
  JobId,
  MiniGameKind,
  NPC_CONTACTS,
  OUTFIT_LABELS,
  OutfitStyleId,
  PhoneAppId,
  RENTAL_PROPERTIES,
  RESTAURANT_MENU,
  RentalPropertyId,
  SIGHTSEEING_SPOTS,
  SKIN_TONES,
  SKILL_COURSES,
  STOCK_CATALOG,
  SightseeingSpot,
  SkillCourseSpec,
  StockId,
  VEHICLE_SPECS,
  VenueId,
  UITheme,
  LgaLawId,
  LGA_LAWS,
  SocialPost,
  BankTransaction,
  getEnuguRank,
} from '../types/game';

interface CityHubModalProps {
  initialTab: PhoneAppId;
  career: CareerData;
  clock: ClockState;
  hunger: number;
  energy: number;
  hygiene: number;
  mood: number;
  fitness: number;
  health: number;
  hull: number;
  hustleActive: boolean;
  onClose: () => void;
  onBuildHouse: () => void;
  onRestAtHome: () => void;
  onShowerAtHome: () => void;
  onTrainSkill: (course: SkillCourseSpec) => void;
  onApplyOrSwitchJob: (jobId: JobId) => void;
  onWorkShift: (jobId: JobId) => void;
  onLaunchMiniGame: (kind: MiniGameKind) => void;
  onOrderRestaurantItem: (item: BarMenuItem) => void;
  onOrderBarItem: (item: BarMenuItem) => void;
  onBankAction: (
    action:
      | 'deposit_1k'
      | 'deposit_all'
      | 'withdraw_1k'
      | 'withdraw_all'
      | 'interest'
      | 'borrow'
      | 'repay_2500'
      | 'repay_all',
  ) => void;
  onTradeStock: (id: StockId, qtyDelta: number) => void;
  onBuyProperty: (id: RentalPropertyId) => void;
  onBuyPermit: () => void;
  onClaimGrant: () => void;
  onHotelStay: (tier: 'executive' | 'penthouse') => void;
  onMallAction: (choice: 'cinema' | 'food_court' | 'shoprite') => void;
  onVisitSight: (spot: SightseeingSpot) => void;
  onFastTravel: (venueId: VenueId) => void;
  onSetGpsTarget: (target: GpsTarget | null) => void;
  onToggleHustle: () => void;
  onEnterVenue3D: (id: InteriorId) => void;
  onUpdateCharacter: (style: CharacterStyle) => void;
  onBuyFurniture: (id: FurnitureId) => void;
  onBuyInventoryItem: (id: InventoryItemId) => void;
  onUseInventoryItem: (id: InventoryItemId) => void;
  onToggleGenerator: () => void;
  onChatNpc: (npcId: string, action: 'chat' | 'tip' | 'gift') => void;
  onRomanceAction: (
    npcId: string,
    action: 'date_restaurant' | 'date_bar' | 'date_ngwo' | 'exclusive' | 'marry',
  ) => void;
  onUpdateTheme: (theme: UITheme) => void;
  onPostGram: (text: string) => void;
  onLikeGram: (id: string) => void;
  onEnactLaw: (lawId: LgaLawId) => void;
  onBankTransfer: (recipient: string, amount: number) => void;
}

const PHONE_APPS: {
  id: PhoneAppId;
  label: string;
  tileColor: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home & Bills', tileColor: 'bg-amber-500 text-slate-950', icon: Hammer },
  { id: 'decor', label: 'Decor & Solar', tileColor: 'bg-indigo-500 text-white', icon: Sofa },
  { id: 'jobs', label: 'Jobs & Skills', tileColor: 'bg-sky-500 text-slate-950', icon: Briefcase },
  { id: 'invest', label: '042 Invest', tileColor: 'bg-emerald-600 text-white', icon: TrendingUp },
  { id: 'bag', label: 'Ogbete Bag', tileColor: 'bg-emerald-500 text-slate-950', icon: Package },
  { id: 'contacts', label: 'Contacts & Love', tileColor: 'bg-rose-500 text-white', icon: Heart },
  { id: 'wardrobe', label: 'Wardrobe', tileColor: 'bg-fuchsia-500 text-white', icon: Shirt },
  { id: 'restaurant', label: 'Mama Enugu', tileColor: 'bg-orange-500 text-slate-950', icon: Utensils },
  { id: 'bar', label: 'Open Bar', tileColor: 'bg-purple-500 text-white', icon: UtensilsCrossed },
  { id: 'bank', label: 'Coal City Bank', tileColor: 'bg-cyan-500 text-slate-950', icon: BankIcon },
  { id: 'government', label: 'Lion Bldg Gov', tileColor: 'bg-lime-500 text-slate-950', icon: Building2 },
  { id: 'hotel', label: 'Hotel Pres.', tileColor: 'bg-yellow-500 text-slate-950', icon: Hotel },
  { id: 'polopark', label: 'Polo Park', tileColor: 'bg-pink-500 text-white', icon: ShoppingBag },
  { id: 'gym', label: 'FitLife Gym', tileColor: 'bg-teal-500 text-slate-950', icon: Dumbbell },
  { id: 'stadium', label: '042 Stadium', tileColor: 'bg-green-500 text-slate-950', icon: Trophy },
  { id: 'sightseeing', label: '042 Maps & GPS', tileColor: 'bg-blue-500 text-white', icon: Camera },
  { id: 'gram', label: '042Gram', tileColor: 'bg-gradient-to-tr from-pink-500 to-rose-600 text-white', icon: Camera },
  { id: 'richlist', label: 'Rich List', tileColor: 'bg-amber-400 text-slate-950', icon: Trophy },
  { id: 'lga', label: '042 LGA Laws', tileColor: 'bg-lime-600 text-white', icon: Building2 },
  { id: 'owambe', label: 'Owambe Party', tileColor: 'bg-purple-600 text-white', icon: Sparkles },
];

const HAIR_OPTIONS: { id: HairStyleId; label: string }[] = [
  { id: 'fade', label: 'Low Fade' },
  { id: 'afro', label: 'Full Afro' },
  { id: 'braids', label: 'Braids' },
  { id: 'bald', label: 'Clean Bald' },
];

const HAT_OPTIONS: { id: HatStyleId; label: string }[] = [
  { id: 'none', label: 'No Hat' },
  { id: 'yellow_cap', label: '042 Cap' },
  { id: 'traditional_red', label: 'Igbo Red Cap' },
];

export const CityHubModal: React.FC<CityHubModalProps> = ({
  initialTab,
  career,
  clock,
  hunger,
  energy,
  hygiene,
  mood,
  fitness,
  health,
  hull,
  hustleActive,
  onClose,
  onBuildHouse,
  onRestAtHome,
  onShowerAtHome,
  onTrainSkill,
  onApplyOrSwitchJob,
  onWorkShift,
  onLaunchMiniGame,
  onOrderRestaurantItem,
  onOrderBarItem,
  onBankAction,
  onTradeStock,
  onBuyProperty,
  onBuyPermit,
  onClaimGrant,
  onHotelStay,
  onMallAction,
  onVisitSight,
  onFastTravel,
  onSetGpsTarget,
  onToggleHustle,
  onEnterVenue3D,
  onUpdateCharacter,
  onBuyFurniture,
  onBuyInventoryItem,
  onUseInventoryItem,
  onToggleGenerator,
  onChatNpc,
  onRomanceAction,
  onUpdateTheme,
  onPostGram,
  onLikeGram,
  onEnactLaw,
  onBankTransfer,
}) => {
  const [activeTab, setActiveTab] = useState<PhoneAppId>(initialTab);
  const [showLauncher, setShowLauncher] = useState(false);
  const [selectedNpcId, setSelectedNpcId] = useState<string>(NPC_CONTACTS[0].id);
  const [npcReplyNote, setNpcReplyNote] = useState<string | null>(null);
  const [newGramText, setNewGramText] = useState('');
  const [transferRecipient, setTransferRecipient] = useState('Chief Okafor');
  const [transferAmount, setTransferAmount] = useState('1000');

  const totalFunds = career.naira + career.bankBalance;
  const currentHouse = HOUSE_STAGES[career.houseStage] ?? HOUSE_STAGES[0];
  const nextHouse =
    career.houseStage < HOUSE_STAGES.length - 1
      ? HOUSE_STAGES[career.houseStage + 1]
      : null;

  const isDeveloper = career.activeJob === 'developer';
  const nextHouseCost = nextHouse
    ? isDeveloper
      ? Math.round(nextHouse.cost * 0.8)
      : nextHouse.cost
    : 0;

  const isHotelMgr = career.activeJob === 'hotel_manager';
  const execCost = isHotelMgr ? Math.round(1800 * 0.75) : 1800;
  const pentCost = isHotelMgr ? Math.round(4200 * 0.75) : 4200;

  const isBanker = career.activeJob === 'banker';
  const interestRate = isBanker ? 0.08 : 0.05;

  const grantReady =
    career.fame >= 30 && career.completedTrips - career.lastGrantTrip >= 3;
  const tripsLeftForGrant = Math.max(0, 3 - (career.completedTrips - career.lastGrantTrip));

  const jobsList = Object.values(JOB_SPECS);
  const selectedNpc = NPC_CONTACTS.find((n) => n.id === selectedNpcId) ?? NPC_CONTACTS[0];

  const portfolioValue = STOCK_CATALOG.reduce(
    (sum, s) => sum + (career.stockHoldings[s.id] ?? 0) * (career.stockPrices[s.id] ?? s.basePrice),
    0,
  );
  const dailyRentIncome = RENTAL_PROPERTIES.reduce(
    (sum, p) => (career.ownedProperties.includes(p.id) ? sum + p.dailyRent : sum),
    0,
  );
  const currentPartner = career.relationship.partnerId
    ? NPC_CONTACTS.find((n) => n.id === career.relationship.partnerId)
    : null;

  const sightToVenue = (spotId: string): VenueId => {
    if (spotId === 'polopark_wheel') return 'polopark';
    if (spotId === 'okpara_monument') return 'government';
    if (spotId === 'ogui_stadium') return 'stadium';
    if (spotId === 'ngwo_waterfall') return 'ngwo';
    if (spotId === 'unec_campus') return 'unec';
    if (spotId === 'otigba_drummers') return 'bar';
    return 'sightseeing';
  };

  const openApp = (app: PhoneAppId) => {
    setActiveTab(app);
    setShowLauncher(false);
  };

  const timeString = `${clock.dayName} ${String(clock.hour).padStart(2, '0')}:${String(
    clock.minute,
  ).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 sm:p-4">
      <div className="flex w-full max-w-4xl max-h-[92vh] flex-col overflow-hidden rounded-[26px] border-2 border-slate-700/80 bg-[#0b1018] text-slate-100 shadow-2xl">
        {/* Authentic 042 Smartphone Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/95 px-5 py-2.5 text-[11px]">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1 font-semibold text-emerald-400">
              <Signal className="h-3.5 w-3.5" />
              <span>042 5G</span>
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono-tabular font-bold text-slate-200">
              Day {clock.dayNumber} · {timeString}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span
              className={`font-bold ${
                clock.hasSolar
                  ? 'text-emerald-400'
                  : clock.eedcGridOn
                  ? 'text-emerald-300'
                  : clock.generatorOn
                  ? 'text-amber-300'
                  : 'text-rose-400'
              }`}
            >
              {clock.hasSolar
                ? 'SOLAR ON'
                : clock.eedcGridOn
                ? 'EEDC LIGHT ON'
                : clock.generatorOn
                ? `GEN ON (${clock.generatorFuel}%)`
                : 'EEDC OUTAGE'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-tabular font-bold text-emerald-400">
              ₦{career.naira.toLocaleString()}
            </span>
            <span className="font-mono-tabular text-sky-400">
              Bank ₦{career.bankBalance.toLocaleString()}
            </span>
            <BatteryCharging className="h-4 w-4 text-emerald-400" />
          </div>
        </div>

        {/* Phone Header & Navigation */}
        <div className="border-b border-white/10 bg-[#0f141d] px-5 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowLauncher((v) => !v)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  showLauncher
                    ? 'border-amber-400 bg-amber-400 text-slate-950'
                    : 'border-white/12 bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {showLauncher ? (
                  <>
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to App</span>
                  </>
                ) : (
                  <>
                    <Grid className="h-3.5 w-3.5" />
                    <span>All Apps</span>
                  </>
                )}
              </button>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  {showLauncher
                    ? `${career.character.name || 'Citizen'}’s 042 Phone`
                    : PHONE_APPS.find((a) => a.id === activeTab)?.label ?? '042 Phone'}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span>Health <strong className="text-rose-300">{health}%</strong></span>
                  <span>·</span>
                  <span>Fitness <strong className="text-teal-300">{fitness}%</strong></span>
                  <span>·</span>
                  <span>Hunger <strong className="text-orange-300">{hunger}%</strong></span>
                  <span>·</span>
                  <span>Energy <strong className="text-emerald-300">{energy}%</strong></span>
                  <span>·</span>
                  <span>Hygiene <strong className="text-sky-300">{hygiene}%</strong></span>
                  <span>·</span>
                  <span>Mood <strong className="text-amber-300">{mood}%</strong></span>
                  <span>·</span>
                  <span>Fame <strong className="text-amber-400">{career.fame}</strong></span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-white/12 bg-slate-900 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => onUpdateTheme('gold')}
                  className={`rounded px-2 py-1 font-bold transition-colors ${
                    career.uiTheme === 'gold' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Gold
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateTheme('night')}
                  className={`rounded px-2 py-1 font-bold transition-colors ${
                    career.uiTheme === 'night' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Night
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateTheme('breeze')}
                  className={`rounded px-2 py-1 font-bold transition-colors ${
                    career.uiTheme === 'breeze' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Breeze
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close 042 Phone"
                className="rounded-lg border border-white/12 bg-slate-800/80 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Quick App Dock Strip */}
          {!showLauncher && (
            <div className="mt-3 flex gap-1.5 overflow-x-auto rounded-xl border border-white/10 bg-slate-900/85 p-1.5">
              {PHONE_APPS.map((app) => {
                const Icon = app.icon;
                const selected = activeTab === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => openApp(app.id)}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{app.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Phone Screen Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {/* App Launcher Home Grid */}
          {showLauncher ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                <div>
                  <div className="text-xs font-semibold text-amber-400">
                    Aspiration: {ASPIRATION_LABELS[career.character.aspiration]}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-white">
                    {JOB_SPECS[career.activeJob].title} · {VEHICLE_SPECS[career.activeVehicle].name}
                  </div>
                </div>
                <div className="text-xs text-slate-300">
                  Customers Served: <strong className="text-emerald-400">{career.customersServed}</strong> · Trips:{' '}
                  <strong className="text-amber-300">{career.completedTrips}</strong>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {PHONE_APPS.map((app) => {
                  const Icon = app.icon;
                  const active = activeTab === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => openApp(app.id)}
                      className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-3.5 transition-transform hover:-translate-y-0.5 ${
                        active
                          ? 'border-amber-400 bg-slate-800/90'
                          : 'border-white/10 bg-slate-900/70 hover:bg-slate-800/80'
                      }`}
                    >
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-md ${app.tileColor}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-center text-xs font-semibold text-slate-200">
                        {app.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              {/* App 1: Home & Weekly Bills */}
              {activeTab === 'home' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <div className="text-xs font-medium text-amber-400">
                        Independence Layout · Stage {career.houseStage} of 3 ·{' '}
                        {career.houseStage === 0 ? 'Tenant (₦1,200/wk Rent)' : 'Homeowner (₦0 Rent!)'}
                      </div>
                      <h3 className="mt-1 font-display text-xl font-bold text-white">
                        {currentHouse.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {currentHouse.description}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onEnterVenue3D('home')}
                        className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500/25"
                      >
                        Walk Inside House (3D)
                      </button>
                      <button
                        type="button"
                        onClick={() => openApp('decor')}
                        className="rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-3 py-2 text-xs font-bold text-indigo-300 hover:bg-indigo-500/25"
                      >
                        Furnish &amp; Solar ({career.ownedFurniture.length}/6)
                      </button>
                      <button
                        type="button"
                        onClick={() => onFastTravel('home')}
                        className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        <Compass className="h-3.5 w-3.5 text-amber-400" />
                        <span>Go to Home</span>
                      </button>
                      <button
                        type="button"
                        onClick={onShowerAtHome}
                        className="flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
                      >
                        <Droplets className="h-3.5 w-3.5" />
                        <span>Shower (+100%)</span>
                      </button>
                      <button
                        type="button"
                        onClick={onRestAtHome}
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        {career.houseStage >= 3
                          ? 'Rest at Villa (100% + 50% Fuel)'
                          : career.houseStage >= 1
                          ? 'Rest at Home (100% Energy)'
                          : 'Sleep in Bed (+70% Energy)'}
                      </button>
                    </div>
                  </div>

                  {/* Weekly EEDC & Generator Quick Status */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-3.5 text-xs">
                    <div>
                      <span className="font-bold text-white">Power &amp; Saturday Bills:</span>{' '}
                      <span className="text-slate-300">
                        {clock.hasSolar
                          ? 'Solar Inverter powers your home 24/7 (₦0 EEDC bill!).'
                          : career.houseStage === 0
                          ? 'Every Saturday (Day 6, 13...) auto-debits ₦1,200 Rent + ₦450 EEDC.'
                          : 'Homeowner: ₦0 Rent! Only ₦450 EEDC weekly check.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleGenerator}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-3 py-1.5 font-bold text-amber-300 hover:bg-amber-400/25"
                    >
                      <Power className="h-3.5 w-3.5" />
                      <span>
                        {clock.hasSolar
                          ? 'Solar Active'
                          : clock.hasGenerator
                          ? clock.generatorOn
                            ? `Gen ON (${clock.generatorFuel}%)`
                            : 'Switch Gen ON'
                          : 'Buy Gen / Solar'}
                      </span>
                    </button>
                  </div>

                  {nextHouse ? (
                    <div className="rounded-xl border border-amber-400/35 bg-amber-400/8 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold text-amber-300">
                            Next Construction Blueprint · Stage {nextHouse.stage}
                            {isDeveloper && ' (20% GRA Contractor Discount Applied!)'}
                          </div>
                          <h4 className="mt-1 font-display text-lg font-bold text-white">
                            {nextHouse.name}
                          </h4>
                          <p className="mt-1 text-xs text-slate-300">{nextHouse.description}</p>
                          <div className="mt-2 text-xs text-emerald-300">
                            Reward: +{nextHouse.restBonusFame} Fame · +₦{nextHouse.passiveDividend} Bank Rent every street trip · Live 3D Upgrade
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={totalFunds < nextHouseCost}
                          onClick={onBuildHouse}
                          className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 whitespace-nowrap shrink-0"
                        >
                          Build Now · ₦{nextHouseCost.toLocaleString()}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                      Your GRA Executive Villa is fully built—earning ₦1,100 passive bank rent on every street trip!
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                    {HOUSE_STAGES.map((stage) => {
                      const owned = career.houseStage >= stage.stage;
                      return (
                        <div
                          key={stage.stage}
                          className={`rounded-xl border p-3 ${
                            owned
                              ? 'border-emerald-500/40 bg-emerald-500/10'
                              : 'border-white/10 bg-slate-900/50'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className={owned ? 'text-emerald-300' : 'text-slate-400'}>
                              Stage {stage.stage}
                            </span>
                            {owned && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                          </div>
                          <div className="mt-1 text-xs font-bold text-white">{stage.name}</div>
                          <div className="mt-1 font-mono-tabular text-[11px] text-slate-400">
                            {stage.cost === 0
                              ? 'Starter Plot'
                              : `₦${stage.cost.toLocaleString()} · +₦${stage.passiveDividend}/trip`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* App 2: Home Decor & EEDC Power Shop */}
              {activeTab === 'decor' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        Independence Layout Furniture &amp; Solar Store
                      </h3>
                      <p className="text-xs text-slate-400">
                        Every item you buy spawns permanently inside your 3D Home and unlocks gameplay buffs!
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={onToggleGenerator}
                        className="flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/25"
                      >
                        <Power className="h-3.5 w-3.5" />
                        <span>
                          {clock.hasSolar
                            ? 'Solar 24/7 Active'
                            : clock.generatorOn
                            ? `Turn Gen OFF (${clock.generatorFuel}%)`
                            : 'Turn Gen ON'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEnterVenue3D('home')}
                        className="rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        Inspect Home in 3D
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {HOME_FURNITURE_CATALOG.map((item) => {
                      const owned = career.ownedFurniture.includes(item.id);
                      const canAfford = totalFunds >= item.price;
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col justify-between rounded-xl border p-4 ${
                            owned
                              ? 'border-emerald-500/45 bg-emerald-500/10'
                              : 'border-white/10 bg-slate-900/60'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[11px] font-semibold text-indigo-300">
                                  {item.category}
                                </div>
                                <h4 className="font-display text-base font-bold text-white">
                                  {item.name}
                                </h4>
                              </div>
                              <span className="font-mono-tabular text-sm font-bold text-amber-400">
                                {owned ? 'Installed' : `₦${item.price.toLocaleString()}`}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs text-slate-300">{item.description}</p>
                            <div className="mt-2 text-xs font-semibold text-emerald-300">
                              Bonus: {item.bonusText}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={owned || !canAfford}
                            onClick={() => onBuyFurniture(item.id)}
                            className="mt-4 w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400"
                          >
                            {owned ? 'Installed in 3D Home' : `Buy & Install · ₦${item.price.toLocaleString()}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* App 3: Jobs & Skills */}
              {activeTab === 'jobs' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <div className="text-xs text-slate-400">
                        Active Career:{' '}
                        <strong className="text-amber-300">{JOB_SPECS[career.activeJob].title}</strong>
                        <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                        042 Permit:{' '}
                        <strong className={career.hasPermit ? 'text-emerald-400' : 'text-rose-400'}>
                          {career.hasPermit ? 'Approved' : 'Required for Senior Roles (Gov House)'}
                        </strong>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">
                        Street Ride Hustle is completely optional—toggle it on anytime to pick up passengers.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleHustle}
                      className={`rounded-lg px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 ${
                        hustleActive
                          ? 'border border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                          : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                      }`}
                    >
                      {hustleActive ? 'Pause Ride Hustle' : 'Start Street Ride Hustle'}
                    </button>
                  </div>

                  <div>
                    <div className="mb-2.5 flex items-center gap-2 text-xs font-bold text-sky-300">
                      <GraduationCap className="h-4 w-4" />
                      <span>042 Skill Academy (Train skills to unlock high-paying careers)</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                      {SKILL_COURSES.map((course) => {
                        const lvl = career.skills[course.key] ?? 0;
                        const maxed = lvl >= 5;
                        const canTrain = !maxed && totalFunds >= course.cost && energy >= course.energyCost;
                        return (
                          <div
                            key={course.key}
                            className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-3"
                          >
                            <div>
                              <div className="flex items-center justify-between text-xs font-bold">
                                <span className="text-white">{course.label}</span>
                                <span className="font-mono-tabular text-sky-400">Lv {lvl}/5</span>
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                                {course.description}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={!canTrain}
                              onClick={() => onTrainSkill(course)}
                              className="mt-3 w-full rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1.5 text-[11px] font-bold text-sky-300 hover:bg-sky-500/25 disabled:opacity-40"
                            >
                              {maxed
                                ? 'Mastered (Lv 5)'
                                : `Train · ₦${course.cost} (-${course.energyCost}% Eng)`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {jobsList.map((job) => {
                      const applied = career.appliedJobs.includes(job.id);
                      const isActive = career.activeJob === job.id;
                      const meetsFame = career.fame >= job.minFame;
                      const meetsPermit = !job.requiresPermit || career.hasPermit;
                      const meetsSkill =
                        !job.minSkill || (career.skills[job.minSkill.key] ?? 0) >= job.minSkill.level;
                      const eligible = meetsFame && meetsPermit && meetsSkill;

                      return (
                        <div
                          key={job.id}
                          className={`flex flex-col justify-between rounded-xl border p-4 ${
                            isActive
                              ? 'border-amber-400/60 bg-amber-400/8'
                              : 'border-white/10 bg-slate-900/60'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-display text-base font-bold text-white">
                                  {job.title}
                                </h4>
                                <div className="text-xs text-slate-400">{job.employer}</div>
                              </div>
                              <span className="font-mono-tabular text-xs font-bold text-emerald-400 whitespace-nowrap">
                                +₦{job.shiftPay.toLocaleString()}/shift
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-slate-300">
                              {job.description}
                            </p>
                            <div className="mt-2 text-xs font-medium text-sky-300">
                              Career Perk: {job.perkLabel}
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-400">
                              <span>Energy: -{job.energyCost}%</span>
                              <span aria-hidden="true">·</span>
                              <span className={meetsFame ? 'text-slate-300' : 'text-rose-400'}>
                                Min Fame: {job.minFame}
                              </span>
                              {job.minSkill && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className={meetsSkill ? 'text-emerald-300' : 'text-rose-400'}>
                                    {job.minSkill.key.toUpperCase()} Lv {job.minSkill.level}
                                  </span>
                                </>
                              )}
                              {job.requiresPermit && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className={meetsPermit ? 'text-emerald-300' : 'text-rose-400'}>
                                    042 Permit Required
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {!applied ? (
                              <button
                                type="button"
                                disabled={!eligible}
                                onClick={() => onApplyOrSwitchJob(job.id)}
                                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                              >
                                {!eligible && <Lock className="h-3.5 w-3.5" />}
                                <span>{eligible ? 'Apply & Start Job' : 'Requirements Locked'}</span>
                              </button>
                            ) : (
                              <>
                                {!isActive && (
                                  <button
                                    type="button"
                                    onClick={() => onApplyOrSwitchJob(job.id)}
                                    className="rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                                  >
                                    Switch Role
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={energy < job.energyCost}
                                  onClick={() => onWorkShift(job.id)}
                                  className="flex-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500"
                                >
                                  {energy < job.energyCost
                                    ? 'Low Energy'
                                    : `Quick Shift (+₦${job.shiftPay.toLocaleString()})`}
                                </button>
                                <button
                                  type="button"
                                  disabled={energy < job.energyCost}
                                  onClick={() => onLaunchMiniGame(job.id)}
                                  className="flex items-center justify-center gap-1 rounded-lg border border-amber-400/50 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/25 disabled:opacity-40"
                                  title="Play a 12s hands-on challenge for up to 1.6x pay!"
                                >
                                  <Gamepad2 className="h-3.5 w-3.5" />
                                  <span>Play (+60%)</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* App 4: Ogbete Bag & Inventory */}
              {activeTab === 'bag' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <h3 className="font-display text-lg font-bold text-white">
                      Your Backpack &amp; Home Fridge
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Carry food, water, hygiene kits, or fuel jerrycans so you never get stuck hungry or out of fuel!
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {INVENTORY_CATALOG.map((item) => {
                        const qty = career.inventory[item.id] ?? 0;
                        return (
                          <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/70 p-3"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-white">{item.name}</span>
                                <span className="font-mono-tabular text-xs font-bold text-emerald-400">
                                  x{qty}
                                </span>
                              </div>
                              <div className="mt-1 text-[11px] text-slate-400">{item.description}</div>
                            </div>
                            <button
                              type="button"
                              disabled={qty <= 0}
                              onClick={() => onUseInventoryItem(item.id)}
                              className="mt-3 w-full rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500"
                            >
                              {qty > 0 ? 'Use / Consume Now' : 'Empty in Bag'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-2.5 text-xs font-bold text-amber-300">
                      Order Fresh Supplies (Ogbete Main Market &amp; Shoprite Express)
                    </h4>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {INVENTORY_CATALOG.map((item) => {
                        const canAfford = totalFunds >= item.price;
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-3.5"
                          >
                            <div>
                              <div className="text-[11px] font-semibold text-sky-400">{item.category}</div>
                              <div className="text-sm font-bold text-white">{item.name}</div>
                              <div className="mt-1 text-[11px] text-slate-400">
                                {item.hungerGain > 0 && `+${item.hungerGain}% Hunger `}
                                {item.energyGain > 0 && `+${item.energyGain}% Eng `}
                                {item.hygieneGain > 0 && `+${item.hygieneGain}% Hyg `}
                                {item.moodGain > 0 && `+${item.moodGain}% Mood `}
                                {item.fuelGain > 0 && `+${item.fuelGain}% Car+Gen Fuel`}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyInventoryItem(item.id)}
                              className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 whitespace-nowrap shrink-0"
                            >
                              Buy · ₦{item.price}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* App 4: 042 Stock Market & Real Estate Empire */}
              {activeTab === 'invest' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                      <div className="text-xs text-slate-400">Stock Portfolio Value</div>
                      <div className="mt-1 font-mono-tabular text-xl font-bold text-emerald-400">
                        ₦{portfolioValue.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                      <div className="text-xs text-slate-400">Daily Rental Income (Auto-Banked)</div>
                      <div className="mt-1 font-mono-tabular text-xl font-bold text-amber-300">
                        +₦{dailyRentIncome.toLocaleString()}/day
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                      <div className="text-xs text-slate-400">Properties Owned</div>
                      <div className="mt-1 font-mono-tabular text-xl font-bold text-sky-400">
                        {career.ownedProperties.length} / {RENTAL_PROPERTIES.length}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-white">
                        042 Live Stock Exchange (Hourly Enugu Tickers)
                      </h3>
                      <span className="text-xs text-slate-400">
                        Prices update every in-game hour across Coal City
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {STOCK_CATALOG.map((stock) => {
                        const price = career.stockPrices[stock.id] ?? stock.basePrice;
                        const shares = career.stockHoldings[stock.id] ?? 0;
                        const pct = Math.round(((price - stock.basePrice) / stock.basePrice) * 100);
                        return (
                          <div
                            key={stock.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/65 p-3.5"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono-tabular text-sm font-bold text-amber-300">
                                  {stock.id}
                                </span>
                                <span className="text-sm font-bold text-white">{stock.name}</span>
                                <span className="text-xs text-slate-400">· {stock.sector}</span>
                              </div>
                              <div className="mt-1 flex items-center gap-3 text-xs">
                                <span className="font-mono-tabular font-bold text-white">
                                  ₦{price.toLocaleString()}/share
                                </span>
                                <span
                                  className={`font-mono-tabular font-semibold ${
                                    pct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                  }`}
                                >
                                  {pct >= 0 ? `+${pct}%` : `${pct}%`} vs base
                                </span>
                                <span className="text-slate-400">
                                  Owned:{' '}
                                  <strong className="font-mono-tabular text-sky-300">
                                    {shares} (₦{(shares * price).toLocaleString()})
                                  </strong>
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                disabled={totalFunds < price}
                                onClick={() => onTradeStock(stock.id, 1)}
                                className="rounded-lg bg-emerald-500 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500"
                              >
                                Buy 1
                              </button>
                              <button
                                type="button"
                                disabled={totalFunds < price * 5}
                                onClick={() => onTradeStock(stock.id, 5)}
                                className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-40"
                              >
                                Buy 5
                              </button>
                              <button
                                type="button"
                                disabled={shares < 1}
                                onClick={() => onTradeStock(stock.id, -1)}
                                className="rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-400/25 disabled:opacity-40"
                              >
                                Sell 1
                              </button>
                              <button
                                type="button"
                                disabled={shares <= 0}
                                onClick={() => onTradeStock(stock.id, -shares)}
                                className="rounded-lg border border-white/12 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
                              >
                                Sell All
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 font-display text-base font-bold text-white">
                      Enugu Real Estate Rental Empire (Pays Automated Daily Rent)
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {RENTAL_PROPERTIES.map((prop) => {
                        const owned = career.ownedProperties.includes(prop.id);
                        return (
                          <div
                            key={prop.id}
                            className={`flex flex-col justify-between rounded-xl border p-4 ${
                              owned
                                ? 'border-emerald-500/45 bg-emerald-500/10'
                                : 'border-white/10 bg-slate-900/60'
                            }`}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-[11px] font-semibold text-amber-400">
                                    {prop.district}
                                  </div>
                                  <h4 className="font-display text-base font-bold text-white">
                                    {prop.name}
                                  </h4>
                                </div>
                                <span className="font-mono-tabular text-xs font-bold text-emerald-400">
                                  +₦{prop.dailyRent.toLocaleString()}/day
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs text-slate-300">{prop.description}</p>
                            </div>
                            <button
                              type="button"
                              disabled={owned || totalFunds < prop.price}
                              onClick={() => onBuyProperty(prop.id)}
                              className="mt-4 w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400"
                            >
                              {owned
                                ? `Owned · Paying +₦${prop.dailyRent.toLocaleString()}/day`
                                : `Acquire Property · ₦${prop.price.toLocaleString()}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* App 5: 042 Contacts, Dating & Marriage */}
              {activeTab === 'contacts' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-rose-400" />
                      <span>
                        Relationship Status:{' '}
                        <strong className="capitalize text-white">
                          {career.relationship.stage}
                        </strong>
                        {currentPartner && (
                          <span className="text-rose-200">
                            {' '}
                            with <strong>{currentPartner.name}</strong> ({career.relationship.datesCompleted} dates)
                          </span>
                        )}
                      </span>
                    </div>
                    {career.relationship.stage === 'married' && (
                      <span className="font-semibold text-emerald-300">
                        Spouse lives in your 3D GRA Home!
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                    <div className="space-y-2 sm:col-span-5">
                      {NPC_CONTACTS.map((npc) => {
                        const affinity = career.npcAffinities[npc.id] ?? 25;
                        const selected = selectedNpc.id === npc.id;
                        const isPartner = career.relationship.partnerId === npc.id;
                        return (
                          <button
                            key={npc.id}
                            type="button"
                            onClick={() => {
                              setSelectedNpcId(npc.id);
                              setNpcReplyNote(null);
                            }}
                            className={`w-full rounded-xl border p-3 text-left transition-colors ${
                              selected
                                ? 'border-amber-400/60 bg-amber-400/12'
                                : 'border-white/10 bg-slate-900/60 hover:bg-slate-800/80'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-white">
                                {npc.name}
                                {isPartner && (
                                  <span className="ml-1.5 text-[11px] font-semibold text-rose-400">
                                    · {career.relationship.stage === 'married' ? 'Spouse' : 'Partner'}
                                  </span>
                                )}
                              </span>
                              <span className="font-mono-tabular text-xs font-bold text-emerald-400">
                                {affinity}/100
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-400">
                              {npc.role} · {npc.district}
                              {npc.romanceable ? ' · Romanceable' : ''}
                            </div>
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                              <div
                                className={`h-full ${npc.romanceable ? 'bg-rose-400' : 'bg-emerald-400'}`}
                                style={{ width: `${Math.min(100, affinity)}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/70 p-4 sm:col-span-7">
                      <div>
                        <div className="border-b border-white/10 pb-3">
                          <h3 className="font-display text-lg font-bold text-white">
                            {selectedNpc.name}
                          </h3>
                          <div className="text-xs text-sky-300">
                            {selectedNpc.role} · {selectedNpc.district}
                          </div>
                        </div>

                        <div className="mt-4 space-y-3">
                          <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-200">
                            <div className="mb-1 text-[10px] font-bold text-amber-400">
                              Latest 042 Message
                            </div>
                            “{selectedNpc.greeting}”
                          </div>

                          {npcReplyNote && (
                            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs leading-relaxed text-emerald-200">
                              {npcReplyNote}
                            </div>
                          )}

                          {selectedNpc.romanceable && (
                            <div className="rounded-xl border border-rose-400/25 bg-slate-950/75 p-3 space-y-2.5">
                              <div className="text-[11px] font-bold text-rose-300">
                                Dating &amp; Relationship Milestones (Affinity:{' '}
                                {career.npcAffinities[selectedNpc.id] ?? 25}/100)
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  disabled={
                                    (career.npcAffinities[selectedNpc.id] ?? 0) < 35 ||
                                    totalFunds < 650
                                  }
                                  onClick={() => {
                                    onRomanceAction(selectedNpc.id, 'date_restaurant');
                                    setNpcReplyNote(
                                      `Romantic dinner at Mama Enugu with ${selectedNpc.name}! (+14 Bond, +30% Mood)`,
                                    );
                                  }}
                                  className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-bold text-rose-200 hover:bg-rose-500/25 disabled:opacity-40"
                                >
                                  Dinner Date · ₦650
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    (career.npcAffinities[selectedNpc.id] ?? 0) < 35 ||
                                    totalFunds < 800
                                  }
                                  onClick={() => {
                                    onRomanceAction(selectedNpc.id, 'date_bar');
                                    setNpcReplyNote(
                                      `Suya & Palm Wine date at Open Bar with ${selectedNpc.name}! (+16 Bond, +40% Mood)`,
                                    );
                                  }}
                                  className="rounded-lg border border-purple-400/35 bg-purple-500/15 px-2.5 py-1.5 text-[11px] font-bold text-purple-200 hover:bg-purple-500/25 disabled:opacity-40"
                                >
                                  Open Bar Night · ₦800
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    (career.npcAffinities[selectedNpc.id] ?? 0) < 35 ||
                                    totalFunds < 500
                                  }
                                  onClick={() => {
                                    onRomanceAction(selectedNpc.id, 'date_ngwo');
                                    setNpcReplyNote(
                                      `Hiked Ngwo Waterfall together! (+18 Bond, +45% Mood)`,
                                    );
                                  }}
                                  className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-40"
                                >
                                  Ngwo Waterfall · ₦500
                                </button>
                              </div>
                              <div className="flex flex-wrap gap-2 pt-1">
                                <button
                                  type="button"
                                  disabled={
                                    (career.npcAffinities[selectedNpc.id] ?? 0) < 70 ||
                                    (career.relationship.partnerId === selectedNpc.id &&
                                      career.relationship.stage !== 'dating' &&
                                      career.relationship.stage !== 'single') ||
                                    career.relationship.stage === 'married'
                                  }
                                  onClick={() => {
                                    onRomanceAction(selectedNpc.id, 'exclusive');
                                    setNpcReplyNote(
                                      `You and ${selectedNpc.name} are now Exclusive!`,
                                    );
                                  }}
                                  className="rounded-lg border border-amber-400/40 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-400/25 disabled:opacity-40"
                                >
                                  Make Exclusive (70+ Bond)
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    (career.npcAffinities[selectedNpc.id] ?? 0) < 88 ||
                                    totalFunds < 3500 ||
                                    career.relationship.stage === 'married'
                                  }
                                  onClick={() => {
                                    onRomanceAction(selectedNpc.id, 'marry');
                                    setNpcReplyNote(
                                      `She/He said YES! ${selectedNpc.name} moved into your 3D GRA Home!`,
                                    );
                                  }}
                                  className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-400 disabled:bg-slate-800 disabled:text-slate-500"
                                >
                                  {career.relationship.stage === 'married' &&
                                  career.relationship.partnerId === selectedNpc.id
                                    ? 'Happily Married!'
                                    : 'Propose Marriage · ₦3,500 (88+ Bond)'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onChatNpc(selectedNpc.id, 'chat');
                            setNpcReplyNote(
                              `Chatted with ${selectedNpc.name}! (+6 Affinity, +8% Mood)`,
                            );
                          }}
                          className="flex-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          Send Chat (+6 Bond)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onChatNpc(selectedNpc.id, 'tip');
                            setNpcReplyNote(`${selectedNpc.name} Tip: ${selectedNpc.tipText}`);
                          }}
                          className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500/25"
                        >
                          Ask Career Tip
                        </button>
                        <button
                          type="button"
                          disabled={totalFunds < 500}
                          onClick={() => {
                            onChatNpc(selectedNpc.id, 'gift');
                            setNpcReplyNote(
                              `Sent ₦500 Airtime/Gift to ${selectedNpc.name}! (+15 Affinity, +4 Fame)`,
                            );
                          }}
                          className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                        >
                          <Gift className="h-3.5 w-3.5" />
                          <span>Gift ₦500</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* App 6: Wardrobe & Style */}
              {activeTab === 'wardrobe' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <h3 className="font-display text-lg font-bold text-white">
                      GRA Closet · Style &amp; Identity
                    </h3>
                    <p className="text-xs text-slate-400">
                      Every outfit, skin tone, hair, and cap change updates your 3D character immediately!
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl border border-white/10 bg-slate-900/60 p-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300">
                        Citizen Name
                      </label>
                      <input
                        type="text"
                        maxLength={20}
                        value={career.character.name}
                        onChange={(e) =>
                          onUpdateCharacter({ ...career.character, name: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/12 bg-slate-950 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300">
                        Life Aspiration
                      </label>
                      <select
                        value={career.character.aspiration}
                        onChange={(e) =>
                          onUpdateCharacter({
                            ...career.character,
                            aspiration: e.target.value as AspirationId,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/12 bg-slate-950 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                      >
                        {(Object.keys(ASPIRATION_LABELS) as AspirationId[]).map((asp) => (
                          <option key={asp} value={asp}>
                            {ASPIRATION_LABELS[asp]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-300">Skin Tone</div>
                      <div className="mt-2 flex gap-2.5">
                        {SKIN_TONES.map((tone) => (
                          <button
                            key={tone.hex}
                            type="button"
                            onClick={() =>
                              onUpdateCharacter({ ...career.character, skinHex: tone.hex })
                            }
                            className={`h-8 w-8 rounded-lg border-2 ${
                              career.character.skinHex === tone.hex
                                ? 'border-amber-400 scale-110'
                                : 'border-white/20'
                            }`}
                            style={{ backgroundColor: tone.css }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-300">Hairstyle</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {HAIR_OPTIONS.map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() =>
                              onUpdateCharacter({ ...career.character, hairStyle: h.id })
                            }
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              career.character.hairStyle === h.id
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {h.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-300">Cap / Traditional Hat</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {HAT_OPTIONS.map((hat) => (
                          <button
                            key={hat.id}
                            type="button"
                            onClick={() =>
                              onUpdateCharacter({ ...career.character, hatStyle: hat.id })
                            }
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              career.character.hatStyle === hat.id
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {hat.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-300">Outfit</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(Object.keys(OUTFIT_LABELS) as OutfitStyleId[]).map((oid) => (
                          <button
                            key={oid}
                            type="button"
                            onClick={() =>
                              onUpdateCharacter({ ...career.character, outfitStyle: oid })
                            }
                            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                              career.character.outfitStyle === oid
                                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                                : 'border-white/10 bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-sm"
                              style={{ backgroundColor: OUTFIT_LABELS[oid].primaryCss }}
                            />
                            <span>{OUTFIT_LABELS[oid].label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* App 7: Mama Enugu Restaurant */}
              {activeTab === 'restaurant' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        Mama Enugu Restaurant &amp; Buka (Ogui Road)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Walk inside to see all 6 dining tables, 24 chairs &amp; seated diners in 3D—sit down to eat or work behind the hot buka counter!
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onEnterVenue3D('restaurant')}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Walk Inside Restaurant (3D)
                      </button>
                      <button
                        type="button"
                        onClick={() => onFastTravel('restaurant')}
                        className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        <Compass className="h-3.5 w-3.5 text-amber-400" />
                        <span>Go to Restaurant</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {RESTAURANT_MENU.map((item) => {
                      const canAfford = totalFunds >= item.price;
                      return (
                        <div
                          key={item.id}
                          className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-4"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[11px] font-semibold text-orange-400">
                                  {item.category}
                                </div>
                                <h4 className="font-display text-base font-bold text-white">
                                  {item.name}
                                </h4>
                              </div>
                              <span className="font-mono-tabular text-sm font-bold text-emerald-400">
                                ₦{item.price.toLocaleString()}
                              </span>
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-2 text-xs text-slate-300">
                              <span className="text-orange-300">+{item.hungerGain}% Hunger</span>
                              <span className="text-slate-600" aria-hidden="true">·</span>
                              <span>+{item.energyGain}% Energy</span>
                              <span className="text-slate-600" aria-hidden="true">·</span>
                              <span>+{item.moodGain}% Mood</span>
                              <span className="text-slate-600" aria-hidden="true">·</span>
                              <span>+{item.fameGain} Fame</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onOrderRestaurantItem(item)}
                            className="mt-4 w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                          >
                            Order Plate · ₦{item.price.toLocaleString()}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* App 8: Open Bar */}
              {activeTab === 'bar' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        New Haven Open Bar &amp; Suya Lounge
                      </h3>
                      <p className="text-xs text-slate-400">
                        Keeping Mood at 70%+ grants +20% street passenger tip bonuses and extra Fame on every trip!
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onEnterVenue3D('bar')}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Walk Inside Bar (3D)
                      </button>
                      <button
                        type="button"
                        onClick={() => onFastTravel('bar')}
                        className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        <Compass className="h-3.5 w-3.5 text-amber-400" />
                        <span>Drive to Open Bar</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {BAR_MENU.map((item) => {
                      const canAfford = totalFunds >= item.price;
                      return (
                        <div
                          key={item.id}
                          className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-4"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[11px] font-semibold text-amber-400">
                                  {item.category}
                                </div>
                                <h4 className="font-display text-base font-bold text-white">
                                  {item.name}
                                </h4>
                              </div>
                              <span className="font-mono-tabular text-sm font-bold text-emerald-400">
                                ₦{item.price.toLocaleString()}
                              </span>
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-2 text-xs text-slate-300">
                              <span className="text-orange-300">+{item.hungerGain}% Hunger</span>
                              <span className="text-slate-600" aria-hidden="true">·</span>
                              <span>+{item.energyGain}% Energy</span>
                              <span className="text-slate-600" aria-hidden="true">·</span>
                              <span>+{item.moodGain}% Mood</span>
                              <span className="text-slate-600" aria-hidden="true">·</span>
                              <span>+{item.fameGain} Fame</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onOrderBarItem(item)}
                            className="mt-4 w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                          >
                            Order &amp; Pay ₦{item.price.toLocaleString()}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* App 9: Coal City Bank */}
              {activeTab === 'bank' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        Coal City Bank (Bank Layout Branch)
                      </h3>
                      <p className="text-xs text-slate-400">
                        House rents deposit directly here after trips. Bank funds also auto-cover Garage &amp; House builds!
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onEnterVenue3D('bank')}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Walk Inside Bank (3D)
                      </button>
                      <button
                        type="button"
                        onClick={() => onFastTravel('bank')}
                        className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        <Compass className="h-3.5 w-3.5 text-amber-400" />
                        <span>Drive to Bank</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <div className="text-xs text-slate-400">Wallet Cash</div>
                      <div className="mt-1 font-mono-tabular text-2xl font-bold text-emerald-400">
                        ₦{career.naira.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <div className="text-xs text-slate-400">Bank Savings</div>
                      <div className="mt-1 font-mono-tabular text-2xl font-bold text-sky-400">
                        ₦{career.bankBalance.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <div className="text-xs text-slate-400">Outstanding Loan</div>
                      <div className="mt-1 font-mono-tabular text-2xl font-bold text-rose-400">
                        ₦{career.loanDebt.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-2.5 rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <h4 className="text-sm font-bold text-white">Deposits &amp; Savings Yield</h4>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={career.naira < 1000}
                          onClick={() => onBankAction('deposit_1k')}
                          className="rounded-lg bg-sky-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500"
                        >
                          Deposit ₦1,000
                        </button>
                        <button
                          type="button"
                          disabled={career.naira <= 0}
                          onClick={() => onBankAction('deposit_all')}
                          className="rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 disabled:opacity-40"
                        >
                          Deposit All Cash
                        </button>
                        <button
                          type="button"
                          disabled={career.bankBalance < 1000}
                          onClick={() => onBankAction('withdraw_1k')}
                          className="rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
                        >
                          Withdraw ₦1,000
                        </button>
                        <button
                          type="button"
                          disabled={career.bankBalance <= 0}
                          onClick={() => onBankAction('withdraw_all')}
                          className="rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
                        >
                          Withdraw All
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={career.bankBalance < 100}
                        onClick={() => onBankAction('interest')}
                        className="w-full rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        Collect {isBanker ? '8% Banker' : '5%'} Interest (+₦
                        {Math.round(career.bankBalance * interestRate).toLocaleString()})
                      </button>
                    </div>

                    <div className="space-y-2.5 rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <h4 className="text-sm font-bold text-white">Business Loan Desk (Max ₦15,000)</h4>
                      <p className="text-xs text-slate-400">
                        Access quick credit for house building, fleet upgrades, or business permits.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={career.loanDebt + 5000 > 15000}
                          onClick={() => onBankAction('borrow')}
                          className="flex-1 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                        >
                          Borrow ₦5,000
                        </button>
                        <button
                          type="button"
                          disabled={career.loanDebt <= 0 || totalFunds < Math.min(2500, career.loanDebt)}
                          onClick={() => onBankAction('repay_2500')}
                          className="rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
                        >
                          Repay ₦2,500
                        </button>
                        <button
                          type="button"
                          disabled={career.loanDebt <= 0 || totalFunds < career.loanDebt}
                          onClick={() => onBankAction('repay_all')}
                          className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-40"
                        >
                          Clear Loan
                        </button>
                      </div>
                    </div>

                    {/* Virtual Debit Card & Peer Transfer */}
                    <div className="space-y-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 sm:col-span-2">
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-slate-950 p-4 shadow-md">
                        <div>
                          <div className="text-[10px] font-bold text-cyan-400">COAL CITY BANK VIRTUAL DEBIT CARD</div>
                          <div className="mt-1 font-mono-tabular text-base font-bold text-white tracking-widest">
                            5390 ···· ···· 0420
                          </div>
                          <div className="mt-1 text-xs text-slate-400">
                            Cardholder: <strong className="text-white">{career.character.name || 'Citizen'}</strong> · Exp: 12/28
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-slate-400">Available Balance</div>
                          <div className="font-mono-tabular text-lg font-bold text-emerald-400">
                            ₦{career.bankBalance.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-slate-900/80 p-4 space-y-2.5">
                        <h4 className="text-xs font-bold text-cyan-300">Instant Peer-to-Peer Transfer (Enugu Network)</h4>
                        <div className="flex flex-wrap gap-2">
                          <select
                            value={transferRecipient}
                            onChange={(e) => setTransferRecipient(e.target.value)}
                            className="flex-1 rounded-lg border border-white/12 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          >
                            {NPC_CONTACTS.map((npc) => (
                              <option key={npc.id} value={npc.name}>
                                {npc.name} ({npc.role})
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min="100"
                            max="50000"
                            value={transferAmount}
                            onChange={(e) => setTransferAmount(e.target.value)}
                            placeholder="Amount (₦)"
                            className="w-28 rounded-lg border border-white/12 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const amt = Number(transferAmount) || 0;
                              if (amt > 0) {
                                onBankTransfer(transferRecipient, amt);
                              }
                            }}
                            className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                          >
                            Send Transfer
                          </button>
                        </div>
                      </div>

                      {/* Transaction Ledger */}
                      <div className="rounded-xl border border-white/10 bg-slate-900/80 p-4 space-y-2">
                        <h4 className="text-xs font-bold text-slate-200">Recent Bank Transactions</h4>
                        <div className="max-h-40 overflow-y-auto space-y-1.5">
                          {career.transactions.length === 0 ? (
                            <div className="text-xs text-slate-400 py-2">No recent transactions recorded yet.</div>
                          ) : (
                            career.transactions.map((tx) => (
                              <div key={tx.id} className="flex items-center justify-between rounded-lg border border-white/8 bg-slate-950/60 px-3 py-2 text-xs">
                                <div>
                                  <div className="font-semibold text-white">{tx.title}</div>
                                  <div className="text-[10px] text-slate-400">{tx.timeLabel}</div>
                                </div>
                                <div className={`font-mono-tabular font-bold ${tx.kind === 'credit' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                  {tx.kind === 'credit' ? '+' : '-'}₦{tx.amount.toLocaleString()}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* App: 042Gram Feed */}
              {activeTab === 'gram' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-pink-500/30 bg-gradient-to-r from-pink-500/10 to-rose-600/10 p-4">
                    <h3 className="font-display text-lg font-bold text-white">042Gram · Enugu Social Feed</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Share updates, flex your cars and property, and connect with Coal City citizens!
                    </p>
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        maxLength={120}
                        placeholder="What's popping in Enugu today?"
                        value={newGramText}
                        onChange={(e) => setNewGramText(e.target.value)}
                        className="flex-1 rounded-lg border border-white/12 bg-slate-950 px-3 py-2 text-xs text-white focus:border-pink-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onPostGram(newGramText);
                          setNewGramText('');
                        }}
                        className="rounded-lg bg-pink-500 px-4 py-2 text-xs font-bold text-white hover:bg-pink-400 whitespace-nowrap"
                      >
                        Post (+4 Fame)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {career.gramPosts.map((post) => (
                      <div key={post.id} className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-500/20 text-xs font-bold text-pink-300">
                              {post.authorName.charAt(0)}
                            </div>
                            <div>
                              <div className="text-xs font-bold text-white">{post.authorName}</div>
                              <div className="text-[10px] text-slate-400">{post.authorHandle} · {post.timeLabel}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onLikeGram(post.id)}
                            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                              post.likedByMe
                                ? 'border-pink-500/50 bg-pink-500/20 text-pink-300'
                                : 'border-white/10 bg-slate-800 text-slate-300 hover:text-white'
                            }`}
                          >
                            <Heart className={`h-3 w-3 ${post.likedByMe ? 'fill-pink-400 text-pink-400' : ''}`} />
                            <span>{post.likes}</span>
                          </button>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-200">{post.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* App: Rich List */}
              {activeTab === 'richlist' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4">
                    <h3 className="font-display text-lg font-bold text-white">Coal City Rich List Leaderboard</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Rankings of top entrepreneurs, landlords, and billionaires across Enugu State.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {[
                      { name: career.character.name || 'You', net: totalFunds + career.ownedProperties.length * 15000, title: getEnuguRank(career.totalEarned), isYou: true },
                      { name: 'Chief Okafor', net: 145000, title: 'GRA Real Estate Tycoon', isYou: false },
                      { name: 'Ifeanyi Tech', net: 92000, title: '042 Tech Founder', isYou: false },
                      { name: 'Adaeze UNEC', net: 48000, title: 'Student Senator & Influencer', isYou: false },
                      { name: 'Chef Nkechi', net: 35000, title: 'Mama Enugu Buka Queen', isYou: false },
                    ].sort((a, b) => b.net - a.net).map((entry, idx) => (
                      <div
                        key={entry.name}
                        className={`flex items-center justify-between rounded-xl border p-3.5 ${
                          entry.isYou ? 'border-amber-400 bg-amber-400/15' : 'border-white/10 bg-slate-900/60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono-tabular text-sm font-bold text-amber-400">#{idx + 1}</span>
                          <div>
                            <div className="text-sm font-bold text-white flex items-center gap-1.5">
                              <span>{entry.name}</span>
                              {entry.isYou && <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-bold text-slate-950">YOU</span>}
                            </div>
                            <div className="text-[11px] text-slate-400">{entry.title}</div>
                          </div>
                        </div>
                        <div className="font-mono-tabular text-sm font-bold text-emerald-400">
                          ₦{entry.net.toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* App: LGA Laws */}
              {activeTab === 'lga' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-lime-500/30 bg-lime-500/10 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">Enugu LGA Chairmanship &amp; Laws</h3>
                      <p className="mt-1 text-xs text-slate-300">
                        Enact city-wide laws to boost business, reduce fuel burn, or subsidize power.
                      </p>
                    </div>
                    <div className="text-xs font-bold text-lime-300">
                      Active Laws: {career.activeLaws.length} / {LGA_LAWS.length}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {LGA_LAWS.map((law) => {
                      const enacted = career.activeLaws.includes(law.id);
                      const canAfford = totalFunds >= law.cost;
                      return (
                        <div key={law.id} className={`flex flex-col justify-between rounded-xl border p-4 ${enacted ? 'border-lime-500/50 bg-lime-500/10' : 'border-white/10 bg-slate-900/60'}`}>
                          <div>
                            <div className="text-[11px] font-bold text-lime-400">{enacted ? 'Law Enacted' : `₦${law.cost.toLocaleString()}`}</div>
                            <h4 className="font-display text-base font-bold text-white mt-1">{law.title}</h4>
                            <p className="mt-1.5 text-xs text-slate-300">{law.effectText}</p>
                          </div>
                          <button
                            type="button"
                            disabled={enacted || !canAfford}
                            onClick={() => onEnactLaw(law.id)}
                            className="mt-4 w-full rounded-lg bg-lime-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-lime-400 disabled:bg-slate-800 disabled:text-slate-500"
                          >
                            {enacted ? 'Active Law' : `Enact Law · ₦${law.cost.toLocaleString()}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* App: Owambe Party */}
              {activeTab === 'owambe' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-500/30 bg-purple-500/10 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">Coal City Saturday Owambe Pavilion</h3>
                      <p className="mt-1 text-xs text-slate-300">
                        Live Highlife band, DJ Ozigizigi, warm Jollof &amp; Asun buffet, and currency spraying!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEnterVenue3D('owambe')}
                      className="rounded-lg bg-purple-500 px-4 py-2 text-xs font-bold text-white hover:bg-purple-400"
                    >
                      Enter Owambe Party (3D)
                    </button>
                  </div>
                </div>
              )}

              {/* App 10: Government House */}
              {activeTab === 'government' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        Lion Building (Enugu State Government House)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Permits unlock senior roles and slash FRSC checkpoint fines by 50%. Enterprise grants refresh every 3 completed trips.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onEnterVenue3D('government')}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Enter Lion Building (3D)
                      </button>
                      <button
                        type="button"
                        onClick={() => onFastTravel('government')}
                        className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        <Compass className="h-3.5 w-3.5 text-amber-400" />
                        <span>Drive to Lion Building</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <div>
                        <h4 className="font-display text-base font-bold text-white">
                          Official 042 Transport &amp; Business Permit
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          Unlocks State Secretariat, Hotel Presidential, and GRA Estate Contractor careers, halves FRSC fines, and adds +15 Fame.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={career.hasPermit || totalFunds < 2500}
                        onClick={onBuyPermit}
                        className="mt-4 w-full rounded-lg bg-amber-400 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400"
                      >
                        {career.hasPermit ? 'Permit Approved & Active' : 'Register Permit · ₦2,500'}
                      </button>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <div>
                        <h4 className="font-display text-base font-bold text-white">
                          Coal City Citizen Enterprise Grant
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          Enugu State stipend for citizens with 30+ Fame. Awards ₦2,000 every 3 completed street trips.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!grantReady}
                        onClick={onClaimGrant}
                        className="mt-4 w-full rounded-lg bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {career.fame < 30
                          ? `Requires 30 Fame (You have ${career.fame})`
                          : tripsLeftForGrant > 0
                          ? `Complete ${tripsLeftForGrant} more trip(s) to refresh`
                          : 'Collect State Grant (+₦2,000)'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* App 11: Hotel Presidential */}
              {activeTab === 'hotel' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        Hotel Presidential Enugu (Independence Layout)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Checking in grants VIP Chauffeur Boost (+25% fares on your next street trips).
                        {isHotelMgr && ' (25% Hospitality Supervisor Discount Applied!)'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onEnterVenue3D('hotel')}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Walk Inside Lobby (3D)
                      </button>
                      <button
                        type="button"
                        onClick={() => onFastTravel('hotel')}
                        className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        <Compass className="h-3.5 w-3.5 text-amber-400" />
                        <span>Drive to Hotel</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="font-display text-base font-bold text-white">
                            Executive Garden Suite
                          </h4>
                          <span className="font-mono-tabular text-sm font-bold text-amber-400">
                            ₦{execCost.toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300">
                          Overlooks the palm courtyard with breakfast and +3 VIP Chauffeur trips (+25% fares).
                        </p>
                        <div className="mt-2.5 text-xs text-emerald-300">
                          +80% Energy · +50% Mood · +10 Fame · +3 VIP Trips
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={totalFunds < execCost}
                        onClick={() => onHotelStay('executive')}
                        className="mt-4 w-full rounded-lg bg-amber-400 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        Check In · ₦{execCost.toLocaleString()}
                      </button>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-amber-400/40 bg-amber-400/8 p-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="font-display text-base font-bold text-white">
                            Presidential Penthouse &amp; Valet
                          </h4>
                          <span className="font-mono-tabular text-sm font-bold text-amber-300">
                            ₦{pentCost.toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300">
                          Full diplomatic suite plus VIP concierge car wash, full hull repair (Hull: {hull}%), and +5 VIP trips.
                        </p>
                        <div className="mt-2.5 text-xs text-emerald-300">
                          100% Energy &amp; Mood · +25 Fame · 100% Hull Valet · +5 VIP Trips
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={totalFunds < pentCost}
                        onClick={() => onHotelStay('penthouse')}
                        className="mt-4 w-full rounded-lg bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        Book Penthouse · ₦{pentCost.toLocaleString()}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* App 12: Polo Park Mall */}
              {activeTab === 'polopark' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        Polo Park Mall &amp; Genesis Cinema (Abakaliki Rd · Old GRA)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Walk inside to attend shoppers in 3D, catch a movie at Genesis Cinema, or shop at Shoprite.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onEnterVenue3D('polopark')}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Walk Inside Mall (3D)
                      </button>
                      <button
                        type="button"
                        onClick={() => onFastTravel('polopark')}
                        className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        <Compass className="h-3.5 w-3.5 text-amber-400" />
                        <span>Drive to Polo Park</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-base font-bold text-white">
                            Genesis Cinema Screening
                          </h4>
                          <span className="font-mono-tabular text-sm font-bold text-amber-400">₦900</span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300">
                          Catch the latest blockbuster in Old GRA and boost your street reputation.
                        </p>
                        <div className="mt-2.5 text-xs text-emerald-300">+60% Mood · +8 Fame</div>
                      </div>
                      <button
                        type="button"
                        disabled={totalFunds < 900}
                        onClick={() => onMallAction('cinema')}
                        className="mt-4 w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        Buy Ticket · ₦900
                      </button>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-base font-bold text-white">
                            Mall Food Court Combo
                          </h4>
                          <span className="font-mono-tabular text-sm font-bold text-amber-400">₦650</span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300">
                          Jollof rice, grilled chicken &amp; cold malt before your next city run.
                        </p>
                        <div className="mt-2.5 text-xs text-emerald-300">+65% Energy · +25% Mood</div>
                      </div>
                      <button
                        type="button"
                        disabled={totalFunds < 650}
                        onClick={() => onMallAction('food_court')}
                        className="mt-4 w-full rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        Eat Meal · ₦650
                      </button>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-amber-400/35 bg-amber-400/8 p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-base font-bold text-white">
                            Shoprite GRA Basket
                          </h4>
                          <span className="font-mono-tabular text-sm font-bold text-amber-300">₦1,400</span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300">
                          Stock your Independence Layout home &amp; ride in style around Enugu.
                        </p>
                        <div className="mt-2.5 text-xs text-emerald-300">
                          +40% Energy · +35% Mood · +14 Fame
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={totalFunds < 1400}
                        onClick={() => onMallAction('shoprite')}
                        className="mt-4 w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        Shop Now · ₦1,400
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Apps 13–17: New Walkable Enugu Districts (Gym, Stadium, Ogbete, UNEC, Ngwo) */}
              {(activeTab === 'gym' ||
                activeTab === 'stadium' ||
                activeTab === 'ogbete' ||
                activeTab === 'unec' ||
                activeTab === 'ngwo') && (() => {
                const spot = ENUGU_VENUES.find((v) => v.id === activeTab);
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                      <div>
                        <h3 className="font-display text-lg font-bold text-white">
                          {spot?.name ?? activeTab}
                        </h3>
                        <p className="text-xs text-slate-400">{spot?.subtitle}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {spot?.interiorId && (
                          <button
                            type="button"
                            onClick={() => onEnterVenue3D(spot.interiorId!)}
                            className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                          >
                            {spot.actionLabel} (3D)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onFastTravel(activeTab)}
                          className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                        >
                          <Compass className="h-3.5 w-3.5 text-amber-400" />
                          <span>Drive There</span>
                        </button>
                      </div>
                    </div>

                    {activeTab === 'stadium' && (
                      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold text-emerald-300">
                            Nnamdi Azikiwe Stadium · Matchday Turf
                          </div>
                          <div className="mt-1 text-sm font-bold text-white">
                            Play Enugu Rangers Penalty Shootout!
                          </div>
                          <p className="mt-0.5 text-xs text-slate-300">
                            Score past the Coal City keeper to win +₦800 cash prize and +10 Fame.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onLaunchMiniGame('stadium_penalty')}
                          className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                        >
                          Kick Penalty Now
                        </button>
                      </div>
                    )}

                    {activeTab === 'gym' && (
                      <div className="rounded-xl border border-teal-400/30 bg-teal-500/10 p-4 text-xs text-slate-200 space-y-1.5">
                        <div className="font-bold text-teal-300">
                          042 FitLife Gym &amp; Medical Clinic Benefits
                        </div>
                        <p>
                          Walk inside to hit the Bench Press &amp; Treadmills (+14% Fitness, unlocks faster street sprinting at 60%+ Fitness) or visit the Doctor Exam Bed to restore Health to 100% (₦400).
                        </p>
                      </div>
                    )}

                    {activeTab === 'ogbete' && (
                      <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-xs text-slate-200 space-y-1.5">
                        <div className="font-bold text-amber-300">
                          Ogbete Main Market Wholesale Stalls
                        </div>
                        <p>
                          Step inside to walk past fabric, yam, and electronics stalls, negotiate wholesale flips at the stall counter, or open Ogbete Bag supplies anytime.
                        </p>
                      </div>
                    )}

                    {activeTab === 'unec' && (
                      <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 p-4 text-xs text-slate-200 space-y-1.5">
                        <div className="font-bold text-sky-300">
                          UNEC Enugu Campus · Lecture Hall &amp; Hostels
                        </div>
                        <p>
                          Walk inside the lecture hall to attend seminars (+6 Fame &amp; +₦250 study stipend), meet classmates, or rest in the student hostel!
                        </p>
                      </div>
                    )}

                    {activeTab === 'ngwo' && (
                      <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-xs text-slate-200 space-y-1.5">
                        <div className="font-bold text-emerald-300">
                          Ngwo Pine Forest &amp; Waterfall Resort
                        </div>
                        <p>
                          Walk across the wooden pine bridge to the animated limestone cave waterfall—take a plunge dip (+55% Mood, +25% Health, 100% Hygiene) or picnic with your date!
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* App 18: 042 GPS Map & Sightseeing */}
              {activeTab === 'sightseeing' && (
                <div className="space-y-5">
                  <div>
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                        <Navigation className="h-4 w-4" />
                        <span>042 GPS Waypoints (Set a 3D arrow beacon or walk straight inside)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSetGpsTarget(null)}
                        className="text-xs font-semibold text-slate-400 hover:text-white"
                      >
                        Clear GPS
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                      {ENUGU_VENUES.map((v) => (
                        <div
                          key={v.id}
                          className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-3"
                        >
                          <div>
                            <div className="text-xs font-bold text-white">{v.name}</div>
                            <div className="mt-0.5 text-[11px] text-slate-400">{v.subtitle}</div>
                          </div>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onSetGpsTarget({ label: v.name, x: v.x, z: v.z });
                                onClose();
                              }}
                              className="flex-1 rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-1 text-[11px] font-bold text-sky-300 hover:bg-sky-500/25"
                            >
                              Set GPS
                            </button>
                            {v.interiorId && (
                              <button
                                type="button"
                                onClick={() => onEnterVenue3D(v.interiorId!)}
                                className="rounded-md bg-emerald-500 px-2 py-1 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                              >
                                Enter 3D
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        Coal City Sightseeing &amp; Heritage Tour
                      </h3>
                      <p className="text-xs text-slate-400">
                        Discover all {SIGHTSEEING_SPOTS.length} Enugu landmarks ({career.visitedSights.length}/{SIGHTSEEING_SPOTS.length} visited).
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                      <Sparkles className="h-4 w-4" />
                      <span>042 Explorer</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {SIGHTSEEING_SPOTS.map((spot) => {
                      const visited = career.visitedSights.includes(spot.id);
                      return (
                        <div
                          key={spot.id}
                          className={`flex flex-col justify-between rounded-xl border p-4 ${
                            visited
                              ? 'border-emerald-500/40 bg-emerald-500/10'
                              : 'border-white/10 bg-slate-900/60'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-amber-400">
                                {spot.district}
                              </span>
                              <span className="text-[11px] font-semibold text-emerald-400">
                                {visited ? 'Visited' : `+₦${spot.cashBonus} · +${spot.fameReward} Fame`}
                              </span>
                            </div>
                            <h4 className="mt-1 font-display text-base font-bold text-white">
                              {spot.name}
                            </h4>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                              {spot.description}
                            </p>
                          </div>

                          <div className="mt-4 flex gap-2">
                            <button
                              type="button"
                              onClick={() => onFastTravel(sightToVenue(spot.id))}
                              className="flex items-center gap-1 rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                            >
                              <Compass className="h-3.5 w-3.5 text-amber-400" />
                              <span>Go There</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onVisitSight(spot)}
                              className="flex-1 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                            >
                              {visited ? 'Enjoy View Again (+5% Mood)' : 'Sightsee & Capture Memory'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
