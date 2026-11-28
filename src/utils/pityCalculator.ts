import {
  WishItem,
  BannerType,
  BANNER_CONFIG,
  STANDARD_5_STAR_CHARACTERS,
  STANDARD_5_STAR_WEAPONS,
} from '../data/genshinData.ts';

export interface FiveStarRecord {
  id: string;
  name: string;
  bannerType: BannerType;
  itemType: 'character' | 'weapon';
  pity: number;
  time: string;
  isWon5050: boolean;
  isGuaranteed: boolean;
  isStandard: boolean;
}

export interface BannerPitySummary {
  bannerType: BannerType;
  title: string;
  currentPity: number;
  current4StarPity: number;
  hardPity: number;
  softPity: number;
  pullsToSoftPity: number;
  pullsToHardPity: number;
  isGuaranteed: boolean; // For character banner
  fatePoints?: number; // For weapon banner
  primosToHardPity: number;
  totalPulls: number;
  fiveStarsCount: number;
  fourStarsCount: number;
  threeStarsCount: number;
  fiveStarList: FiveStarRecord[];
  average5StarPity: number;
  win5050Rate: number; // percentage
}

export interface GlobalWishStats {
  totalWishes: number;
  totalPrimogemsEquivalent: number;
  total5Stars: number;
  total4Stars: number;
  overallAverage5StarPity: number;
  luckiest5Star: FiveStarRecord | null;
  highestPity5Star: FiveStarRecord | null;
  overall5050WinRate: number;
}

export interface BannerAveragePityItem {
  bannerType: BannerType;
  title: string;
  shortTitle: string;
  averagePity: number;
  totalFiveStars: number;
  hardPity: number;
  softPity: number;
  percentageOfHardPity: number;
  percentageOfSoftPity: number;
  luckRating: 'lucky' | 'average' | 'soft-pity' | 'no-data';
  luckLabel: string;
  barColor: string;
  textColor: string;
  pityList: number[];
}

export function calculateBannerPity(wishes: WishItem[], banner: BannerType): BannerPitySummary {
  const config = BANNER_CONFIG[banner];

  // Filter wishes for this banner and sort chronologically (oldest first)
  const bannerWishes = wishes
    .filter((w) => w.bannerType === banner)
    .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  let currentPity = 0;
  let current4StarPity = 0;
  let isGuaranteed = false;
  const fiveStarList: FiveStarRecord[] = [];

  let total5050Encounters = 0;
  let won5050Count = 0;

  let fourStarsCount = 0;
  let threeStarsCount = 0;

  for (const wish of bannerWishes) {
    currentPity++;
    current4StarPity++;

    if (wish.rarity === 5) {
      const isStd =
        banner === 'character'
          ? STANDARD_5_STAR_CHARACTERS.includes(wish.name)
          : STANDARD_5_STAR_WEAPONS.includes(wish.name);

      let won5050 = false;
      let wasGuaranteed = isGuaranteed;

      if (banner === 'character') {
        if (wasGuaranteed) {
          won5050 = true;
          isGuaranteed = false; // reset guarantee after winning
        } else {
          total5050Encounters++;
          if (isStd) {
            won5050 = false;
            isGuaranteed = true; // Lost 50/50, next is guaranteed!
          } else {
            won5050 = true;
            won5050Count++;
            isGuaranteed = false;
          }
        }
      } else {
        // Weapon or Standard banner
        won5050 = !isStd;
      }

      fiveStarList.push({
        id: wish.id,
        name: wish.name,
        bannerType: banner,
        itemType: wish.itemType,
        pity: currentPity,
        time: wish.time,
        isWon5050: won5050,
        isGuaranteed: wasGuaranteed,
        isStandard: isStd,
      });

      // Reset pity for next 5-star
      currentPity = 0;
    } else if (wish.rarity === 4) {
      fourStarsCount++;
      current4StarPity = 0;
    } else {
      threeStarsCount++;
    }
  }

  const pullsToSoftPity = Math.max(0, config.softPity - currentPity);
  const pullsToHardPity = Math.max(0, config.hardPity - currentPity);
  const primosToHardPity = pullsToHardPity * 160;

  const total5Stars = fiveStarList.length;
  const avgPity =
    total5Stars > 0
      ? Math.round((fiveStarList.reduce((sum, item) => sum + item.pity, 0) / total5Stars) * 10) / 10
      : 0;

  const winRate =
    total5050Encounters > 0 ? Math.round((won5050Count / total5050Encounters) * 100) : 50;

  return {
    bannerType: banner,
    title: config.title,
    currentPity,
    current4StarPity,
    hardPity: config.hardPity,
    softPity: config.softPity,
    pullsToSoftPity,
    pullsToHardPity,
    isGuaranteed,
    primosToHardPity,
    totalPulls: bannerWishes.length,
    fiveStarsCount: total5Stars,
    fourStarsCount,
    threeStarsCount,
    // Return newest 5-stars first for display
    fiveStarList: [...fiveStarList].reverse(),
    average5StarPity: avgPity,
    win5050Rate: winRate,
  };
}

