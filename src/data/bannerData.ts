import { ElementType } from './genshinData.ts';

export interface FeaturedCharacter {
  name: string;
  title: string;
  element: ElementType;
  weaponType: 'Sword' | 'Claymore' | 'Polearm' | 'Bow' | 'Catalyst';
  rarity: 5;
  splashUrl?: string;
  cardUrl?: string;
  iconUrl?: string;
  featured4Stars: {
    name: string;
    element: ElementType;
    iconUrl?: string;
  }[];
}

export interface FeaturedWeaponBanner {
  name: string;
  title: string;
  featured5Stars: {
    name: string;
    weaponType: 'Sword' | 'Claymore' | 'Polearm' | 'Bow' | 'Catalyst';
    signatureFor: string;
    iconUrl?: string;
  }[];
  featured4Stars: {
    name: string;
    iconUrl?: string;
  }[];
}

export interface ActiveBannerSchedule {
  version: string;
  phase: string;
  title: string;
  startDate: string; // ISO 8601
  endDate: string; // ISO 8601
  characterBanners: FeaturedCharacter[];
  weaponBanner: FeaturedWeaponBanner;
  chronicledBanner?: {
    title: string;
    region: string;
    featuredPool: string[];
  };
}

/**
 * Verified Genshin Wiki CDN URLs (with exact MD5 hashes) as secondary fallback
 */
export const VERIFIED_WIKI_URLS: Record<string, string> = {
  // Character Portraits / Splashes
  'splash:mitya': 'https://static.wikia.nocookie.net/gensin-impact/images/5/5d/Mitya_Portrait.png/revision/latest?cb=20261104030804',
  'splash:furina': 'https://static.wikia.nocookie.net/gensin-impact/images/6/62/Furina_Portrait.png/revision/latest?cb=20260806083853',
  'splash:skirk': 'https://static.wikia.nocookie.net/gensin-impact/images/e/e2/Skirk_Portrait.png/revision/latest?cb=20261007093432',
  'splash:escoffier': 'https://static.wikia.nocookie.net/gensin-impact/images/4/45/Escoffier_Portrait.png/revision/latest?cb=20260305094604',
  'splash:zibai': 'https://static.wikia.nocookie.net/gensin-impact/images/2/21/Zibai_Portrait.png/revision/latest?cb=20260302115955',
  'splash:linnea': 'https://static.wikia.nocookie.net/gensin-impact/images/5/51/Linnea_Portrait.png/revision/latest?cb=20260421040235',

  // Character Icons
  'icon:mitya': 'https://static.wikia.nocookie.net/gensin-impact/images/f/fd/Mitya_Icon.png/revision/latest?cb=20260812125544',
  'icon:furina': 'https://static.wikia.nocookie.net/gensin-impact/images/e/e6/Furina_Icon.png/revision/latest?cb=20231108030656',
  'icon:valeriy': 'https://static.wikia.nocookie.net/gensin-impact/images/3/32/Valeriy_Icon.png/revision/latest?cb=20260812125818',
  'icon:charlotte': 'https://static.wikia.nocookie.net/gensin-impact/images/d/d2/Charlotte_Icon.png/revision/latest?cb=20231108030544',
  'icon:rosaria': 'https://static.wikia.nocookie.net/gensin-impact/images/3/35/Rosaria_Icon.png/revision/latest?cb=20220601032845',
  'icon:zibai': 'https://static.wikia.nocookie.net/gensin-impact/images/2/22/Zibai_Icon.png/revision/latest?cb=20260203100351',
  'icon:linnea': 'https://static.wikia.nocookie.net/gensin-impact/images/a/a9/Linnea_Icon.png/revision/latest?cb=20260408075838',
  'icon:fischl': 'https://static.wikia.nocookie.net/gensin-impact/images/9/9a/Fischl_Icon.png/revision/latest?cb=20231215092945',
  'icon:kuki': 'https://static.wikia.nocookie.net/gensin-impact/images/b/b3/Kuki_Shinobu_Icon.png/revision/latest?cb=20220605061801',
  'icon:kuki shinobu': 'https://static.wikia.nocookie.net/gensin-impact/images/b/b3/Kuki_Shinobu_Icon.png/revision/latest?cb=20220605061801',
  'icon:sucrose': 'https://static.wikia.nocookie.net/gensin-impact/images/0/0e/Sucrose_Icon.png/revision/latest?cb=20210213163209',

  // Weapon Icons
  'weapon:starsealed edict': 'https://static.wikia.nocookie.net/gensin-impact/images/3/35/Weapon_Starsealed_Edict.png/revision/latest?cb=20261023160324',
  'weapon:splendor of tranquil waters': 'https://static.wikia.nocookie.net/gensin-impact/images/4/4f/Weapon_Splendor_of_Tranquil_Waters.png/revision/latest?cb=20231221072120',
  'weapon:azurelight': 'https://static.wikia.nocookie.net/gensin-impact/images/b/bd/Weapon_Azurelight.png/revision/latest?cb=20250618034648',
  'weapon:symphonist of scents': 'https://static.wikia.nocookie.net/gensin-impact/images/5/5d/Weapon_Symphonist_of_Scents.png/revision/latest?cb=20250507052735',
  'weapon:lightbearing moonshard': 'https://static.wikia.nocookie.net/gensin-impact/images/f/f6/Weapon_Lightbearing_Moonshard.png/revision/latest?cb=20260203180102',
  'weapon:golden frostbound oath': 'https://static.wikia.nocookie.net/gensin-impact/images/c/c8/Weapon_Golden_Frostbound_Oath.png/revision/latest?cb=20260408171816',
};

