import { UPDATE_REPO } from './updateService.ts';
import {
  ActiveBannerSchedule,
  applyRemoteBannerTimeline,
  getActiveBannersForDate,
  parseBannerFile,
  REMOTE_BANNERS_CACHE_KEY,
  getCharacterSplashUrl,
  getCharacterIconUrl,
  getWeaponIconUrl,
  VERIFIED_WIKI_URLS,
} from '../data/bannerData.ts';

// Download the latest banners.json at most every 30 minutes
export const CACHE_COOLDOWN_MS = 30 * 60 * 1000;

export interface BannerSyncState {
  schedule: ActiveBannerSchedule;
  lastSyncedAt: number;
  expiresAt: number;
  isCached: boolean;
  isStale: boolean;
  isOnline: boolean;
  statusMessage: string;
}

/**
 * Remove any legacy caches that contained outdated versions or broken external URLs
 */
export function purgeLegacyCaches(): void {
  try {
    localStorage.removeItem('paimon_active_banners_cache_v71_cutouts');
    localStorage.removeItem('paimon_active_banners_cache_v71');
    localStorage.removeItem('paimon_active_banners_cache_v71_assets');
    localStorage.removeItem('paimon_active_banners_auto_sync_v2');
    localStorage.removeItem('paimon_active_banners_auto_sync_v3');
  } catch (e) {}
}

/**
 * Ensure all character and weapon image URLs in a schedule point to verified local assets
 * or verified Genshin Wiki URLs, repairing any dead genshin.jmp.blue links automatically.
 */
export function normalizeBannerScheduleAssets(schedule: ActiveBannerSchedule): ActiveBannerSchedule {
  return {
    ...schedule,
    characterBanners: schedule.characterBanners.map((char) => {
      const localSplash = getCharacterSplashUrl(char.name);
      const localIcon = getCharacterIconUrl(char.name);
      const isBrokenSplash =
        !char.splashUrl ||
        char.splashUrl.includes('genshin.jmp.blue') ||
        char.splashUrl.includes('0/07/Furina_Portrait');
      const isBrokenIcon = !char.iconUrl || char.iconUrl.includes('genshin.jmp.blue');

      return {
        ...char,
        splashUrl: isBrokenSplash && localSplash ? localSplash : char.splashUrl || localSplash,
        cardUrl: localSplash || char.cardUrl,
        iconUrl: isBrokenIcon && localIcon ? localIcon : char.iconUrl || localIcon,
        featured4Stars: char.featured4Stars.map((four) => {
          const fourIcon = getCharacterIconUrl(four.name);
          const isBrokenFour = !four.iconUrl || four.iconUrl.includes('genshin.jmp.blue');
          return {
            ...four,
            iconUrl: isBrokenFour && fourIcon ? fourIcon : four.iconUrl || fourIcon,
          };
        }),
      };
    }),
    weaponBanner: {
      ...schedule.weaponBanner,
      featured5Stars: schedule.weaponBanner.featured5Stars.map((w) => {
        const wIcon = getWeaponIconUrl(w.name);
        const isBrokenW = !w.iconUrl || w.iconUrl.includes('genshin.jmp.blue');
        return {
          ...w,
          iconUrl: isBrokenW && wIcon ? wIcon : w.iconUrl || wIcon,
        };
      }),
      featured4Stars: schedule.weaponBanner.featured4Stars.map((w4) => {
        const w4Icon = getWeaponIconUrl(w4.name);
        const isBrokenW4 = !w4.iconUrl || w4.iconUrl.includes('genshin.jmp.blue');
        return {
          ...w4,
          iconUrl: isBrokenW4 && w4Icon ? w4Icon : w4.iconUrl || w4Icon,
        };
      }),
    },
  };
}

const wikiDynamicCache = new Map<string, string>();

/**
 * Dynamically resolves any character or weapon image directly via the Genshin Impact Wiki
 * MediaWiki API (with CORS origin=*), avoiding guessed MD5 hashes or dead 3rd-party CDNs.
 */
