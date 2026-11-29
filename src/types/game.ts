export type VehicleId = 'sedan' | 'keke' | 'danfo' | 'okada' | 'suv';
export type CameraMode = 'chase' | 'hood' | 'aerial';
export type TimeOfDay = 'morning' | 'golden' | 'night';
export type WeatherMode = 'clear' | 'rain';
export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type VenueId =
  | 'home'
  | 'jobs'
  | 'restaurant'
  | 'bar'
  | 'bank'
  | 'government'
  | 'hotel'
  | 'polopark'
  | 'ogbete'
  | 'unec'
  | 'ngwo'
  | 'stadium'
  | 'gym'
  | 'owambe'
  | 'sightseeing';

export type PhoneAppId =
  | VenueId
  | 'invest'
  | 'decor'
  | 'bag'
  | 'contacts'
  | 'wardrobe'
  | 'gram'
  | 'richlist'
  | 'lga';

export type InteriorId =
  | 'home'
  | 'restaurant'
  | 'bank'
  | 'government'
  | 'bar'
  | 'hotel'
  | 'polopark'
  | 'ogbete'
  | 'unec'
  | 'ngwo'
  | 'stadium'
  | 'gym'
  | 'owambe';

export type MiniGameKind =
  | 'chef'
  | 'tech_dev'
  | 'banker'
  | 'courier'
  | 'driver'
  | 'civil_servant'
  | 'hotel_manager'
  | 'developer'
  | 'citizen'
  | 'stadium_penalty';

export type JobId =
  | 'citizen'
  | 'chef'
  | 'tech_dev'
  | 'driver'
  | 'courier'
  | 'banker'
  | 'civil_servant'
  | 'hotel_manager'
  | 'developer';

export type HairStyleId = 'fade' | 'afro' | 'braids' | 'bald';
export type OutfitStyleId =
  | 'emerald_tee'
  | 'ankara_orange'
  | 'corporate_suit'
  | 'agbada_gold'
  | 'hoodie_navy';
export type HatStyleId = 'none' | 'yellow_cap' | 'traditional_red';
export type AspirationId = 'landlord' | 'tech_oga' | 'celebrity' | 'culinary_boss';

export interface CharacterStyle {
  name: string;
  skinHex: number;
  hairStyle: HairStyleId;
  outfitStyle: OutfitStyleId;
  hatStyle: HatStyleId;
  aspiration: AspirationId;
}

export const SKIN_TONES: { label: string; hex: number; css: string }[] = [
  { label: 'Deep Ebony', hex: 0x3b2214, css: '#3b2214' },
  { label: 'Rich Cocoa', hex: 0x5c3a21, css: '#5c3a21' },
  { label: 'Warm Bronze', hex: 0x7c4d2b, css: '#7c4d2b' },
  { label: 'Golden Caramel', hex: 0x9c663c, css: '#9c663c' },
];

export const OUTFIT_LABELS: Record<OutfitStyleId, { label: string; primaryCss: string }> = {
  emerald_tee: { label: '042 Emerald Tee', primaryCss: '#059669' },
  ankara_orange: { label: 'Enugu Ankara Print', primaryCss: '#ea580c' },
  corporate_suit: { label: 'Bank Layout Suit', primaryCss: '#1e293b' },
  agbada_gold: { label: 'Chief Gold Agbada', primaryCss: '#ca8a04' },
  hoodie_navy: { label: 'Tech Hub Hoodie', primaryCss: '#1d4ed8' },
};

export const ASPIRATION_LABELS: Record<AspirationId, string> = {
  landlord: 'GRA Estate Landlord',
  tech_oga: '042 Tech Founder',
  celebrity: 'Coal City Icon',
  culinary_boss: 'Enugu Buka Empire',
};

export type FurnitureId =
  | 'ankara_rug'
  | 'tv_smart'
  | 'ac_split'
  | 'dining_deluxe'
  | 'generator'
  | 'solar_inverter';

export interface FurnitureSpec {
  id: FurnitureId;
  name: string;
  price: number;
  category: 'Comfort' | 'Power' | 'Luxury';
  bonusText: string;
  description: string;
}

export const HOME_FURNITURE_CATALOG: FurnitureSpec[] = [
  {
    id: 'ankara_rug',
    name: 'Plush Ankara Living Rug',
    price: 750,
    category: 'Comfort',
    bonusText: '+10% Rest Mood bonus',
    description: 'Vibrant woven living room centerpiece that makes your room feel warm and stylish.',
  },
  {
    id: 'tv_smart',
    name: '65" 4K Smart TV & Decoder',
    price: 1850,
    category: 'Luxury',
    bonusText: 'Watch Live TV in 3D (+20% Mood)',
    description: 'Watch Coal City matches & Nollywood hits in 3D whenever EEDC or your Gen is on.',
  },
  {
    id: 'ac_split',
    name: 'Inverter Split Air Conditioner',
    price: 2600,
    category: 'Comfort',
    bonusText: 'Rest restores +20% extra Energy',
    description: 'Wall-mounted AC unit keeping your Independence Layout bedroom ice cold.',
  },
  {
    id: 'dining_deluxe',
    name: 'Executive 4-Chair Mahogany Dining',
    price: 1600,
    category: 'Luxury',
    bonusText: '+15% Hunger bonus at home meals',
    description: 'Upgrades your home dining area with cushioned gold chairs & full dinnerware.',
  },
  {
    id: 'generator',
    name: '2.5kVA Tiger / Quiet Generator',
    price: 2200,
    category: 'Power',
    bonusText: 'Backup power when EEDC takes light',
    description: 'Placed outside your house—keeps your lights, TV, and AC running during NEPA cuts.',
  },
  {
    id: 'solar_inverter',
    name: '042 Solar & Lithium Inverter',
    price: 6800,
    category: 'Power',
    bonusText: 'Silent 24/7 power (zero fuel needed)',
    description: 'Never worry about EEDC outages or fuel queues again—automatic clean energy.',
  },
];