export function getCharacterSplashUrl(name: string): string {
  const lower = name.toLowerCase();
  if (lower === 'mitya') return 'banners/mitya_splash.png';
  if (lower === 'furina') return 'banners/furina_splash.png';
  if (lower === 'skirk') return 'banners/skirk_splash.png';
  if (lower === 'escoffier') return 'banners/escoffier_splash.png';
  if (lower === 'zibai') return 'banners/zibai_splash.png';
  if (lower === 'linnea') return 'banners/linnea_splash.png';
  return VERIFIED_WIKI_URLS[`splash:${lower}`] || '';
}

export function getCharacterIconUrl(name: string): string {
  const lower = name.toLowerCase();
  if (lower === 'mitya') return 'banners/mitya_icon.png';
  if (lower === 'furina') return 'banners/furina_icon.png';
  if (lower === 'skirk') return 'banners/skirk_icon.png';
  if (lower === 'escoffier') return 'banners/escoffier_icon.png';
  if (lower === 'zibai') return 'banners/zibai_icon.png';
  if (lower === 'linnea') return 'banners/linnea_icon.png';
  if (lower === 'valeriy') return 'banners/valeriy_icon.png';
  if (lower === 'charlotte') return 'banners/charlotte_icon.png';
  if (lower === 'rosaria') return 'banners/rosaria_icon.png';
  if (lower === 'dahlia') return 'banners/dahlia_icon.png';
  if (lower === 'mika') return 'banners/mika_icon.png';
  if (lower === 'candace') return 'banners/candace_icon.png';
  if (lower === 'fischl') return 'banners/fischl_icon.png';
  if (lower === 'kuki' || lower === 'kuki shinobu') return 'banners/kuki_icon.png';
  if (lower === 'sucrose') return 'banners/sucrose_icon.png';
  return VERIFIED_WIKI_URLS[`icon:${lower}`] || '';
}

export function getWeaponIconUrl(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('starsealed')) return 'banners/starsealed_edict_icon.png';
  if (lower.includes('splendor')) return 'banners/splendor_icon.png';
  if (lower === 'azurelight') return 'banners/azurelight_icon.png';
  if (lower.includes('symphonist')) return 'banners/symphonist_of_scents_icon.png';
  if (lower.includes('lightbearing')) return 'banners/lightbearing_moonshard_icon.png';
  if (lower.includes('golden frostbound')) return 'banners/golden_frostbound_oath_icon.png';
  if (lower.includes('favonius')) return 'banners/favonius_sword.png';
  if (lower.includes('dragon')) return 'banners/dragons_bane.png';
  if (lower.includes('perception')) return 'banners/eye_of_perception.png';
  if (lower.includes('rust')) return 'banners/rust.png';
  if (lower.includes('bell')) return 'banners/the_bell.png';
  return VERIFIED_WIKI_URLS[`weapon:${lower}`] || '';
}

/**
 * Historical, current, and upcoming official banner calendar.
 * Automatically resolves active banners dynamically based on real-world date.
 */