export async function resolveWikiImageDynamic(
  name: string,
  kind: 'splash' | 'icon' | 'weapon'
): Promise<string | null> {
  const key = `${kind}:${name.toLowerCase()}`;
  if (VERIFIED_WIKI_URLS[key]) {
    return VERIFIED_WIKI_URLS[key];
  }
  if (wikiDynamicCache.has(key)) {
    return wikiDynamicCache.get(key)!;
  }

  const cleanName = name.trim().replace(/\s+/g, '_');
  const candidates =
    kind === 'splash'
      ? [`File:${cleanName}_Portrait.png`, `File:Character_${cleanName}_Full_Wish.png`, `File:${cleanName}_Card.png`]
      : kind === 'icon'
      ? [`File:${cleanName}_Icon.png`]
      : [`File:Weapon_${cleanName}.png`, `File:Weapon_${cleanName}_Wish.png`];

  try {
    const titlesParam = candidates.map((c) => encodeURIComponent(c)).join('|');
    const url = `https://genshin-impact.fandom.com/api.php?action=query&titles=${titlesParam}&prop=imageinfo&iiprop=url&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const pages = data?.query?.pages;
    if (!pages) return null;

    // Pick by our candidate order (cutout portrait first), not the order the wiki returns pages in
    const norm = (t: string) => t.replace(/_/g, ' ').toLowerCase();
    const found = new Map<string, string>();
    for (const page of Object.values<any>(pages)) {
      const imgUrl = page?.imageinfo?.[0]?.url;
      if (page?.title && imgUrl) found.set(norm(page.title), imgUrl);
    }
    for (const candidate of candidates) {
      const imgUrl = found.get(norm(candidate));
      if (imgUrl) {
        wikiDynamicCache.set(key, imgUrl);
        return imgUrl;
      }
    }
  } catch (err) {
    // Ignore network errors when offline
  }
  return null;
}

/**
 * Where the latest banners.json is downloaded from: the same file in this build's GitHub repo,
 * on the default branch. Empty (no remote updates) when the build has no repo configured.
 */
export const REMOTE_BANNERS_URL: string | null = UPDATE_REPO
  ? `https://raw.githubusercontent.com/${UPDATE_REPO}/main/src/data/banners.json`
  : null;

const REMOTE_FETCH_TIMEOUT_MS = 10_000;

/**
 * URL of a banner art file in the repo's public/banners folder, for art added after this build
 * was released. Null when the build has no repo configured.
 */
export function repoBannerArtUrl(fileName: string): string | null {
  return UPDATE_REPO ? `https://raw.githubusercontent.com/${UPDATE_REPO}/main/public/banners/${fileName}` : null;
}

interface CachedRemoteTimeline {
  fetchedAt: number;
  banners: unknown;
}

function readRemoteCacheMeta(): CachedRemoteTimeline | null {
  try {
    const raw = localStorage.getItem(REMOTE_BANNERS_CACHE_KEY);
    return raw ? (JSON.parse(raw) as CachedRemoteTimeline) : null;
  } catch {
    return null;
  }
}

/**
 * Downloads the latest banners.json, at most once per cooldown unless forced.
 * Returns true when a valid file was downloaded and applied.
 */
async function refreshRemoteTimeline(force: boolean): Promise<boolean> {
  if (!REMOTE_BANNERS_URL) return false;
  const cached = readRemoteCacheMeta();
  if (!force && cached && Date.now() - cached.fetchedAt < CACHE_COOLDOWN_MS) return false;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), REMOTE_FETCH_TIMEOUT_MS) : null;
  try {
    const res = await fetch(REMOTE_BANNERS_URL, { cache: 'no-cache', signal: controller?.signal });
    if (!res.ok) return false;
    const data = await res.json();
    const banners = parseBannerFile(data);
    if (banners.length === 0) return false;
    applyRemoteBannerTimeline(banners);
    try {
      const payload: CachedRemoteTimeline = { fetchedAt: Date.now(), banners };
      localStorage.setItem(REMOTE_BANNERS_CACHE_KEY, JSON.stringify(payload));
    } catch {
      // Storage full or unavailable: the update still applies for this session
    }
    return true;
  } catch (err) {
    console.warn('Could not download the latest banner schedule:', err);
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Returns the banner phase to show now.
 * Downloads the latest banners.json from GitHub when online (every 30 minutes at most, or
 * immediately when forced), and otherwise uses the last downloaded copy or the bundled one.
 */
export async function getActiveBannerSchedule(forceRefresh = false): Promise<BannerSyncState> {
  purgeLegacyCaches();
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const updated = isOnline ? await refreshRemoteTimeline(forceRefresh) : false;

  const now = Date.now();
  const schedule = normalizeBannerScheduleAssets(getActiveBannersForDate(new Date(now)));
  const start = new Date(schedule.startDate).getTime();
  const end = new Date(schedule.endDate).getTime();

  // Re-check no later than the next phase boundary, or after the cooldown
  const boundary = now < start ? start : end > now ? end : Infinity;
  const expiresAt = Math.min(now + CACHE_COOLDOWN_MS, boundary);
  const lastSyncedAt = readRemoteCacheMeta()?.fetchedAt ?? 0;

  return {
    schedule,
    lastSyncedAt,
    expiresAt,
    isCached: !updated,
    isStale: now > end,
    isOnline,
    statusMessage: `${updated ? 'Live • Synced' : 'Auto-Detected'} • Version ${schedule.version} ${schedule.phase}`,
  };
}

/**
 * Calculate countdown and duration percentage for active banner.
 */
export function getBannerTimeRemaining(endDateIso: string, startDateIso?: string) {
  const end = new Date(endDateIso).getTime();
  const start = startDateIso ? new Date(startDateIso).getTime() : end - 21 * 24 * 60 * 60 * 1000;
  const now = Date.now();

  const totalDuration = Math.max(1, end - start);
  const remainingMs = end - now;

  if (remainingMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      text: 'Banner Ended',
      percentRemaining: 0,
      isEnded: true,
      isUpcoming: false,
    };
  }

  // Not started yet (between phases): count down to the start instead
  const isUpcoming = now < start;
  const countdownMs = isUpcoming ? start - now : remainingMs;

  const days = Math.floor(countdownMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((countdownMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((countdownMs % (1000 * 60 * 60)) / (1000 * 60));

  const percentRemaining = isUpcoming
    ? 100
    : Math.min(100, Math.max(0, Math.round((remainingMs / totalDuration) * 100)));

  const span = days > 0 ? `${days}d ${hours}h` : hours > 0 ? `${hours}h ${minutes}m` : `${Math.max(1, minutes)}m`;
  const text = isUpcoming ? `Starts in ${span}` : `${span} remaining`;

  return {
    days,
    hours,
    minutes,
    text,
    percentRemaining,
    isEnded: false,
    isUpcoming,
  };
}