export type InventoryItemId =
  | 'pure_water'
  | 'okpa_pack'
  | 'suya_wrap'
  | 'raw_groceries'
  | 'fuel_keg'
  | 'soap_kit';

export interface InventoryItemSpec {
  id: InventoryItemId;
  name: string;
  price: number;
  category: 'Drink' | 'Meal' | 'Groceries' | 'Utility';
  hungerGain: number;
  energyGain: number;
  hygieneGain: number;
  moodGain: number;
  fuelGain: number;
  description: string;
}

export const INVENTORY_CATALOG: InventoryItemSpec[] = [
  {
    id: 'pure_water',
    name: 'Chilled Bottled Water & Malt',
    price: 180,
    category: 'Drink',
    hungerGain: 10,
    energyGain: 18,
    hygieneGain: 0,
    moodGain: 8,
    fuelGain: 0,
    description: 'Quick hydration on the move anywhere in Enugu.',
  },
  {
    id: 'okpa_pack',
    name: 'Hot Ogbete Okpa Wrap (Pack)',
    price: 350,
    category: 'Meal',
    hungerGain: 45,
    energyGain: 25,
    hygieneGain: 0,
    moodGain: 14,
    fuelGain: 0,
    description: 'Authentic Enugu Bambara nut pudding kept warm in your bag.',
  },
  {
    id: 'suya_wrap',
    name: 'New Haven Suya Foil Pack',
    price: 850,
    category: 'Meal',
    hungerGain: 68,
    energyGain: 40,
    hygieneGain: 0,
    moodGain: 28,
    fuelGain: 0,
    description: 'Spiced beef suya with onions & yaji pepper ready to eat anytime.',
  },
  {
    id: 'raw_groceries',
    name: 'Shoprite Rice, Stew & Plantain Bag',
    price: 650,
    category: 'Groceries',
    hungerGain: 80,
    energyGain: 50,
    hygieneGain: 0,
    moodGain: 22,
    fuelGain: 0,
    description: 'Stock your home fridge or eat directly for massive Hunger & Energy recovery.',
  },
  {
    id: 'fuel_keg',
    name: '10L Fuel Jerrycan (Car & Gen)',
    price: 450,
    category: 'Utility',
    hungerGain: 0,
    energyGain: 0,
    hygieneGain: 0,
    moodGain: 0,
    fuelGain: 50,
    description: 'Refuels both your parked car (+50%) and your home Generator (+50%)!',
  },
  {
    id: 'soap_kit',
    name: 'Fresh Body Spray & Hygiene Kit',
    price: 300,
    category: 'Utility',
    hungerGain: 0,
    energyGain: 5,
    hygieneGain: 55,
    moodGain: 15,
    fuelGain: 0,
    description: 'Stay crisp before a bank interview or Hotel Presidential date.',
  },
];

export interface NpcContact {
  id: string;
  name: string;
  role: string;
  district: string;
  greeting: string;
  tipText: string;
  romanceable?: boolean;
  outfitColor: number;
}

export type RelationshipStage = 'single' | 'dating' | 'exclusive' | 'married';

export interface RelationshipState {
  partnerId: string | null;
  stage: RelationshipStage;
  datesCompleted: number;
  lastSpouseBonusDay: number;
}

export type StockId = 'TECH042' | 'OGBETE' | 'COALBNK' | 'UDIENRG' | 'RANGERS';

export interface StockSpec {
  id: StockId;
  name: string;
  sector: string;
  basePrice: number;
  volatility: number;
  minPrice: number;
  maxPrice: number;
}

export const STOCK_CATALOG: StockSpec[] = [
  {
    id: 'TECH042',
    name: '042 Innovation Tech PLC',
    sector: 'Software & Fintech',
    basePrice: 480,
    volatility: 0.14,
    minPrice: 220,
    maxPrice: 1250,
  },
  {
    id: 'OGBETE',
    name: 'Ogbete Commerce Group',
    sector: 'Wholesale & Trade',
    basePrice: 310,
    volatility: 0.09,
    minPrice: 150,
    maxPrice: 720,
  },
  {
    id: 'COALBNK',
    name: 'Coal City MicroBank',
    sector: 'Banking & Loans',
    basePrice: 620,
    volatility: 0.08,
    minPrice: 340,
    maxPrice: 1180,
  },
  {
    id: 'UDIENRG',
    name: 'Udi Solar & Grid Ltd',
    sector: 'Clean Energy',
    basePrice: 840,
    volatility: 0.12,
    minPrice: 400,
    maxPrice: 1850,
  },
  {
    id: 'RANGERS',
    name: 'Enugu Rangers Sports',
    sector: 'Stadium & Media',
    basePrice: 260,
    volatility: 0.16,
    minPrice: 110,
    maxPrice: 680,
  },
];

export type RentalPropertyId = 'coal_room' | 'abakpa_shop' | 'newhaven_flat' | 'gra_duplex';

export interface RentalPropertySpec {
  id: RentalPropertyId;
  name: string;
  district: string;
  price: number;
  dailyRent: number;
  fameReward: number;
  description: string;
}