export function calculateGlobalStats(wishes: WishItem[]): GlobalWishStats {
  const all5Stars: FiveStarRecord[] = [];
  let total4Stars = 0;
  let total5050Wins = 0;
  let total5050Attempts = 0;

  const banners: BannerType[] = ['character', 'weapon', 'standard', 'chronicled'];

  for (const b of banners) {
    const summary = calculateBannerPity(wishes, b);
    all5Stars.push(...summary.fiveStarList);
    total4Stars += summary.fourStarsCount;

    if (b === 'character') {
      for (const item of summary.fiveStarList) {
        if (!item.isGuaranteed) {
          total5050Attempts++;
          if (item.isWon5050) {
            total5050Wins++;
          }
        }
      }
    }
  }

  const total5Stars = all5Stars.length;
  const overallAvg =
    total5Stars > 0
      ? Math.round((all5Stars.reduce((acc, f) => acc + f.pity, 0) / total5Stars) * 10) / 10
      : 0;

  let luckiest: FiveStarRecord | null = null;
  let highest: FiveStarRecord | null = null;

  for (const item of all5Stars) {
    if (!luckiest || item.pity < luckiest.pity) {
      luckiest = item;
    }
    if (!highest || item.pity > highest.pity) {
      highest = item;
    }
  }

  return {
    totalWishes: wishes.length,
    totalPrimogemsEquivalent: wishes.length * 160,
    total5Stars,
    total4Stars,
    overallAverage5StarPity: overallAvg,
    luckiest5Star: luckiest,
    highestPity5Star: highest,
    overall5050WinRate:
      total5050Attempts > 0 ? Math.round((total5050Wins / total5050Attempts) * 100) : 50,
  };
}

export function calculateBannerAveragePity(wishes: WishItem[]): Record<BannerType, BannerAveragePityItem> {
  const banners: BannerType[] = ['character', 'weapon', 'standard', 'chronicled'];
  const result: Partial<Record<BannerType, BannerAveragePityItem>> = {};

  for (const b of banners) {
    const summary = calculateBannerPity(wishes, b);
    const config = BANNER_CONFIG[b];
    const fiveStars = summary.fiveStarList;
    const totalCount = fiveStars.length;

    const pityList = fiveStars.map((f) => f.pity);
    const avg =
      totalCount > 0
        ? Math.round((pityList.reduce((sum, val) => sum + val, 0) / totalCount) * 10) / 10
        : 0;

    const percent = totalCount > 0 ? Math.min(100, Math.round((avg / config.hardPity) * 100)) : 0;
    const softPercent = Math.round((config.softPity / config.hardPity) * 100);

    let luckRating: BannerAveragePityItem['luckRating'] = 'no-data';
    let luckLabel = 'No 5★ pulls yet';
    let barColor = 'from-slate-600 to-slate-500';
    let textColor = 'text-slate-400';

    if (totalCount > 0) {
      if (avg < config.softPity - 8) {
        luckRating = 'lucky';
        luckLabel = '🍀 Very Lucky';
        barColor = 'from-emerald-500 via-teal-400 to-emerald-300';
        textColor = 'text-emerald-400';
      } else if (avg <= config.softPity + 2) {
        luckRating = 'average';
        luckLabel = '⚖️ Normal Pity';
        barColor = 'from-amber-500 via-yellow-400 to-amber-300';
        textColor = 'text-amber-300';
      } else {
        luckRating = 'soft-pity';
        luckLabel = '⚡ Soft Pity Heavy';
        barColor = 'from-orange-500 via-rose-500 to-pink-500';
        textColor = 'text-rose-400';
      }
    }

    result[b] = {
      bannerType: b,
      title: config.title,
      shortTitle: config.title.replace(' Event Wish', '').replace(' Wish', ''),
      averagePity: avg,
      totalFiveStars: totalCount,
      hardPity: config.hardPity,
      softPity: config.softPity,
      percentageOfHardPity: percent,
      percentageOfSoftPity: softPercent,
      luckRating,
      luckLabel,
      barColor,
      textColor,
      pityList,
    };
  }

  return result as Record<BannerType, BannerAveragePityItem>;
}

