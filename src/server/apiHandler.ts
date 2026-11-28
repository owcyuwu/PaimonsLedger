import type { Request, Response } from 'express';
import { getActiveBannersForDate } from '../data/bannerData.ts';

export function sendJsonResponse(res: any, statusCode: number, data: any) {
  if (typeof res.setHeader === 'function') {
    res.setHeader('Content-Type', 'application/json');
  }
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(data);
  }
  if (typeof res.json === 'function') {
    res.statusCode = statusCode;
    return res.json(data);
  }
  res.statusCode = statusCode;
  return res.end(JSON.stringify(data));
}

export async function handleGachaUrlImport(req: Request, res: Response) {
  try {
    const { url } = req.body as { url: string };
    if (!url || typeof url !== 'string') {
      return sendJsonResponse(res, 400, { error: 'Valid Gacha URL is required' });
    }

    // Extract authkey and base parameters from the pasted URL
    // Standard Hoyoverse gacha log url structure:
    // https://public-operation-hk4e.hoyoverse.com/gacha_info/api/getGachaLog?authkey_ver=1&sign_type=2&authkey=...&gacha_type=301&page=1&size=20
    const parsedUrl = new URL(url);
    const authkey = parsedUrl.searchParams.get('authkey');
    const authkeyVer = parsedUrl.searchParams.get('authkey_ver') || '1';
    const signType = parsedUrl.searchParams.get('sign_type') || '2';
    const lang = parsedUrl.searchParams.get('lang') || 'en';

    if (!authkey) {
      return sendJsonResponse(res, 400, {
        error:
          'Could not find authkey parameter in the URL. Please make sure you copied the full wish history link.',
      });
    }

    // Determine target API host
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

    const allWishes: any[] = [];
    const bannerCounts: Record<string, number> = {
      character: 0,
      weapon: 0,
      standard: 0,
      chronicled: 0,
    };

    // Query pages for each banner type
    for (const banner of gachaTypes) {
      let page = 1;
      let lastId = '0';
      let hasMore = true;
      let safetyCounter = 0;

      while (hasMore && safetyCounter < 50) {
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

        try {
          const fetchRes = await fetch(targetUrl.toString());
          if (!fetchRes.ok) {
            break;
          }
          const data: any = await fetchRes.json();

          if (data.retcode !== 0) {
            // e.g. -101 authkey timeout or invalid
            if (safetyCounter === 1 && banner.id === '301') {
              return sendJsonResponse(res, 400, {
                error: data.message || 'Authkey expired or invalid. Please open Wish History in Genshin Impact to refresh it!',
                retcode: data.retcode,
              });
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
              id: item.id || `${item.time}-${Math.random().toString(36).substring(2, 9)}`,
              bannerType: banner.name,
              name: item.name,
              itemType: item.item_type === 'Character' || item.item_type === '角色' ? 'character' : 'weapon',
              rarity: parseInt(item.rank_type, 10),
              time: item.time,
            });
            bannerCounts[banner.name] = (bannerCounts[banner.name] || 0) + 1;
          }

          lastId = list[list.length - 1].id;
          page++;

          // Small delay to prevent rate limit
          await new Promise((resolve) => setTimeout(resolve, 200));
        } catch (fetchErr) {
          console.error(`Failed to fetch page ${page} for banner ${banner.id}:`, fetchErr);
          break;
        }
      }
    }

    return sendJsonResponse(res, 200, {
      success: true,
      totalWishes: allWishes.length,
      bannerCounts,
      wishes: allWishes,
    });
  } catch (err: any) {
    console.error('Error processing gacha URL import:', err);
    return sendJsonResponse(res, 500, {
      error: err?.message || 'Failed to process wish URL',
    });
  }
}

export function handleActiveBanners(_req: Request, res: Response) {
  // Returns dynamically resolved active banners based on current date
  if (typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', 'public, max-age=600'); // 10 minutes cache
  }
  
  const currentSchedule = getActiveBannersForDate(new Date());
  return sendJsonResponse(res, 200, currentSchedule);
}