export const RENTAL_PROPERTIES: RentalPropertySpec[] = [
  {
    id: 'coal_room',
    name: 'Coal Camp Self-Contain Unit',
    district: 'Coal Camp',
    price: 4500,
    dailyRent: 550,
    fameReward: 10,
    description: 'Affordable starter rental near Ogbete Market with steady tenant demand.',
  },
  {
    id: 'abakpa_shop',
    name: 'Abakpa Plaza Lock-Up Shop',
    district: 'Abakpa Nike',
    price: 9200,
    dailyRent: 1200,
    fameReward: 18,
    description: 'Busy commercial shopfront paying reliable daily trader rent into Coal City Bank.',
  },
  {
    id: 'newhaven_flat',
    name: 'New Haven 3-Bed Terrace Flat',
    district: 'Chime Ave · New Haven',
    price: 19500,
    dailyRent: 2600,
    fameReward: 32,
    description: 'Modern executive flat leased to tech & banking professionals.',
  },
  {
    id: 'gra_duplex',
    name: 'Old GRA Luxury Rental Duplex',
    district: 'Old GRA · Enugu',
    price: 38000,
    dailyRent: 5400,
    fameReward: 60,
    description: 'Flagship landlord estate delivering massive daily passive income.',
  },
];

export const NPC_CONTACTS: NpcContact[] = [
  {
    id: 'chief_okafor',
    name: 'Chief Okafor (Landlord)',
    role: 'Estate Landlord',
    district: 'Independence Layout',
    greeting: 'My tenant! How is work going in 042 today? Remember Saturday rent & EEDC check!',
    tipText: 'Build Stage 1 Bungalow as soon as you save ₦6,500 so you stop paying weekly rent.',
    romanceable: false,
    outfitColor: 0xca8a04,
  },
  {
    id: 'adaeze_unec',
    name: 'Adaeze (UNEC)',
    role: 'Medical Student & Friend',
    district: 'UNEC / Presidential Rd',
    greeting: 'Heyy! Just finished lectures at UNEC. Are we linking up at Mama Enugu or Ngwo Waterfall?',
    tipText: 'Eating together at Mama Enugu Restaurant boosts your Mood and Fame fast!',
    romanceable: true,
    outfitColor: 0xe11d48,
  },
  {
    id: 'chef_nkechi',
    name: 'Chef Nkechi',
    role: 'Head Chef · Mama Enugu',
    district: 'Ogui Road',
    greeting: 'Ofe Nsala and smoky Jollof are hot on the counter! Ready for a kitchen shift or dinner date?',
    tipText: 'Train Culinary Lv 1 in Jobs & Skills to earn +₦400 bonus tips per diner served!',
    romanceable: true,
    outfitColor: 0xea580c,
  },
  {
    id: 'ifeanyi_tech',
    name: 'Ifeanyi (042 Dev)',
    role: 'Startup Founder',
    district: 'New Haven / Bank Layout',
    greeting: 'We just shipped a fintech update! Level up Tech Lv 2 or check TECH042 on 042 Exchange.',
    tipText: 'Tech Devs earn ₦2,800 per shift and extra bonuses inside Coal City Bank & Polo Park.',
    romanceable: true,
    outfitColor: 0x1d4ed8,
  },
  {
    id: 'officer_emeka',
    name: 'Officer Emeka',
    role: 'State Secretariat Liaison',
    district: 'Lion Building',
    greeting: 'Register your Official 042 Permit at Lion Building to unlock top government & hotel posts.',
    tipText: 'Your 042 Permit cuts FRSC speeding fines in half and unlocks 30-Fame State Grants.',
    romanceable: false,
    outfitColor: 0x15803d,
  },
];

export interface RandomEventChoice {
  label: string;
  resultText: string;
  nairaDelta?: number;
  bankDelta?: number;
  fameDelta?: number;
  moodDelta?: number;
  hungerDelta?: number;
  energyDelta?: number;
  hygieneDelta?: number;
  fuelDelta?: number;
  npcId?: string;
  affinityDelta?: number;
}

export interface RandomEventSpec {
  id: string;
  title: string;
  sender: string;
  description: string;
  choices: RandomEventChoice[];
}

export const ENUGU_RANDOM_EVENTS: RandomEventSpec[] = [
  {
    id: 'ogbete_deal',
    title: 'Ogbete Wholesale Opportunity',
    sender: 'Chinedu (Ogbete Market)',
    description:
      'A supplier at Ogbete Main Market is offloading electronics early. Pitch in ₦600 to flip a quick street profit?',
    choices: [
      {
        label: 'Invest ₦600 (High Profit Chance)',
        resultText: 'Deal cleared at Ogbete! You flipped the stock for +₦1,450 net profit (+4 Fame).',
        nairaDelta: 1450,
        fameDelta: 4,
        moodDelta: 12,
      },
      {
        label: 'Pass Politely',
        resultText: 'Saved your cash for rent and house upgrades.',
        moodDelta: 2,
      },
    ],
  },
  {
    id: 'unec_hangout',
    title: 'Adaeze Invites You to Ogui Rd',
    sender: 'Adaeze (UNEC)',
    description:
      'Adaeze and friends are grabbing hot Jollof & grilled chicken at Mama Enugu Restaurant. Join them for ₦500?',
    choices: [
      {
        label: 'Treat Everyone (-₦500)',
        resultText: 'Great vibes at Mama Enugu! +55% Hunger, +30% Mood, +8 Fame & +15 Relationship!',
        nairaDelta: -500,
        hungerDelta: 55,
        moodDelta: 30,
        fameDelta: 8,
        npcId: 'adaeze_unec',
        affinityDelta: 15,
      },
      {
        label: 'Raincheck (Busy Hustling)',
        resultText: 'Sent Adaeze a quick voice note—catch up later.',
        npcId: 'adaeze_unec',
        affinityDelta: -4,
      },
    ],
  },
  {
    id: 'eedc_clearance',
    title: 'EEDC Neighborhood Transformer Levy',
    sender: 'Independence Layout CDA',
    description:
      'Your street association is servicing the local transformer to reduce EEDC outages. Contribute ₦400?',
    choices: [
      {
        label: 'Pay Street Levy (-₦400)',
        resultText: 'Neighbors salute your civic spirit! +10 Fame & +12 Chief Okafor affinity.',
        nairaDelta: -400,
        fameDelta: 10,
        moodDelta: 10,
        npcId: 'chief_okafor',
        affinityDelta: 12,
      },
      {
        label: 'Skip This Round',
        resultText: 'Kept your cash—Chief Okafor muttered under his breath.',
        npcId: 'chief_okafor',
        affinityDelta: -6,
      },
    ],
  },
  {
    id: 'tech_bounty',
    title: '042 Bug Bounty Gig',
    sender: 'Ifeanyi (042 Tech Hub)',
    description:
      'A local Enugu payment gateway needs an emergency UI fix before morning rush.',
    choices: [
      {
        label: 'Knock Out the Fix (-15% Energy)',
        resultText: 'Shipped cleanly! Ifeanyi wired +₦1,300 directly to your Bank (+6 Fame).',
        bankDelta: 1300,
        energyDelta: -15,
        fameDelta: 6,
        npcId: 'ifeanyi_tech',
        affinityDelta: 12,
      },
      {
        label: 'Rest Instead (+10% Mood)',
        resultText: 'Took care of your rest first.',
        moodDelta: 10,
      },
    ],
  },
  {
    id: 'okpa_festival',
    title: 'Coal City Street Food Tasting',
    sender: 'Chef Nkechi',
    description:
      'Mama Enugu Restaurant is sampling fresh Ofe Nsala & palm wine on Ogui Road right now!',
    choices: [
      {
        label: 'Stop By & Sample (Free!)',
        resultText: 'Delicious plate! +45% Hunger, +20% Energy, +15% Mood.',
        hungerDelta: 45,
        energyDelta: 20,
        moodDelta: 15,
        npcId: 'chef_nkechi',
        affinityDelta: 10,
      },
      {
        label: 'Donate ₦300 Tip to Kitchen Crew',
        resultText: 'Kitchen crew cheered! +60% Hunger, +25% Mood, +7 Fame.',
        nairaDelta: -300,
        hungerDelta: 60,
        moodDelta: 25,
        fameDelta: 7,
        npcId: 'chef_nkechi',
        affinityDelta: 18,
      },
    ],
  },
];