export function calculateBannerAveragePityList(wishes: WishItem[]): BannerAveragePityItem[] {
  const map = calculateBannerAveragePity(wishes);
  return (['character', 'weapon', 'standard', 'chronicled'] as BannerType[]).map((b) => map[b]);
}

export interface WishReconcileResult {
  merged: WishItem[];
  newCount: number;
  duplicateCount: number;
  totalCount: number;
}

/**
 * Reconciles and incrementally merges newly fetched/imported wishes with existing wish records.
 * - Deduplicates by unique wish ID and composite signature (bannerType + time + name + rarity).
 * - Preserves all historical wishes older than the 6-month Hoyoverse cache window.
 * - Sorts the entire combined ledger chronologically (oldest to newest).
 * - Recalculates continuous sequential pity counts per banner.
 */
export function reconcileAndMergeWishes(
  existing: WishItem[],
  incoming: WishItem[]
): WishReconcileResult {
  if (!incoming || incoming.length === 0) {
    return {
      merged: existing,
      newCount: 0,
      duplicateCount: 0,
      totalCount: existing.length,
    };
  }

  const existingIdSet = new Set<string>();
  const existingSigSet = new Set<string>();

  for (const w of existing) {
    if (w.id) existingIdSet.add(String(w.id));
    const sig = `${w.bannerType}__${w.time}__${w.name}__${w.rarity}`;
    existingSigSet.add(sig);
  }

  const trulyNew: WishItem[] = [];
  let duplicateCount = 0;

  for (const item of incoming) {
    const idStr = String(item.id || '');
    const sig = `${item.bannerType}__${item.time}__${item.name}__${item.rarity}`;

    if ((idStr && existingIdSet.has(idStr)) || existingSigSet.has(sig)) {
      duplicateCount++;
    } else {
      trulyNew.push(item);
      if (idStr) existingIdSet.add(idStr);
      existingSigSet.add(sig);
    }
  }

  // Combine existing with newly pulled wishes
  const combined = [...existing, ...trulyNew];

  // Sort strictly in chronological order (oldest first, newest last)
  combined.sort((a, b) => {
    const timeA = new Date(a.time).getTime() || 0;
    const timeB = new Date(b.time).getTime() || 0;
    if (timeA !== timeB) return timeA - timeB;
    return String(a.id || '').localeCompare(String(b.id || ''));
  });

  // Recalculate continuous sequential pity per banner
  const bannerCounters: Record<string, number> = {
    character: 0,
    weapon: 0,
    standard: 0,
    chronicled: 0,
  };

  for (const wish of combined) {
    const b = wish.bannerType || 'character';
    bannerCounters[b] = (bannerCounters[b] || 0) + 1;
    wish.pity = bannerCounters[b];

    if (wish.rarity === 5) {
      bannerCounters[b] = 0;
    }
  }

  return {
    merged: combined,
    newCount: trulyNew.length,
    duplicateCount,
    totalCount: combined.length,
  };
}
