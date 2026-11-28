export type BannerType = 'character' | 'weapon' | 'standard' | 'chronicled';
export type ItemType = 'character' | 'weapon';
export type ElementType = 'pyro' | 'hydro' | 'anemo' | 'electro' | 'dendro' | 'cryo' | 'geo' | 'none';

export interface WishItem {
  id: string;
  userId?: string;
  bannerType: BannerType;
  name: string;
  itemType: ItemType;
  rarity: 3 | 4 | 5;
  pity: number;
  time: string;
  isWon5050?: boolean;
  guaranteed?: boolean;
}

export interface CharacterInfo {
  name: string;
  element: ElementType;
  weaponType: 'Sword' | 'Claymore' | 'Polearm' | 'Bow' | 'Catalyst';
  rarity: 4 | 5;
  isStandard?: boolean;
  avatarUrl?: string;
}

export interface WeaponInfo {
  name: string;
  weaponType: 'Sword' | 'Claymore' | 'Polearm' | 'Bow' | 'Catalyst';
  rarity: 4 | 5;
  isStandard?: boolean;
}

export interface PrimogemEntry {
  id: string;
  userId?: string;
  date: string;
  amount: number;
  source:
    | 'daily_commissions'
    | 'welkin'
    | 'battle_pass'
    | 'abyss'
    | 'theater'
    | 'events'
    | 'exploration'
    | 'quests'
    | 'codes'
    | 'maintenance'
    | 'shop'
    | 'other';
  note?: string;
}

export const STANDARD_5_STAR_CHARACTERS: string[] = [
  'Jean',
  'Diluc',
  'Mona',
  'Qiqi',
  'Keqing',
  'Tighnari',
  'Dehya',
];

export const STANDARD_5_STAR_WEAPONS: string[] = [
  'Skyward Harp',
  "Amos' Bow",
  'Skyward Blade',
  'Aquila Favonia',
  'Skyward Pride',
  "Wolf's Gravestone",
  'Skyward Spine',
  'Primordial Jade Winged-Spear',
  'Skyward Atlas',
  'Lost Prayer to the Sacred Winds',
];

export const ELEMENT_COLORS: Record<
  ElementType,
  { primary: string; bg: string; border: string; text: string; glow: string }
> = {
  pyro: {
    primary: '#ef4444',
    bg: 'bg-red-500/15',
    border: 'border-red-500/40',
    text: 'text-red-400',
    glow: 'shadow-red-500/20',
  },
  hydro: {
    primary: '#38bdf8',
    bg: 'bg-sky-500/15',
    border: 'border-sky-500/40',
    text: 'text-sky-400',
    glow: 'shadow-sky-500/20',
  },
  anemo: {
    primary: '#2dd4bf',
    bg: 'bg-teal-500/15',
    border: 'border-teal-500/40',
    text: 'text-teal-400',
    glow: 'shadow-teal-500/20',
  },
  electro: {
    primary: '#c084fc',
    bg: 'bg-purple-500/15',
    border: 'border-purple-500/40',
    text: 'text-purple-400',
    glow: 'shadow-purple-500/20',
  },
  dendro: {
    primary: '#4ade80',
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/40',
    text: 'text-emerald-400',
    glow: 'shadow-emerald-500/20',
  },
  cryo: {
    primary: '#93c5fd',
    bg: 'bg-blue-400/15',
    border: 'border-blue-400/40',
    text: 'text-blue-300',
    glow: 'shadow-blue-400/20',
  },
  geo: {
    primary: '#fbbf24',
    bg: 'bg-amber-500/15',
    border: 'border-amber-500/40',
    text: 'text-amber-400',
    glow: 'shadow-amber-500/20',
  },
  none: {
    primary: '#94a3b8',
    bg: 'bg-slate-500/15',
    border: 'border-slate-500/40',
    text: 'text-slate-400',
    glow: 'shadow-slate-500/20',
  },
};