export interface SkillLevels {
  hustle: number;
  tech: number;
  cooking: number;
  charisma: number;
}

export interface JobSpec {
  id: JobId;
  title: string;
  employer: string;
  shiftPay: number;
  energyCost: number;
  minFame: number;
  minSkill?: { key: keyof SkillLevels; level: number };
  requiresPermit: boolean;
  perkLabel: string;
  description: string;
}

export const JOB_SPECS: Record<JobId, JobSpec> = {
  citizen: {
    id: 'citizen',
    title: '042 Independent Resident',
    employer: 'Enugu City Freelance',
    shiftPay: 900,
    energyCost: 12,
    minFame: 0,
    requiresPermit: false,
    perkLabel: 'Freedom to walk, dine, network & take any side gig',
    description: 'Live your Enugu life freely—explore Independence Layout, build skills, and choose your career.',
  },
  chef: {
    id: 'chef',
    title: 'Buka & Grill Chef',
    employer: 'Mama Enugu Restaurant',
    shiftPay: 1750,
    energyCost: 16,
    minFame: 10,
    minSkill: { key: 'cooking', level: 1 },
    requiresPermit: false,
    perkLabel: '+₦400 per diner served inside Mama Enugu Restaurant',
    description: 'Cook Jollof, Ofe Nsala & Okpa and serve seated restaurant guests in 3D.',
  },
  tech_dev: {
    id: 'tech_dev',
    title: 'Coal City Software Dev',
    employer: '042 Tech & Innovation Hub',
    shiftPay: 2800,
    energyCost: 18,
    minFame: 20,
    minSkill: { key: 'tech', level: 2 },
    requiresPermit: false,
    perkLabel: 'High remote shift pay & +₦350 Bank / Polo Park payout',
    description: 'Build apps for Enugu startups from your GRA desk or local cafés.',
  },
  driver: {
    id: 'driver',
    title: '042 Commercial Operator',
    employer: 'Enugu Street Transit',
    shiftPay: 1400,
    energyCost: 15,
    minFame: 0,
    requiresPermit: false,
    perkLabel: '+15% street fare bonus & -15% fuel burn (optional hustle)',
    description: 'Run passenger trips between Ogbete Market, Ogui Road, and Abakpa whenever you toggle Ride Hustle.',
  },
  courier: {
    id: 'courier',
    title: 'Express Dispatch Rider',
    employer: 'Polo Park & Coal City Logistics',
    shiftPay: 1950,
    energyCost: 18,
    minFame: 15,
    requiresPermit: false,
    perkLabel: '+25% fast-delivery bonus & +₦420/shopper at Polo Park',
    description: 'Deliver urgent parcels across UNEC, Polo Park Mall, and Okpara Avenue.',
  },
  banker: {
    id: 'banker',
    title: 'Banking Operations Officer',
    employer: 'Coal City Bank (Bank Layout)',
    shiftPay: 3400,
    energyCost: 22,
    minFame: 35,
    minSkill: { key: 'charisma', level: 2 },
    requiresPermit: false,
    perkLabel: '8% bank interest yield & +₦400/customer in Bank',
    description: 'Serve customers at Bank Layout teller counters on Okpara Avenue.',
  },
  civil_servant: {
    id: 'civil_servant',
    title: 'State Secretariat Officer',
    employer: 'Lion Building (Government House)',
    shiftPay: 4300,
    energyCost: 24,
    minFame: 55,
    requiresPermit: true,
    perkLabel: 'FRSC VIP clearance (+₦350) & +₦450/citizen in Lion Building',
    description: 'Issue permits and assist citizens inside Lion Building, Independence Layout.',
  },
  hotel_manager: {
    id: 'hotel_manager',
    title: 'Hospitality Supervisor',
    employer: 'Hotel Presidential Enugu',
    shiftPay: 5600,
    energyCost: 26,
    minFame: 80,
    minSkill: { key: 'charisma', level: 3 },
    requiresPermit: true,
    perkLabel: '25% suite discount & +₦600/guest in Hotel Lobby',
    description: 'Check in VIP guests inside Hotel Presidential and host executives.',
  },
  developer: {
    id: 'developer',
    title: 'GRA Estate Contractor',
    employer: 'Udi Hills & GRA Properties',
    shiftPay: 8500,
    energyCost: 30,
    minFame: 120,
    minSkill: { key: 'hustle', level: 3 },
    requiresPermit: true,
    perkLabel: '20% house build discount & top GRA/Mall payouts',
    description: 'Lead residential and commercial developments across GRA and New Haven.',
  },
};