export const BANNER_SCHEDULE_TIMELINE: ActiveBannerSchedule[] = [
  // Version 7.1 Phase 2 (Oct 13, 2026 - Nov 03, 2026)
  {
    version: '7.1',
    phase: 'Phase 2',
    title: 'Version 7.1 Phase 2 Event Wishes',
    startDate: '2026-10-13T18:00:00Z',
    endDate: '2026-11-03T14:59:59Z',
    characterBanners: [
      {
        name: 'Skirk',
        title: "Void Star's Advent",
        element: 'cryo',
        weaponType: 'Sword',
        rarity: 5,
        splashUrl: 'banners/skirk_splash.png',
        cardUrl: 'banners/skirk_splash.png',
        iconUrl: 'banners/skirk_icon.png',
        featured4Stars: [
          { name: 'Mika', element: 'cryo', iconUrl: 'banners/mika_icon.png' },
          { name: 'Candace', element: 'hydro', iconUrl: 'banners/candace_icon.png' },
          { name: 'Dahlia', element: 'hydro', iconUrl: 'banners/dahlia_icon.png' },
        ],
      },
      {
        name: 'Escoffier',
        title: 'La Chanson Cerise',
        element: 'cryo',
        weaponType: 'Polearm',
        rarity: 5,
        splashUrl: 'banners/escoffier_splash.png',
        cardUrl: 'banners/escoffier_splash.png',
        iconUrl: 'banners/escoffier_icon.png',
        featured4Stars: [
          { name: 'Mika', element: 'cryo', iconUrl: 'banners/mika_icon.png' },
          { name: 'Candace', element: 'hydro', iconUrl: 'banners/candace_icon.png' },
          { name: 'Dahlia', element: 'hydro', iconUrl: 'banners/dahlia_icon.png' },
        ],
      },
    ],
    weaponBanner: {
      name: 'Epitome Invocation',
      title: 'Weapon Event Wish',
      featured5Stars: [
        {
          name: 'Azurelight',
          weaponType: 'Sword',
          signatureFor: 'Skirk',
          iconUrl: 'banners/azurelight_icon.png',
        },
        {
          name: 'Symphonist of Scents',
          weaponType: 'Polearm',
          signatureFor: 'Escoffier',
          iconUrl: 'banners/symphonist_of_scents_icon.png',
        },
      ],
      featured4Stars: [
        { name: 'Favonius Sword', iconUrl: 'banners/favonius_sword.png' },
        { name: "Dragon's Bane", iconUrl: 'banners/dragons_bane.png' },
        { name: 'Eye of Perception', iconUrl: 'banners/eye_of_perception.png' },
        { name: 'Rust', iconUrl: 'banners/rust.png' },
        { name: 'The Bell', iconUrl: 'banners/the_bell.png' },
      ],
    },
    chronicledBanner: {
      title: 'Chronicled Wish: Ballad in Goblets',
      region: 'Mondstadt & Liyue Special',
      featuredPool: ['Albedo', 'Klee', 'Eula', 'Venti', 'Jean', 'Diluc', 'Mona', 'Keqing'],
    },
  },

  // Version 7.2 Phase 1 (Nov 04, 2026 - Nov 24, 2026) - CURRENT ACTIVE BANNERS
  {
    version: '7.2',
    phase: 'Phase 1',
    title: 'Version 7.2 Phase 1: Hour of Ruin',
    startDate: '2026-11-04T00:00:00Z',
    endDate: '2026-11-24T17:59:59Z',
    characterBanners: [
      {
        name: 'Mitya',
        title: 'Embers of the Lost Abyss',
        element: 'electro',
        weaponType: 'Catalyst',
        rarity: 5,
        splashUrl: 'banners/mitya_splash.png',
        cardUrl: 'banners/mitya_splash.png',
        iconUrl: 'banners/mitya_icon.png',
        featured4Stars: [
          { name: 'Valeriy', element: 'electro', iconUrl: 'banners/valeriy_icon.png' },
          { name: 'Charlotte', element: 'cryo', iconUrl: 'banners/charlotte_icon.png' },
          { name: 'Rosaria', element: 'cryo', iconUrl: 'banners/rosaria_icon.png' },
        ],
      },
      {
        name: 'Furina',
        title: 'Chanson of Many Waters',
        element: 'hydro',
        weaponType: 'Sword',
        rarity: 5,
        splashUrl: 'banners/furina_splash.png',
        cardUrl: 'banners/furina_splash.png',
        iconUrl: 'banners/furina_icon.png',
        featured4Stars: [
          { name: 'Valeriy', element: 'electro', iconUrl: 'banners/valeriy_icon.png' },
          { name: 'Charlotte', element: 'cryo', iconUrl: 'banners/charlotte_icon.png' },
          { name: 'Rosaria', element: 'cryo', iconUrl: 'banners/rosaria_icon.png' },
        ],
      },
    ],
    weaponBanner: {
      name: 'Epitome Invocation',
      title: 'Weapon Event Wish',
      featured5Stars: [
        {
          name: 'Starsealed Edict',
          weaponType: 'Catalyst',
          signatureFor: 'Mitya',
          iconUrl: 'banners/starsealed_edict_icon.png',
        },
        {
          name: 'Splendor of Tranquil Waters',
          weaponType: 'Sword',
          signatureFor: 'Furina',
          iconUrl: 'banners/splendor_icon.png',
        },
      ],
      featured4Stars: [
        { name: 'Favonius Sword', iconUrl: 'banners/favonius_sword.png' },
        { name: "Dragon's Bane", iconUrl: 'banners/dragons_bane.png' },
        { name: 'Eye of Perception', iconUrl: 'banners/eye_of_perception.png' },
        { name: 'Rust', iconUrl: 'banners/rust.png' },
        { name: 'The Bell', iconUrl: 'banners/the_bell.png' },
      ],
    },
    chronicledBanner: {
      title: 'Chronicled Wish: Natlan Ode of Flame',
      region: 'Natlan Special Roster',
      featuredPool: ['Mavuika', 'Xilonen', 'Chasca', 'Kinich', 'Citlali', 'Dehya', 'Mona', 'Jean'],
    },
  },

  // Version 7.2 Phase 2 (Nov 24, 2026 - Dec 15, 2026)
  {
    version: '7.2',
    phase: 'Phase 2',
    title: 'Version 7.2 Phase 2 Event Wishes',
    startDate: '2026-11-24T18:00:00Z',
    endDate: '2026-12-15T14:59:59Z',
    characterBanners: [
      {
        name: 'Zibai',
        title: "White Horse's Fleeting Spring",
        element: 'geo',
        weaponType: 'Sword',
        rarity: 5,
        splashUrl: 'banners/zibai_splash.png',
        cardUrl: 'banners/zibai_splash.png',
        iconUrl: 'banners/zibai_icon.png',
        featured4Stars: [
          { name: 'Fischl', element: 'electro', iconUrl: 'banners/fischl_icon.png' },
          { name: 'Kuki', element: 'electro', iconUrl: 'banners/kuki_icon.png' },
          { name: 'Sucrose', element: 'anemo', iconUrl: 'banners/sucrose_icon.png' },
        ],
      },
      {
        name: 'Linnea',
        title: 'Augur of Wonders',
        element: 'geo',
        weaponType: 'Bow',
        rarity: 5,
        splashUrl: 'banners/linnea_splash.png',
        cardUrl: 'banners/linnea_splash.png',
        iconUrl: 'banners/linnea_icon.png',
        featured4Stars: [
          { name: 'Fischl', element: 'electro', iconUrl: 'banners/fischl_icon.png' },
          { name: 'Kuki', element: 'electro', iconUrl: 'banners/kuki_icon.png' },
          { name: 'Sucrose', element: 'anemo', iconUrl: 'banners/sucrose_icon.png' },
        ],
      },
    ],
    weaponBanner: {
      name: 'Epitome Invocation',
      title: 'Weapon Event Wish',
      featured5Stars: [
        {
          name: 'Lightbearing Moonshard',
          weaponType: 'Sword',
          signatureFor: 'Zibai',
          iconUrl: 'banners/lightbearing_moonshard_icon.png',
        },
        {
          name: 'Golden Frostbound Oath',
          weaponType: 'Bow',
          signatureFor: 'Linnea',
          iconUrl: 'banners/golden_frostbound_oath_icon.png',
        },
      ],
      featured4Stars: [
        { name: 'Favonius Sword', iconUrl: 'banners/favonius_sword.png' },
        { name: "Dragon's Bane", iconUrl: 'banners/dragons_bane.png' },
        { name: 'Eye of Perception', iconUrl: 'banners/eye_of_perception.png' },
        { name: 'Rust', iconUrl: 'banners/rust.png' },
        { name: 'The Bell', iconUrl: 'banners/the_bell.png' },
      ],
    },
    chronicledBanner: {
      title: 'Chronicled Wish: Natlan Ode of Flame',
      region: 'Natlan Special Roster',
      featuredPool: ['Mavuika', 'Xilonen', 'Chasca', 'Kinich', 'Citlali', 'Dehya', 'Mona', 'Jean'],
    },
  },
];

/**
 * Dynamically resolves the currently active banner schedule based on date.
 * If no date is passed, uses the current local/system time.
 */
export function getActiveBannersForDate(date: Date = new Date()): ActiveBannerSchedule {
  const time = date.getTime();

  // Find exact active banner where startDate <= time <= endDate
  const active = BANNER_SCHEDULE_TIMELINE.find((b) => {
    const s = new Date(b.startDate).getTime();
    const e = new Date(b.endDate).getTime();
    return time >= s && time <= e;
  });

  if (active) return active;

  // If time is past the last banner, return the most recent one
  const sorted = [...BANNER_SCHEDULE_TIMELINE].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  // Between phases (e.g. during update maintenance): show the next banner to start
  const upcoming = sorted.find((b) => new Date(b.startDate).getTime() > time);
  if (upcoming) return upcoming;

  // Past the last scheduled banner: keep showing the most recent one
  return sorted[sorted.length - 1];
}