export const CHARACTER_DATABASE: Record<string, CharacterInfo> = {
  Mitya: { name: 'Mitya', element: 'electro', weaponType: 'Catalyst', rarity: 5 },
  Zibai: { name: 'Zibai', element: 'geo', weaponType: 'Sword', rarity: 5 },
  Linnea: { name: 'Linnea', element: 'geo', weaponType: 'Bow', rarity: 5 },
  Skirk: { name: 'Skirk', element: 'cryo', weaponType: 'Sword', rarity: 5 },
  Escoffier: { name: 'Escoffier', element: 'cryo', weaponType: 'Polearm', rarity: 5 },
  Mavuika: { name: 'Mavuika', element: 'pyro', weaponType: 'Claymore', rarity: 5 },
  Citlali: { name: 'Citlali', element: 'cryo', weaponType: 'Catalyst', rarity: 5 },
  Xilonen: { name: 'Xilonen', element: 'geo', weaponType: 'Sword', rarity: 5 },
  Chasca: { name: 'Chasca', element: 'anemo', weaponType: 'Bow', rarity: 5 },
  Kinich: { name: 'Kinich', element: 'dendro', weaponType: 'Claymore', rarity: 5 },
  Emilie: { name: 'Emilie', element: 'dendro', weaponType: 'Polearm', rarity: 5 },
  Arlecchino: { name: 'Arlecchino', element: 'pyro', weaponType: 'Polearm', rarity: 5 },
  Clorinde: { name: 'Clorinde', element: 'electro', weaponType: 'Sword', rarity: 5 },
  Sigewinne: { name: 'Sigewinne', element: 'hydro', weaponType: 'Bow', rarity: 5 },
  Xianyun: { name: 'Xianyun', element: 'anemo', weaponType: 'Catalyst', rarity: 5 },
  Navia: { name: 'Navia', element: 'geo', weaponType: 'Claymore', rarity: 5 },
  Furina: { name: 'Furina', element: 'hydro', weaponType: 'Sword', rarity: 5 },
  Wriothesley: { name: 'Wriothesley', element: 'cryo', weaponType: 'Catalyst', rarity: 5 },
  Neuvillette: { name: 'Neuvillette', element: 'hydro', weaponType: 'Catalyst', rarity: 5 },
  Lyney: { name: 'Lyney', element: 'pyro', weaponType: 'Bow', rarity: 5 },
  Baizhu: { name: 'Baizhu', element: 'dendro', weaponType: 'Catalyst', rarity: 5 },
  Alhaitham: { name: 'Alhaitham', element: 'dendro', weaponType: 'Sword', rarity: 5 },
  Wanderer: { name: 'Wanderer', element: 'anemo', weaponType: 'Catalyst', rarity: 5 },
  Nahida: { name: 'Nahida', element: 'dendro', weaponType: 'Catalyst', rarity: 5 },
  Nilou: { name: 'Nilou', element: 'hydro', weaponType: 'Sword', rarity: 5 },
  Cyno: { name: 'Cyno', element: 'electro', weaponType: 'Polearm', rarity: 5 },
  Tighnari: { name: 'Tighnari', element: 'dendro', weaponType: 'Bow', rarity: 5, isStandard: true },
  Yelan: { name: 'Yelan', element: 'hydro', weaponType: 'Bow', rarity: 5 },
  'Kamisato Ayato': { name: 'Kamisato Ayato', element: 'hydro', weaponType: 'Sword', rarity: 5 },
  'Yae Miko': { name: 'Yae Miko', element: 'electro', weaponType: 'Catalyst', rarity: 5 },
  Shenhe: { name: 'Shenhe', element: 'cryo', weaponType: 'Polearm', rarity: 5 },
  'Arataki Itto': { name: 'Arataki Itto', element: 'geo', weaponType: 'Claymore', rarity: 5 },
  'Raiden Shogun': { name: 'Raiden Shogun', element: 'electro', weaponType: 'Polearm', rarity: 5 },
  Yoimiya: { name: 'Yoimiya', element: 'pyro', weaponType: 'Bow', rarity: 5 },
  'Kaedehara Kazuha': { name: 'Kaedehara Kazuha', element: 'anemo', weaponType: 'Sword', rarity: 5 },
  Eula: { name: 'Eula', element: 'cryo', weaponType: 'Claymore', rarity: 5 },
  'Hu Tao': { name: 'Hu Tao', element: 'pyro', weaponType: 'Polearm', rarity: 5 },
  Xiao: { name: 'Xiao', element: 'anemo', weaponType: 'Polearm', rarity: 5 },
  Ganyu: { name: 'Ganyu', element: 'cryo', weaponType: 'Bow', rarity: 5 },
  Albedo: { name: 'Albedo', element: 'geo', weaponType: 'Sword', rarity: 5 },
  Zhongli: { name: 'Zhongli', element: 'geo', weaponType: 'Polearm', rarity: 5 },
  Tartaglia: { name: 'Tartaglia', element: 'hydro', weaponType: 'Bow', rarity: 5 },
  Klee: { name: 'Klee', element: 'pyro', weaponType: 'Catalyst', rarity: 5 },
  Venti: { name: 'Venti', element: 'anemo', weaponType: 'Bow', rarity: 5 },
  'Kamisato Ayaka': { name: 'Kamisato Ayaka', element: 'cryo', weaponType: 'Sword', rarity: 5 },
  Dehya: { name: 'Dehya', element: 'pyro', weaponType: 'Claymore', rarity: 5, isStandard: true },
  Jean: { name: 'Jean', element: 'anemo', weaponType: 'Sword', rarity: 5, isStandard: true },
  Diluc: { name: 'Diluc', element: 'pyro', weaponType: 'Claymore', rarity: 5, isStandard: true },
  Mona: { name: 'Mona', element: 'hydro', weaponType: 'Catalyst', rarity: 5, isStandard: true },
  Qiqi: { name: 'Qiqi', element: 'cryo', weaponType: 'Sword', rarity: 5, isStandard: true },
  Keqing: { name: 'Keqing', element: 'electro', weaponType: 'Sword', rarity: 5, isStandard: true },
  // 4 Stars
  Bennett: { name: 'Bennett', element: 'pyro', weaponType: 'Sword', rarity: 4 },
  Xiangling: { name: 'Xiangling', element: 'pyro', weaponType: 'Polearm', rarity: 4 },
  Xingqiu: { name: 'Xingqiu', element: 'hydro', weaponType: 'Sword', rarity: 4 },
  Fischl: { name: 'Fischl', element: 'electro', weaponType: 'Bow', rarity: 4 },
  Sucrose: { name: 'Sucrose', element: 'anemo', weaponType: 'Catalyst', rarity: 4 },
  Kuki: { name: 'Kuki Shinobu', element: 'electro', weaponType: 'Sword', rarity: 4 },
  Gaming: { name: 'Gaming', element: 'pyro', weaponType: 'Claymore', rarity: 4 },
  Chevreuse: { name: 'Chevreuse', element: 'pyro', weaponType: 'Polearm', rarity: 4 },
  Kachina: { name: 'Kachina', element: 'geo', weaponType: 'Polearm', rarity: 4 },
  Ororon: { name: 'Ororon', element: 'electro', weaponType: 'Bow', rarity: 4 },
  LanYan: { name: 'Lan Yan', element: 'anemo', weaponType: 'Catalyst', rarity: 4 },
  Valeriy: { name: 'Valeriy', element: 'electro', weaponType: 'Sword', rarity: 4 },
  Charlotte: { name: 'Charlotte', element: 'cryo', weaponType: 'Catalyst', rarity: 4 },
  Rosaria: { name: 'Rosaria', element: 'cryo', weaponType: 'Polearm', rarity: 4 },
};

