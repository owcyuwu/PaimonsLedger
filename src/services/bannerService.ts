import {
  ActiveBannerSchedule,
  getActiveBannersForDate,
  getCharacterSplashUrl,
  getCharacterIconUrl,
  getWeaponIconUrl,
  VERIFIED_WIKI_URLS,
} from '../data/bannerData.ts';

const CACHE_KEY = 'paimon_active_banners_auto_sync_v3';
// Responsive 30-minute sync cooldown to avoid spamming the server, while updating rapidly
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

interface CachedBannerPayload {
  schedule: ActiveBannerSchedule;
  lastSyncedAt: number;
  expiresAt: number;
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

    for (const pageId of Object.keys(pages)) {
      const page = pages[pageId];
      const imgUrl = page?.imageinfo?.[0]?.url;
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
 * Load cached banner schedule from localStorage.
 * Automatically invalidates if the cached banner has ended or if corrupted.
 */
export function getCachedBannerSchedule(): CachedBannerPayload | null {
  purgeLegacyCaches();
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const parsed: CachedBannerPayload = JSON.parse(raw);
    if (!parsed || !parsed.schedule || !parsed.schedule.endDate) return null;

    const now = Date.now();
    const bannerEndTime = new Date(parsed.schedule.endDate).getTime();

    // Automatically invalidate cache the moment a banner ends in real time
    if (!isNaN(bannerEndTime) && now >= bannerEndTime) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    parsed.schedule = normalizeBannerScheduleAssets(parsed.schedule);
    return parsed;
  } catch (err) {
    console.warn('Failed to parse cached banner schedule:', err);
    return null;
  }
}

/**
 * Save banner schedule to localStorage with a smart dynamic TTL.
 * The cache expires either in 30 minutes or the exact moment the banner ends, whichever is sooner.
 */
export function saveCachedBannerSchedule(schedule: ActiveBannerSchedule): CachedBannerPayload {
  const now = Date.now();
  const normalized = normalizeBannerScheduleAssets(schedule);
  const bannerEndTime = new Date(normalized.endDate).getTime();
  const naturalExpiry = now + CACHE_COOLDOWN_MS;

  // Never allow cache to outlive the actual banner end date
  const expiresAt =
    !isNaN(bannerEndTime) && bannerEndTime > now
      ? Math.min(naturalExpiry, bannerEndTime)
      : naturalExpiry;

  const payload: CachedBannerPayload = {
    schedule: normalized,
    lastSyncedAt: now,
    expiresAt,
  };

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Failed to save banner schedule to localStorage:', err);
  }
  return payload;
}

/**
 * Retrieve current active banners automatically.
 * 1. Checks if a valid non-expired banner cache exists.
 * 2. If expired or forceRefresh is requested, attempts real-time sync with server/API.
 * 3. If offline or network unreachable, uses the date-aware timeline generator (never stuck on past versions).
 */
export async function getActiveBannerSchedule(
  forceRefresh = false
): Promise<BannerSyncState> {
  const cached = getCachedBannerSchedule();
  const now = Date.now();
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  // If cached and still valid and not expired, use it
  if (cached && !forceRefresh && now < cached.expiresAt) {
    const isEnded = now >= new Date(cached.schedule.endDate).getTime();
    if (!isEnded) {
      return {
        schedule: cached.schedule,
        lastSyncedAt: cached.lastSyncedAt,
        expiresAt: cached.expiresAt,
        isCached: true,
        isStale: false,
        isOnline,
        statusMessage: `Live • Version ${cached.schedule.version} ${cached.schedule.phase}`,
      };
    }
  }

  // Need to sync or force refresh
  if (isOnline) {
    try {
      const response = await fetch(`/api/banners/active?t=${now}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-cache',
      });

      if (response.ok) {
        const fetched: ActiveBannerSchedule = await response.json();
        const bannerEndTime = new Date(fetched.endDate).getTime();
        if (isNaN(bannerEndTime) || now < bannerEndTime) {
          const saved = saveCachedBannerSchedule(fetched);
          return {
            schedule: saved.schedule,
            lastSyncedAt: saved.lastSyncedAt,
            expiresAt: saved.expiresAt,
            isCached: false,
            isStale: false,
            isOnline: true,
            statusMessage: `Live • Synced (${saved.schedule.version} ${saved.schedule.phase})`,
          };
        }
      }
    } catch (networkErr) {
      console.warn('Online banner sync failed, calculating active calendar schedule:', networkErr);
    }
  }

  // If network failed or offline, resolve dynamically using the real-world date!
  const currentCalendarSchedule = getActiveBannersForDate(new Date());
  const saved = saveCachedBannerSchedule(currentCalendarSchedule);

  return {
    schedule: saved.schedule,
    lastSyncedAt: saved.lastSyncedAt,
    expiresAt: saved.expiresAt,
    isCached: false,
    isStale: false,
    isOnline,
    statusMessage: `Auto-Detected • Version ${currentCalendarSchedule.version} ${currentCalendarSchedule.phase}`,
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