export interface SkillCourseSpec {
  key: keyof SkillLevels;
  label: string;
  cost: number;
  energyCost: number;
  description: string;
}

export const SKILL_COURSES: SkillCourseSpec[] = [
  {
    key: 'cooking',
    label: 'Igbo Culinary & Buka Mastery',
    cost: 450,
    energyCost: 15,
    description: 'Unlocks Buka Chef career & boosts restaurant service tips.',
  },
  {
    key: 'tech',
    label: '042 Coding & Product Bootcamp',
    cost: 800,
    energyCost: 18,
    description: 'Unlocks Coal City Software Dev salary shifts.',
  },
  {
    key: 'charisma',
    label: 'Executive Networking & Sales',
    cost: 650,
    energyCost: 15,
    description: 'Unlocks Banking & Hotel Presidential hospitality roles.',
  },
  {
    key: 'hustle',
    label: 'Real Estate & Coal City Hustle',
    cost: 750,
    energyCost: 16,
    description: 'Unlocks GRA Estate Contractor & maximizes street profits.',
  },
];

export interface HouseStageSpec {
  stage: number;
  name: string;
  cost: number;
  restBonusFame: number;
  passiveDividend: number;
  description: string;
}

export const HOUSE_STAGES: HouseStageSpec[] = [
  {
    stage: 0,
    name: 'Enugu Starter Room (Face-Me-I-Face-You)',
    cost: 0,
    restBonusFame: 0,
    passiveDividend: 0,
    description: 'Rented starter room in Independence Layout (₦1,200 weekly rent) with bed, dining table, stove & shower.',
  },
  {
    stage: 1,
    name: '2-Bedroom Coal City Bungalow',
    cost: 6500,
    restBonusFame: 20,
    passiveDividend: 250,
    description: 'Own your home! Zero rent plus ₦250 tenant rent income, full dining lounge & bedroom suite.',
  },
  {
    stage: 2,
    name: 'Modern New Haven Duplex',
    cost: 18000,
    restBonusFame: 45,
    passiveDividend: 550,
    description: 'Two-story duplex with staircase, luxury living area & smart TV. Collects ₦550 landlord rent.',
  },
  {
    stage: 3,
    name: 'GRA Executive Villa',
    cost: 42000,
    restBonusFame: 90,
    passiveDividend: 1100,
    description: 'Marble executive mansion with chandelier, solar car charge & pool terrace. Collects ₦1,100 rent.',
  },
];

export interface BarMenuItem {
  id: string;
  name: string;
  category: 'Food' | 'Drink' | 'Platter';
  price: number;
  hungerGain: number;
  energyGain: number;
  moodGain: number;
  fameGain: number;
}

export const RESTAURANT_MENU: BarMenuItem[] = [
  {
    id: 'okpa_zobo_rest',
    name: 'Hot Enugu Okpa & Chilled Zobo',
    category: 'Food',
    price: 350,
    hungerGain: 45,
    energyGain: 25,
    moodGain: 15,
    fameGain: 2,
  },
  {
    id: 'jollof_chicken',
    name: 'Smoky Party Jollof & Grilled Chicken',
    category: 'Food',
    price: 850,
    hungerGain: 75,
    energyGain: 40,
    moodGain: 30,
    fameGain: 6,
  },
  {
    id: 'ofe_nsala',
    name: 'Ofe Nsala (White Soup) & Pounded Yam',
    category: 'Platter',
    price: 1200,
    hungerGain: 95,
    energyGain: 55,
    moodGain: 35,
    fameGain: 8,
  },
  {
    id: 'isi_ewu',
    name: 'Enugu Isi Ewu Special & Malt',
    category: 'Platter',
    price: 1650,
    hungerGain: 90,
    energyGain: 50,
    moodGain: 48,
    fameGain: 12,
  },
];

export const BAR_MENU: BarMenuItem[] = [
  {
    id: 'okpa_zobo',
    name: 'Hot Enugu Okpa & Chilled Zobo',
    category: 'Food',
    price: 350,
    hungerGain: 40,
    energyGain: 25,
    moodGain: 15,
    fameGain: 2,
  },
  {
    id: 'abacha',
    name: 'Abacha Special (African Salad & Fish)',
    category: 'Food',
    price: 750,
    hungerGain: 65,
    energyGain: 45,
    moodGain: 28,
    fameGain: 5,
  },
  {
    id: 'palmwine',
    name: 'Fresh Ngwo Palm Wine Calabash',
    category: 'Drink',
    price: 600,
    hungerGain: 20,
    energyGain: 20,
    moodGain: 42,
    fameGain: 6,
  },
  {
    id: 'suya_platter',
    name: 'New Haven Suya & Peppered Goat Platter',
    category: 'Platter',
    price: 1800,
    hungerGain: 90,
    energyGain: 60,
    moodGain: 50,
    fameGain: 12,
  },
];

export interface SightseeingSpot {
  id: string;
  name: string;
  district: string;
  x: number;
  z: number;
  fameReward: number;
  cashBonus: number;
  description: string;
}