export const BANNER_CONFIG = {
  character: {
    title: 'Character Event Wish',
    hardPity: 90,
    softPity: 74,
    baseRate5: 0.6,
    baseRate4: 5.1,
    pityResetOn: 5,
    has5050: true,
  },
  weapon: {
    title: 'Weapon Event Wish',
    hardPity: 80,
    softPity: 63,
    baseRate5: 0.7,
    baseRate4: 6.0,
    pityResetOn: 5,
    has5050: false,
    maxFatePoints: 1, // Changed from 2 to 1 in Genshin 5.0!
  },
  standard: {
    title: 'Standard Wish',
    hardPity: 90,
    softPity: 74,
    baseRate5: 0.6,
    baseRate4: 5.1,
    pityResetOn: 5,
    has5050: false,
  },
  chronicled: {
    title: 'Chronicled Wish',
    hardPity: 90,
    softPity: 74,
    baseRate5: 0.6,
    baseRate4: 5.1,
    pityResetOn: 5,
    has5050: true,
    maxFatePoints: 1,
  },
};

export const SOURCE_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  daily_commissions: { label: 'Daily Commissions', icon: 'Sun', color: 'text-amber-400' },
  welkin: { label: 'Welkin Moon', icon: 'Moon', color: 'text-blue-400' },
  abyss: { label: 'Spiral Abyss', icon: 'Shield', color: 'text-indigo-400' },
  theater: { label: 'Imaginarium Theater', icon: 'Drama', color: 'text-purple-400' },
  events: { label: 'Events', icon: 'Sparkles', color: 'text-emerald-400' },
  exploration: { label: 'Exploration & Chests', icon: 'Compass', color: 'text-teal-400' },
  quests: { label: 'Quests & Achievements', icon: 'Scroll', color: 'text-sky-400' },
  codes: { label: 'Redeem Codes', icon: 'Gift', color: 'text-pink-400' },
  maintenance: { label: 'Game Update / Maintenance', icon: 'Wrench', color: 'text-orange-400' },
  battle_pass: { label: 'Battle Pass', icon: 'Award', color: 'text-rose-400' },
  shop: { label: 'Paimon Bargains Shop', icon: 'ShoppingBag', color: 'text-violet-400' },
  other: { label: 'Other Activities', icon: 'MoreHorizontal', color: 'text-slate-400' },
};

