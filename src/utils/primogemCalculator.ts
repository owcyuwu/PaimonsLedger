import { PrimogemEntry, SOURCE_LABELS } from '../data/genshinData.ts';

export interface PrimogemSummary {
  today: number;
  thisWeek: number;
  thisMonth: number;
  allTime: number;
  dailyAverages: number;
  sourceBreakdown: { source: string; label: string; amount: number; percentage: number; color: string }[];
  recentDays: { date: string; amount: number }[];
}

export function calculatePrimogemStats(entries: PrimogemEntry[]): PrimogemSummary {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  // 7 days ago
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  let todayTotal = 0;
  let weekTotal = 0;
  let monthTotal = 0;
  let allTimeTotal = 0;

  const sourceSums: Record<string, number> = {};
  const daySums: Record<string, number> = {};

  for (const entry of entries) {
    const entryDate = new Date(entry.date + 'T00:00:00');
    allTimeTotal += entry.amount;

    if (entry.date === todayStr) {
      todayTotal += entry.amount;
    }

    if (entryDate >= sevenDaysAgo) {
      weekTotal += entry.amount;
    }

    if (entryDate >= startOfMonth) {
      monthTotal += entry.amount;
    }

    sourceSums[entry.source] = (sourceSums[entry.source] || 0) + entry.amount;
    daySums[entry.date] = (daySums[entry.date] || 0) + entry.amount;
  }

  // Source breakdown
  const sourceBreakdown = Object.entries(sourceSums)
    .map(([source, amount]) => {
      const meta = SOURCE_LABELS[source] || { label: source, color: 'text-slate-400' };
      const percentage = allTimeTotal > 0 ? Math.round((amount / allTimeTotal) * 100) : 0;
      return {
        source,
        label: meta.label,
        amount,
        percentage,
        color: meta.color,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  // Recent 14 days chart data
  const recentDays: { date: string; amount: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = d.toISOString().split('T')[0];
    recentDays.push({
      date: dateStr,
      amount: daySums[dateStr] || 0,
    });
  }

  const daysCount = Object.keys(daySums).length || 1;
  const dailyAverages = Math.round(allTimeTotal / Math.max(1, daysCount));

  return {
    today: todayTotal,
    thisWeek: weekTotal,
    thisMonth: monthTotal,
    allTime: allTimeTotal,
    dailyAverages,
    sourceBreakdown,
    recentDays,
  };
}

export function calculateGoalProgress({
  targetCharacter,
  currentPity,
  isGuaranteed,
  primogems,
  intertwinedFates,
  hasWelkin = true,
}: {
  targetCharacter: string;
  currentPity: number;
  isGuaranteed: boolean;
  primogems: number;
  intertwinedFates: number;
  hasWelkin?: boolean;
}) {
  const currentTotalWishes = Math.floor(primogems / 160) + intertwinedFates;

  // If guaranteed, worst case to next 5-star is 90 - currentPity
  // If not guaranteed (50/50), worst case to get featured 5-star is (90 - currentPity) + 90 = 180 - currentPity
  const worstCasePullsNeeded = isGuaranteed ? Math.max(0, 90 - currentPity) : Math.max(0, 180 - currentPity);
  const worstCasePrimosNeeded = worstCasePullsNeeded * 160;

  // Realistic average case (soft pity is around 76)
  const averageCasePullsNeeded = isGuaranteed
    ? Math.max(0, 76 - currentPity)
    : Math.max(0, 76 - currentPity + 0.45 * 76);

  const pullsRemainingToGuarantee = Math.max(0, worstCasePullsNeeded - currentTotalWishes);
  const primosRemainingToGuarantee = pullsRemainingToGuarantee * 160;

  const dailyIncome = 60 + (hasWelkin ? 90 : 0);
  const daysNeeded = Math.ceil(primosRemainingToGuarantee / dailyIncome);

  const progressPercent = Math.min(
    100,
    Math.round((currentTotalWishes / Math.max(1, worstCasePullsNeeded)) * 100)
  );

  return {
    targetCharacter,
    currentTotalWishes,
    worstCasePullsNeeded,
    worstCasePrimosNeeded,
    averageCasePullsNeeded: Math.round(averageCasePullsNeeded),
    pullsRemainingToGuarantee,
    primosRemainingToGuarantee,
    daysNeeded,
    progressPercent,
    isReadyNow: pullsRemainingToGuarantee === 0,
  };
}