export const SIGHTSEEING_SPOTS: SightseeingSpot[] = [
  {
    id: 'udi_overlook',
    name: 'Udi Hills & Milliken Overlook',
    district: 'Northern Escarpment',
    x: -145,
    z: -24,
    fameReward: 15,
    cashBonus: 500,
    description: 'Take in the emerald ridges of Udi Hills and historic coal-mining heritage.',
  },
  {
    id: 'ogui_stadium',
    name: 'Nnamdi Azikiwe Stadium (Ogui Rd)',
    district: 'Ogui Road',
    x: -15,
    z: 18,
    fameReward: 16,
    cashBonus: 600,
    description: 'Visit The Cathedral, historic home ground of Enugu Rangers International FC.',
  },
  {
    id: 'okpara_monument',
    name: 'Okpara Square & Lion Building',
    district: 'Independence Layout',
    x: 45,
    z: -22,
    fameReward: 18,
    cashBonus: 650,
    description: 'Visit Enugu’s civic square beside Lion Building Government House.',
  },
  {
    id: 'otigba_drummers',
    name: 'Otigba Junction Three Drummers',
    district: 'Ogui / New Haven Link',
    x: 64,
    z: 0,
    fameReward: 16,
    cashBonus: 550,
    description: 'See the iconic Three Drummers sculpture connecting Ogui Rd, Chime Ave & GRA.',
  },
  {
    id: 'polopark_wheel',
    name: 'Polo Park Mall & Ferris Wheel',
    district: 'Abakaliki Rd · Old GRA',
    x: 185,
    z: 20,
    fameReward: 22,
    cashBonus: 900,
    description: 'Explore Enugu’s premier shopping, Genesis Cinema, and amusement wheel.',
  },
  {
    id: 'milliken_bypass',
    name: 'Milliken Ridge Bypass Vista',
    district: 'North Udi Bypass',
    x: -45,
    z: -52,
    fameReward: 20,
    cashBonus: 800,
    description: 'Cruise the high northern bypass sweeping directly beneath the Udi Hills.',
  },
  {
    id: 'ngwo_waterfall',
    name: 'Ngwo Pine Forest & Waterfall',
    district: 'Ngwo · Udi Escarpment',
    x: -55,
    z: -56,
    fameReward: 24,
    cashBonus: 950,
    description: 'Hike beneath whispering Ngwo pines to the limestone cave cascade and clear pool.',
  },
  {
    id: 'unec_campus',
    name: 'UNEC Enugu Campus',
    district: 'Presidential Rd',
    x: 95,
    z: 20,
    fameReward: 18,
    cashBonus: 650,
    description: 'Walk through the University of Nigeria Enugu Campus lecture halls and hostels.',
  },
];

export interface VehicleSpec {
  id: VehicleId;
  name: string;
  subtitle: string;
  price: number;
  maxSpeed: number;
  accel: number;
  turnSpeed: number;
  width: number;
  length: number;
  fareBonus: number;
  description: string;
}

export const VEHICLE_SPECS: Record<VehicleId, VehicleSpec> = {
  sedan: {
    id: 'sedan',
    name: '042 Personal Saloon',
    subtitle: 'Private Daily Car',
    price: 0,
    maxSpeed: 34,
    accel: 25,
    turnSpeed: 2.85,
    width: 1.9,
    length: 4.1,
    fareBonus: 1.15,
    description: 'Your personal Enugu city car—clean, nimble, and parked right near your GRA apartment.',
  },
  keke: {
    id: 'keke',
    name: '042 Keke Napep',
    subtitle: 'Coal City Tricycle',
    price: 2200,
    maxSpeed: 29,
    accel: 23,
    turnSpeed: 3.15,
    width: 1.5,
    length: 2.5,
    fareBonus: 1.25,
    description: 'Optional yellow commercial tricycle built for weaving around Ogbete Market and Ogui Road.',
  },
  danfo: {
    id: 'danfo',
    name: 'Coal City Shuttle',
    subtitle: 'Ogbete-New Haven Bus',
    price: 5500,
    maxSpeed: 35,
    accel: 20,
    turnSpeed: 2.4,
    width: 2.1,
    length: 4.6,
    fareBonus: 1.5,
    description: 'Optional commuter bus carrying campus crowds between UNEC, Ogui, and Abakpa.',
  },
  okada: {
    id: 'okada',
    name: '042 Dispatch Moto',
    subtitle: 'Express Parcel Rider',
    price: 11000,
    maxSpeed: 45,
    accel: 33,
    turnSpeed: 3.45,
    width: 0.95,
    length: 2.1,
    fareBonus: 1.7,
    description: 'Fast motorbike built for rapid deliveries to Bank Layout & Polo Park.',
  },
  suv: {
    id: 'suv',
    name: 'GRA Executive SUV',
    subtitle: 'Independence Layout Cruiser',
    price: 28000,
    maxSpeed: 42,
    accel: 27,
    turnSpeed: 2.55,
    width: 2.25,
    length: 4.7,
    fareBonus: 2.25,
    description: 'Flagship luxury SUV commanding prestige across Polo Park Mall, GRA, and Okpara Square.',
  },
};

export interface Landmark {
  id: string;
  name: string;
  district: string;
  x: number;
  z: number;
  radius: number;
}