export function getCharacterElement(name: string): ElementType {
  const match = CHARACTER_DATABASE[name];
  if (match) return match.element;
  return 'none';
}

// Generate rich initial demo data with realistic pity chains
export function generateDemoWishes(): WishItem[] {
  const now = new Date();
  const wishes: WishItem[] = [];

  // Helper to subtract days
  const dateStr = (daysAgo: number) => {
    const d = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    return d.toISOString().replace('T', ' ').substring(0, 19);
  };

  // 1. Character Banner history
  // Past 5-stars:
  // - Raiden Shogun (at pity 76, won 50/50)
  // - Diluc (at pity 80, lost 50/50)
  // - Furina (at pity 75, guaranteed!)
  // - Xilonen (at pity 24, early lucky win 50/50!)
  // - Mona (at pity 78, lost 50/50)
  // - Current Pity: 62 (Guaranteed next featured!)

  // We add wishes chronologically (older first)
  // Mona pull (Lost 50/50, 78 pulls)
  for (let i = 1; i < 78; i++) {
    wishes.push({
      id: `char-old-mona-${i}`,
      bannerType: 'character',
      name: i % 8 === 0 ? 'Xiangling' : 'Debate Club',
      itemType: i % 8 === 0 ? 'character' : 'weapon',
      rarity: i % 8 === 0 ? 4 : 3,
      pity: i,
      time: dateStr(45),
    });
  }
  wishes.push({
    id: `char-mona-5star`,
    bannerType: 'character',
    name: 'Mona',
    itemType: 'character',
    rarity: 5,
    pity: 78,
    time: dateStr(45),
    isWon5050: false,
    guaranteed: false,
  });

  // Current streak towards next 5-star (62 pulls, guaranteed!)
  for (let i = 1; i <= 62; i++) {
    wishes.push({
      id: `char-curr-${i}`,
      bannerType: 'character',
      name: i % 9 === 0 ? 'Bennett' : i % 7 === 0 ? 'Favonius Sword' : 'Black Tassel',
      itemType: i % 9 === 0 ? 'character' : 'weapon',
      rarity: i % 9 === 0 || i % 7 === 0 ? 4 : 3,
      pity: i,
      time: dateStr(Math.max(1, Math.floor(45 - (i * 44) / 62))),
      guaranteed: true,
    });
  }

  // 2. Weapon Banner history
  // Past 5-stars:
  // - Engulfing Lightning (pity 65)
  // - Current Pity: 44
  for (let i = 1; i < 65; i++) {
    wishes.push({
      id: `wep-old-${i}`,
      bannerType: 'weapon',
      name: i % 8 === 0 ? 'The Stringless' : 'Slingshot',
      itemType: 'weapon',
      rarity: i % 8 === 0 ? 4 : 3,
      pity: i,
      time: dateStr(60),
    });
  }
  wishes.push({
    id: `wep-engulfing-5star`,
    bannerType: 'weapon',
    name: 'Engulfing Lightning',
    itemType: 'weapon',
    rarity: 5,
    pity: 65,
    time: dateStr(60),
    isWon5050: true,
  });

  for (let i = 1; i <= 44; i++) {
    wishes.push({
      id: `wep-curr-${i}`,
      bannerType: 'weapon',
      name: i % 9 === 0 ? 'Rust' : 'Thrilling Tales of Dragon Slayers',
      itemType: 'weapon',
      rarity: i % 9 === 0 ? 4 : 3,
      pity: i,
      time: dateStr(Math.max(2, Math.floor(60 - (i * 58) / 44))),
    });
  }

  // 3. Standard Banner history
  // - Jean (pity 77)
  // - Current Pity: 52
  for (let i = 1; i < 77; i++) {
    wishes.push({
      id: `std-old-${i}`,
      bannerType: 'standard',
      name: i % 9 === 0 ? 'Sucrose' : 'Cool Steel',
      itemType: i % 9 === 0 ? 'character' : 'weapon',
      rarity: i % 9 === 0 ? 4 : 3,
      pity: i,
      time: dateStr(90),
    });
  }
  wishes.push({
    id: `std-jean-5star`,
    bannerType: 'standard',
    name: 'Jean',
    itemType: 'character',
    rarity: 5,
    pity: 77,
    time: dateStr(90),
  });

  for (let i = 1; i <= 52; i++) {
    wishes.push({
      id: `std-curr-${i}`,
      bannerType: 'standard',
      name: i % 8 === 0 ? 'Sacrificial Bow' : 'Harbinger of Dawn',
      itemType: i % 8 === 0 ? 'character' : 'weapon',
      rarity: i % 8 === 0 ? 4 : 3,
      pity: i,
      time: dateStr(Math.max(5, Math.floor(90 - (i * 85) / 52))),
    });
  }

  // 4. Chronicled banner
  for (let i = 1; i <= 18; i++) {
    wishes.push({
      id: `chron-curr-${i}`,
      bannerType: 'chronicled',
      name: i % 10 === 0 ? 'Fischl' : 'Sharpshooter Oath',
      itemType: i % 10 === 0 ? 'character' : 'weapon',
      rarity: i % 10 === 0 ? 4 : 3,
      pity: i,
      time: dateStr(Math.max(10, 40 - i)),
    });
  }

  return wishes;
}

