import { ElementType } from './genshinData.ts';
import bundledBannerFile from './banners.json';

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
  if (lower === 'starsealed edict') return 'banners/starsealed_edict_icon.png';
  if (lower === 'splendor of tranquil waters') return 'banners/splendor_icon.png';
  if (lower === 'azurelight') return 'banners/azurelight_icon.png';
  if (lower === 'symphonist of scents') return 'banners/symphonist_of_scents_icon.png';
  if (lower === 'lightbearing moonshard') return 'banners/lightbearing_moonshard_icon.png';
  if (lower === 'golden frostbound oath') return 'banners/golden_frostbound_oath_icon.png';
  if (lower === 'favonius sword') return 'banners/favonius_sword.png';
  if (lower === "dragon's bane" || lower === 'dragons bane') return 'banners/dragons_bane.png';
  if (lower === 'eye of perception') return 'banners/eye_of_perception.png';
  if (lower === 'rust') return 'banners/rust.png';
  if (lower === 'the bell') return 'banners/the_bell.png';
  return VERIFIED_WIKI_URLS[`weapon:${lower}`] || '';
}

/**
 * Banner calendar.
 *
 * The schedule lives in src/data/banners.json. A copy is bundled into the app as the offline
 * fallback, and bannerService downloads the latest copy of that same file from the GitHub repo,
 * so new phases can be published by editing banners.json without releasing a new app version.
 */
const ELEMENTS: ElementType[] = ['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo', 'none'];
const WEAPON_TYPES = ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] as const;
type WeaponType = (typeof WEAPON_TYPES)[number];

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const isDate = (v: unknown): v is string => typeof v === 'string' && !isNaN(new Date(v).getTime());
const element = (v: unknown): ElementType => {
  const e = typeof v === 'string' ? (v.toLowerCase() as ElementType) : 'none';
  return ELEMENTS.includes(e) ? e : 'none';
};
const weaponType = (v: unknown): WeaponType | undefined =>
  WEAPON_TYPES.find((w) => typeof v === 'string' && w.toLowerCase() === v.toLowerCase());
const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);

/** Validates one banner phase from banners.json; returns null if it is unusable. */
function parseBannerEntry(raw: any): ActiveBannerSchedule | null {
  if (!raw || typeof raw !== 'object') return null;
  const version = str(raw.version);
  const phase = str(raw.phase);
  if (!version || !phase || !isDate(raw.startDate) || !isDate(raw.endDate)) return null;
  if (new Date(raw.endDate).getTime() <= new Date(raw.startDate).getTime()) return null;

  const characterBanners: FeaturedCharacter[] = list(raw.characterBanners)
    .map((c: any): FeaturedCharacter | null => {
      const name = str(c?.name);
      const wt = weaponType(c?.weaponType);
      if (!name || !wt) return null;
      return {
        name,
        title: str(c.title) || 'Character Event Wish',
        element: element(c.element),
        weaponType: wt,
        rarity: 5,
        splashUrl: str(c.splashUrl),
        cardUrl: str(c.cardUrl),
        iconUrl: str(c.iconUrl),
        featured4Stars: list(c.featured4Stars)
          .filter((f: any) => str(f?.name))
          .map((f: any) => ({ name: str(f.name)!, element: element(f.element), iconUrl: str(f.iconUrl) })),
      };
    })
    .filter((c): c is FeaturedCharacter => c !== null);
  if (characterBanners.length === 0) return null;

  const wb = raw.weaponBanner || {};
  const weaponBanner: FeaturedWeaponBanner = {
    name: str(wb.name) || 'Epitome Invocation',
    title: str(wb.title) || 'Weapon Event Wish',
    featured5Stars: list(wb.featured5Stars)
      .map((w: any) => {
        const name = str(w?.name);
        const wt = weaponType(w?.weaponType);
        if (!name || !wt) return null;
        return { name, weaponType: wt, signatureFor: str(w.signatureFor) || '', iconUrl: str(w.iconUrl) };
      })
      .filter((w): w is NonNullable<typeof w> => w !== null),
    featured4Stars: list(wb.featured4Stars)
      .filter((w: any) => str(w?.name))
      .map((w: any) => ({ name: str(w.name)!, iconUrl: str(w.iconUrl) })),
  };

  const cb = raw.chronicledBanner;
  const chronicledBanner =
    cb && str(cb.title)
      ? {
          title: str(cb.title)!,
          region: str(cb.region) || '',
          featuredPool: list(cb.featuredPool).filter((n) => str(n)).map((n) => String(n).trim()),
        }
      : undefined;

  return {
    version,
    phase,
    title: str(raw.title) || `Version ${version} ${phase} Event Wishes`,
    startDate: raw.startDate,
    endDate: raw.endDate,
    characterBanners,
    weaponBanner,
    ...(chronicledBanner ? { chronicledBanner } : {}),
  };
}