export const ENUGU_LANDMARKS: Landmark[] = [
  { id: 'abakpa', name: 'Abakpa Nike Junction', district: 'Abakpa', x: -175, z: -16, radius: 6.8 },
  { id: 'ogbete', name: 'Ogbete Main Market', district: 'Coal Camp', x: -115, z: 16, radius: 6.8 },
  { id: 'holyghost', name: 'Holy Ghost Cathedral', district: 'Ogui Road', x: -55, z: -16, radius: 6.8 },
  { id: 'stadium', name: 'Nnamdi Azikiwe Stadium', district: 'Ogui Road', x: -15, z: 16, radius: 6.8 },
  { id: 'okpara', name: 'Okpara Square', district: 'Independence Layout', x: 45, z: -16, radius: 6.8 },
  { id: 'unec', name: 'UNEC Main Gate', district: 'Presidential Rd', x: 95, z: 16, radius: 6.8 },
  { id: 'newhaven', name: 'New Haven Market', district: 'Chime Ave', x: 145, z: -16, radius: 6.8 },
  { id: 'polopark', name: 'Polo Park Mall', district: 'Abakaliki Rd · GRA', x: 185, z: 16, radius: 6.8 },
  { id: 'udibypass', name: 'Udi Hills Bypass Plaza', district: 'North Ring Rd', x: -55, z: -52, radius: 7.2 },
  { id: 'coalbypass', name: 'Coal Camp Bypass Hub', district: 'South Ring Rd', x: 85, z: 52, radius: 7.2 },
];

export const ENUGU_CROSS_AVENUES = [-205, -96, -26, 64, 205];

export interface VenueSpot {
  id: VenueId;
  interiorId?: InteriorId;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  actionLabel: string;
}

export const ENUGU_VENUES: VenueSpot[] = [
  {
    id: 'home',
    interiorId: 'home',
    name: 'My GRA Estate Home',
    subtitle: 'Independence Layout · Live Inside, Decorate, EEDC/Gen, Shower & Build',
    x: 85,
    z: -20,
    actionLabel: 'Walk Inside Home',
  },
  {
    id: 'restaurant',
    interiorId: 'restaurant',
    name: 'Mama Enugu Restaurant & Buka',
    subtitle: 'Ogui Rd · Tables & Chairs, Sit & Eat or Serve Guests',
    x: 36,
    z: 20,
    actionLabel: 'Enter Restaurant',
  },
  {
    id: 'bank',
    interiorId: 'bank',
    name: 'Coal City Bank (Bank Layout)',
    subtitle: 'Okpara Ave · Serve Customers, Deposits & Loans',
    x: -75,
    z: 20,
    actionLabel: 'Walk Inside Bank',
  },
  {
    id: 'government',
    interiorId: 'government',
    name: 'Lion Building (Government House)',
    subtitle: 'Independence Layout · Secretariat, Permits & Citizens',
    x: 5,
    z: -20,
    actionLabel: 'Enter Lion Building',
  },
  {
    id: 'bar',
    interiorId: 'bar',
    name: 'New Haven Open Bar & Suya Lounge',
    subtitle: 'Chime Ave · Tables, Stools, DJ Booth & Nightlife',
    x: 138,
    z: 20,
    actionLabel: 'Enter Open Bar',
  },
  {
    id: 'hotel',
    interiorId: 'hotel',
    name: 'Hotel Presidential Enugu',
    subtitle: 'Independence Layout · Check-In Guests & VIP Suites',
    x: 175,
    z: -20,
    actionLabel: 'Enter Hotel Lobby',
  },
  {
    id: 'polopark',
    interiorId: 'polopark',
    name: 'Polo Park Mall & Genesis Cinema',
    subtitle: 'Abakaliki Rd · Food Court Tables, Cinema & Shoprite',
    x: 185,
    z: 20,
    actionLabel: 'Enter Polo Park Mall',
  },
  {
    id: 'ogbete',
    interiorId: 'ogbete',
    name: 'Ogbete Main Market',
    subtitle: 'Coal Camp · Wholesale Stalls, Okpa & Cloth Traders',
    x: -115,
    z: 20,
    actionLabel: 'Walk Inside Ogbete Market',
  },
  {
    id: 'unec',
    interiorId: 'unec',
    name: 'UNEC Campus & Lecture Hall',
    subtitle: 'Presidential Rd · Lecture Benches, Study & Hostels',
    x: 95,
    z: 20,
    actionLabel: 'Enter UNEC Campus',
  },
  {
    id: 'stadium',
    interiorId: 'stadium',
    name: 'Nnamdi Azikiwe Stadium',
    subtitle: 'Ogui Rd · Matchday Turf Pitch & Rangers Penalty Kick',
    x: -15,
    z: 20,
    actionLabel: 'Enter Stadium Pitch',
  },
  {
    id: 'gym',
    interiorId: 'gym',
    name: '042 FitLife Gym & Clinic',
    subtitle: 'New Haven · Treadmills, Weights & Medical Checkup',
    x: 112,
    z: -20,
    actionLabel: 'Enter Gym & Clinic',
  },
  {
    id: 'owambe',
    interiorId: 'owambe',
    name: 'Coal City Owambe Pavilion',
    subtitle: 'Independence Layout · DJ Booth, Jollof Buffet & Naira Spraying',
    x: 138,
    z: -45,
    actionLabel: 'Enter Owambe Party',
  },
  {
    id: 'ngwo',
    interiorId: 'ngwo',
    name: 'Ngwo Pine Forest & Waterfall',
    subtitle: 'North Udi Bypass · Waterfall Resort & Picnic Bridge',
    x: -55,
    z: -56,
    actionLabel: 'Enter Ngwo Waterfall Park',
  },
  {
    id: 'sightseeing',
    name: 'Udi Hills Overlook',
    subtitle: 'Northern Escarpment · Coal City Sightseeing',
    x: -145,
    z: -20,
    actionLabel: 'Sightsee & Snap',
  },
];

export interface MissionState {
  stage: 'to_pickup' | 'to_dropoff';
  pickup: Landmark;
  dropoff: Landmark;
  passengerName: string;
  baseFare: number;
  timeRemaining: number;
  totalTime: number;
  distanceMeters: number;
}

export interface UpgradeLevels {
  engine: number;
  suspension: number;
  tank: number;
}