export function generateDemoPrimogemLogs(): PrimogemEntry[] {
  const logs: PrimogemEntry[] = [];
  const now = new Date();

  const makeDate = (daysAgo: number) => {
    const d = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    return d.toISOString().split('T')[0];
  };

  // Last 30 days of daily commissions + welkin
  for (let d = 0; d < 30; d++) {
    const date = makeDate(d);
    logs.push({
      id: `demo-comm-${d}`,
      date,
      amount: 60,
      source: 'daily_commissions',
      note: 'Katheryne Commission Rewards',
    });
    logs.push({
      id: `demo-welkin-${d}`,
      date,
      amount: 90,
      source: 'welkin',
      note: 'Blessing of the Welkin Moon',
    });
  }

  // Spiral Abyss reset on day 5 and day 20
  logs.push({
    id: 'demo-abyss-1',
    date: makeDate(5),
    amount: 800,
    source: 'abyss',
    note: 'Floor 9-12 36 Stars Clear',
  });
  logs.push({
    id: 'demo-abyss-2',
    date: makeDate(20),
    amount: 800,
    source: 'abyss',
    note: 'Floor 9-12 36 Stars Clear',
  });

  // Imaginarium Theater
  logs.push({
    id: 'demo-theater-1',
    date: makeDate(12),
    amount: 620,
    source: 'theater',
    note: 'Visionary Mode Completion',
  });

  // Flagship Event
  logs.push({
    id: 'demo-event-1',
    date: makeDate(8),
    amount: 1000,
    source: 'events',
    note: 'Natlan Fire Festival Event',
  });

  // Exploration
  logs.push({
    id: 'demo-explo-1',
    date: makeDate(3),
    amount: 450,
    source: 'exploration',
    note: 'Chests & Pyroculi Offering',
  });

  // Codes
  logs.push({
    id: 'demo-codes-1',
    date: makeDate(15),
    amount: 300,
    source: 'codes',
    note: 'Version Special Program Livestream Codes',
  });

  // Maintenance
  logs.push({
    id: 'demo-maint-1',
    date: makeDate(28),
    amount: 600,
    source: 'maintenance',
    note: 'Version 5.3 Server Update & Bug Fixes',
  });

  return logs;
}