/** Parses a banners.json document. Invalid entries are skipped; returns [] if nothing is usable. */
export function parseBannerFile(data: unknown): ActiveBannerSchedule[] {
  const entries = Array.isArray(data) ? data : list((data as any)?.banners);
  return entries.map(parseBannerEntry).filter((b): b is ActiveBannerSchedule => b !== null);
}

const phaseKey = (b: ActiveBannerSchedule) => `${b.version}|${b.phase}`.toLowerCase();
const byStart = (a: ActiveBannerSchedule, b: ActiveBannerSchedule) =>
  new Date(a.startDate).getTime() - new Date(b.startDate).getTime();

/** Combines timelines; later lists win when the same version + phase appears in both. */
function mergeTimelines(...lists: ActiveBannerSchedule[][]): ActiveBannerSchedule[] {
  const map = new Map<string, ActiveBannerSchedule>();
  for (const l of lists) for (const b of l) map.set(phaseKey(b), b);
  return [...map.values()].sort(byStart);
}

/** Banners bundled with this build of the app */
export const BUNDLED_BANNER_TIMELINE: ActiveBannerSchedule[] = parseBannerFile(bundledBannerFile);

/** localStorage key for the last banners.json downloaded from GitHub */
export const REMOTE_BANNERS_CACHE_KEY = 'paimon_remote_banner_timeline_v1';

function readCachedRemoteTimeline(): ActiveBannerSchedule[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(REMOTE_BANNERS_CACHE_KEY);
    return raw ? parseBannerFile(JSON.parse(raw)?.banners) : [];
  } catch {
    return [];
  }
}

let bannerTimeline: ActiveBannerSchedule[] = mergeTimelines(BUNDLED_BANNER_TIMELINE, readCachedRemoteTimeline());

/** The banner calendar currently in use (bundled banners plus any downloaded updates) */
export function getBannerTimeline(): ActiveBannerSchedule[] {
  return bannerTimeline;
}

/** Applies a freshly downloaded timeline on top of the bundled one. */
export function applyRemoteBannerTimeline(remote: ActiveBannerSchedule[]): void {
  bannerTimeline = mergeTimelines(BUNDLED_BANNER_TIMELINE, remote);
}

/**
 * Resolves the active banner phase for a date (default: now).
 * Between phases it returns the next phase to start; after the last known phase it returns
 * the most recent one (which then shows as ended until banners.json is updated).
 */
export function getActiveBannersForDate(date: Date = new Date()): ActiveBannerSchedule {
  const time = date.getTime();
  const sorted = bannerTimeline;

  const active = sorted.find(
    (b) => time >= new Date(b.startDate).getTime() && time <= new Date(b.endDate).getTime()
  );
  if (active) return active;

  const upcoming = sorted.find((b) => new Date(b.startDate).getTime() > time);
  if (upcoming) return upcoming;

  return sorted[sorted.length - 1];
}