export interface CareerData {
  naira: number;
  bankBalance: number;
  loanDebt: number;
  totalEarned: number;
  completedTrips: number;
  customersServed: number;
  fame: number;
  uiTheme: UITheme;
  streakDays: number;
  lastStreakDay: number;
  bladder: number;
  social: number;
  billboardText: string;
  lgaApproval: number;
  isLgaChairman: boolean;
  activeLaws: LgaLawId[];
  transactions: BankTransaction[];
  gramPosts: SocialPost[];
  fitness: number;
  health: number;
  houseStage: number; // 0..3
  hasPermit: boolean;
  activeJob: JobId;
  appliedJobs: JobId[];
  skills: SkillLevels;
  character: CharacterStyle;
  ownedFurniture: FurnitureId[];
  inventory: Record<InventoryItemId, number>;
  npcAffinities: Record<string, number>;
  relationship: RelationshipState;
  stockHoldings: Record<StockId, number>;
  stockPrices: Record<StockId, number>;
  ownedProperties: RentalPropertyId[];
  dayNumber: number;
  lastBillDay: number;
  visitedSights: string[];
  vipTripsRemaining: number;
  lastGrantTrip: number;
  unlockedVehicles: VehicleId[];
  activeVehicle: VehicleId;
  upgrades: UpgradeLevels;
}

export interface RadarBlip {
  x: number;
  z: number;
}

export interface StreetPrompt {
  label: string;
  npcId: string;
  isHawker: boolean;
}

export interface InteriorPrompt {
  label: string;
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
    | 'restroom'
    | 'owambe_dance'
    | 'owambe_buffet';
  customerName?: string;
}

export type UITheme = 'gold' | 'night' | 'breeze';

export interface BankTransaction {
  id: string;
  title: string;
  amount: number;
  kind: 'credit' | 'debit';
  timeLabel: string;
}

export interface SocialPost {
  id: string;
  authorName: string;
  authorHandle: string;
  text: string;
  likes: number;
  likedByMe: boolean;
  timeLabel: string;
}

export const INITIAL_GRAM_POSTS: SocialPost[] = [
  {
    id: 'post_1',
    authorName: 'Adaeze (UNEC)',
    authorHandle: '@ada_unec042',
    text: 'Just finished lectures at UNEC! Who is linking up at Ngwo Waterfall or Mama Enugu tonight? 042 to the world!',
    likes: 48,
    likedByMe: false,
    timeLabel: '2h ago',
  },
  {
    id: 'post_2',
    authorName: 'Ifeanyi Dev',
    authorHandle: '@ifeanyi_codes',
    text: 'Shipped a new fintech update on 042 Exchange. Tech stocks are rallying this morning. Check your portfolio!',
    likes: 82,
    likedByMe: true,
    timeLabel: '4h ago',
  },
  {
    id: 'post_3',
    authorName: 'Chief Okafor',
    authorHandle: '@independence_chief',
    text: 'Independence Layout residents! Make sure your solar invertors and generators are serviced before Saturday inspection.',
    likes: 114,
    likedByMe: false,
    timeLabel: '6h ago',
  },
];

export type LgaLawId = 'fuel_subsidy' | 'eedc_boost' | 'buka_relief';

export interface LgaLawSpec {
  id: LgaLawId;
  title: string;
  effectText: string;
  cost: number;
}

export const LGA_LAWS: LgaLawSpec[] = [
  {
    id: 'fuel_subsidy',
    title: 'Coal City Fuel Subsidy Act',
    effectText: 'Halves vehicle and generator fuel depletion rates across Enugu.',
    cost: 1500,
  },
  {
    id: 'eedc_boost',
    title: 'Independence Layout Grid Stabilizer',
    effectText: 'Forces EEDC grid light ON 80% of the time in all districts.',
    cost: 2500,
  },
  {
    id: 'buka_relief',
    title: 'Ogui Road Buka & Market Tax Relief',
    effectText: 'Reduces restaurant food prices and boosts Bukas shift payouts by 25%.',
    cost: 1800,
  },
];

export interface GpsTarget {
  label: string;
  x: number;
  z: number;
}

export interface ClockState {
  dayNumber: number;
  dayName: string;
  hour: number;
  minute: number;
  eedcGridOn: boolean;
  generatorOn: boolean;
  generatorFuel: number;
  hasGenerator: boolean;
  hasSolar: boolean;
  homePowered: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  naira: number;
  bankBalance: number;
  speedKmh: number;
  hull: number;
  fuel: number;
  hunger: number;
  energy: number;
  hygiene: number;
  mood: number;
  fitness: number;
  health: number;
  bladder: number;
  social: number;
  fame: number;
  combo: number;
  isOnFoot: boolean;
  isSitting: boolean;
  hustleActive: boolean;
  tvOn: boolean;
  clock: ClockState;
  gpsTarget: GpsTarget | null;
  insideVenue: InteriorId | null;
  interiorPrompt: InteriorPrompt | null;
  streetPrompt: StreetPrompt | null;
  customersServed: number;
  activeVehicle: VehicleId;
  activeJob: JobId;
  houseStage: number;
  vipTripsRemaining: number;
  hasPermit: boolean;
  mission: MissionState | null;
  toastMessage: string | null;
  toastTone: 'gold' | 'emerald' | 'rose';
  bankAlert: string | null;
  liveChatter: string;
  nearVehiclePrompt: boolean;
  nearCheckpointWarning: boolean;
  nearbyVenue: VenueSpot | null;
  completedTrips: number;
  rankTitle: string;
  directionAngleRad: number;
  playerRadar: RadarBlip;
  targetRadar: RadarBlip | null;
}

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function getEnuguRank(totalEarned: number): string {
  if (totalEarned >= 80000) return '042 Billionaire';
  if (totalEarned >= 35000) return 'GRA Big Boss';
  if (totalEarned >= 15000) return 'Coal City Chairman';
  if (totalEarned >= 5000) return 'Ogbete Commander';
  return '042 City Citizen';
}
