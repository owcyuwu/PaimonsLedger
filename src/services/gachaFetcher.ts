import { WishItem } from '../data/genshinData.ts';

declare global {
  interface Window {
    electronAPI?: {
      isElectron?: boolean;
      importGachaUrl?: (url: string) => Promise<{
        success: boolean;
        totalWishes: number;
        wishes: WishItem[];
        error?: string;
      }>;
      autoDetectWishUrl?: () => Promise<{
        success: boolean;
        url?: string;
        error?: string;
      }>;
    };
  }
}

export interface GachaImportResult {
  success: boolean;
  totalWishes: number;
  wishes: WishItem[];
  bannerCounts?: Record<string, number>;
  error?: string;
}

export type ProgressCallback = (statusText: string) => void;

/**
 * Universal Gacha Fetcher:
 * 1. Checks if running inside Electron (via native IPC or direct fetch without CORS)
 * 2. Tries local backend /api/gacha/import-url
 * 3. Falls back to direct client-side fetch or public CORS proxy if on static web
 */
export async function fetchGachaWishesUniversal(
  rawUrl: string,
  onProgress?: ProgressCallback
): Promise<GachaImportResult> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Please enter a valid Wish History link');
  }

  // 1. If running in Electron with IPC support:
  if (window.electronAPI && typeof window.electronAPI.importGachaUrl === 'function') {
    onProgress?.('Contacting Hoyoverse API via Native Desktop Engine...');
    const result = await window.electronAPI.importGachaUrl(trimmed);
    if (!result.success || result.error) {
      throw new Error(result.error || 'Failed to fetch wishes from Hoyoverse');
    }
    return result;
  }

  // 2. Try the backend Express route (when running via server.ts or Vite dev)
  try {
    onProgress?.('Querying wish history from server...');
    const res = await fetch('/api/gacha/import-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: trimmed }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.wishes && Array.isArray(data.wishes)) {
        return {
          success: true,
          totalWishes: data.totalWishes || data.wishes.length,
          wishes: data.wishes,
          bannerCounts: data.bannerCounts,
        };
      }
    }
  } catch (backendErr) {
    console.warn('Backend proxy unavailable, switching to direct/fallback fetcher:', backendErr);
  }

  // 3. Client-Side Direct Fetcher (works in Electron without server or with CORS proxy fallback)
  return await fetchGachaClientSide(trimmed, onProgress);
}

/**
 * Direct client-side paginator for Hoyoverse API
 */
async function fetchGachaClientSide(
  url: string,
  onProgress?: ProgressCallback
): Promise<GachaImportResult> {
  const parsedUrl = new URL(url);
  const authkey = parsedUrl.searchParams.get('authkey');
  const authkeyVer = parsedUrl.searchParams.get('authkey_ver') || '1';
  const signType = parsedUrl.searchParams.get('sign_type') || '2';
  const lang = parsedUrl.searchParams.get('lang') || 'en';

  if (!authkey) {
    throw new Error(
      'Could not find authkey parameter in the URL. Please make sure you copied the full wish link from PowerShell.'
    );
  }

  let apiHost = 'public-operation-hk4e.hoyoverse.com';
  if (parsedUrl.host.includes('mihoyo.com')) {
    apiHost = parsedUrl.host;
  } else if (parsedUrl.host.includes('hoyoverse.com')) {
    apiHost = parsedUrl.host;
  }

  const gachaTypes = [
    { id: '301', name: 'character', title: 'Character Event' },
    { id: '302', name: 'weapon', title: 'Weapon Event' },
    { id: '200', name: 'standard', title: 'Standard Wish' },
    { id: '500', name: 'chronicled', title: 'Chronicled Wish' },
  ];

  const allWishes: WishItem[] = [];
  const bannerCounts: Record<string, number> = {
    character: 0,
    weapon: 0,
    standard: 0,
    chronicled: 0,
  };

  let useProxy = false;

  for (const banner of gachaTypes) {
    onProgress?.(`Importing ${banner.title} wishes...`);
    let page = 1;
    let lastId = '0';
    let hasMore = true;
    let safetyCounter = 0;

    while (hasMore && safetyCounter < 60) {
      safetyCounter++;
      const targetUrl = new URL(`https://${apiHost}/gacha_info/api/getGachaLog`);
      targetUrl.searchParams.set('authkey_ver', authkeyVer);
      targetUrl.searchParams.set('sign_type', signType);
      targetUrl.searchParams.set('authkey', authkey);
      targetUrl.searchParams.set('lang', lang);
      targetUrl.searchParams.set('gacha_type', banner.id);
      targetUrl.searchParams.set('page', String(page));
      targetUrl.searchParams.set('size', '20');
      targetUrl.searchParams.set('end_id', lastId);

      let fetchUrl = targetUrl.toString();
      if (useProxy) {
        fetchUrl = `https://corsproxy.io/?url=${encodeURIComponent(targetUrl.toString())}`;
      }

      let res: Response;
      try {
        res = await fetch(fetchUrl);
      } catch (networkErr) {
        // If first attempt failed with CORS / network error, switch to CORS proxy
        if (!useProxy) {
          useProxy = true;
          onProgress?.(`Connecting via secure proxy for ${banner.title}...`);
          const proxyUrl = `https://corsproxy.io/?url=${encodeURIComponent(targetUrl.toString())}`;
          res = await fetch(proxyUrl);
        } else {
          throw new Error('Network error connecting to Hoyoverse servers. Please check your internet connection.');
        }
      }

      if (!res.ok) {
        break;
      }

      const data: any = await res.json();

      if (data.retcode !== 0) {
        if (safetyCounter === 1 && banner.id === '301') {
          throw new Error(
            data.message ||
              'Authkey expired or invalid. Please open Wish History in Genshin Impact, then run the PowerShell command again!'
          );
        }
        break;
      }

      const list = data.data?.list || [];
      if (list.length === 0) {
        hasMore = false;
        break;
      }

      for (const item of list) {
        allWishes.push({
          id: item.id || `wish-${item.time}-${Math.random().toString(36).substring(2, 8)}`,
          bannerType: banner.name as any,
          name: item.name,
          itemType:
            item.item_type === 'Character' || item.item_type === '角色' ? 'character' : 'weapon',
          rarity: parseInt(item.rank_type, 10) as 3 | 4 | 5,
          pity: 1,
          time: item.time,
        });
        bannerCounts[banner.name] = (bannerCounts[banner.name] || 0) + 1;
      }

      lastId = list[list.length - 1].id;
      page++;
      onProgress?.(`Loaded ${allWishes.length} wishes so far...`);

      // Gentle pause to respect Hoyoverse rate limits
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  return {
    success: true,
    totalWishes: allWishes.length,
    wishes: allWishes,
    bannerCounts,
  };
}
