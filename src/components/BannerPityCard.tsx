import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Coins,
  Compass,
  Sword,
  Scroll,
  Layers,
  ChevronRight,
  TrendingUp,
  History,
  Info,
  Clock,
  Sparkle,
} from 'lucide-react';
import {
  BannerType,
  BANNER_CONFIG,
  ELEMENT_COLORS,
  getCharacterElement,
  WishItem,
} from '../data/genshinData.ts';
import { BannerPitySummary } from '../utils/pityCalculator.ts';
import { UserWallet } from '../services/storageService.ts';
import { DisplaySettings } from './SettingsModal.tsx';
import { ActiveBannerShowcase } from './ActiveBannerShowcase.tsx';

interface BannerPityCardProps {
  summaries: Record<BannerType, BannerPitySummary>;
  selectedBanner: BannerType;
  setSelectedBanner: (banner: BannerType) => void;
  wallet: UserWallet;
  wishes: WishItem[];
  settings: DisplaySettings;
  onAddQuickWish: (banner: BannerType, rarity: 3 | 4 | 5, name?: string) => void;
  onViewHistory: () => void;
}

interface ProbabilityPoint {
  wishNum: number;
  singleChance: number;
  cumulativeChance: number;
  isSoftPity: boolean;
}

export const BannerPityCard: React.FC<BannerPityCardProps> = ({
  summaries,
  selectedBanner,
  setSelectedBanner,
  wallet,
  wishes,
  settings,
  onAddQuickWish,
  onViewHistory,
}) => {
  const currentSummary = summaries[selectedBanner];
  const config = BANNER_CONFIG[selectedBanner];

  const [quickName, setQuickName] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [hoveredWishNum, setHoveredWishNum] = useState<number | null>(null);

  // Pulls user has ready in inventory
  const userReadyWishes =
    selectedBanner === 'standard'
      ? Math.floor(wallet.primogems / 160) + wallet.acquaintFates
      : Math.floor(wallet.primogems / 160) + wallet.intertwinedFates;

  // Percentage for progress ring
  const percentage = Math.min(
    100,
    Math.round((currentSummary.currentPity / currentSummary.hardPity) * 100)
  );

  // Radius for SVG circle
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // In soft pity?
  const inSoftPity = currentSummary.currentPity >= currentSummary.softPity;

  // Can user guarantee 5-star right now?
  const canHitNow = userReadyWishes >= currentSummary.pullsToHardPity;
  const deficitPulls = Math.max(0, currentSummary.pullsToHardPity - userReadyWishes);
  const deficitPrimos = deficitPulls * 160;

  // Calculate banner probability curve across all pulls
  const { points, currentCumulative, nextSingleRate, nextTenPullRate } = useMemo(() => {
    const isWeapon = selectedBanner === 'weapon';
    const hardPity = isWeapon ? 80 : 90;
    const softPity = isWeapon ? 63 : 74;
    const baseRate = isWeapon ? 0.007 : 0.006;
    const slope = isWeapon ? 0.07 : 0.06;

    const pts: ProbabilityPoint[] = [];
    let cumulativeMiss = 1.0;

    for (let w = 1; w <= hardPity; w++) {
      let single = baseRate;
      const isSoft = w >= softPity;

      if (w >= hardPity) {
        single = 1.0;
      } else if (isSoft) {
        single = Math.min(1.0, baseRate + slope * (w - softPity + 1));
      }

      cumulativeMiss *= 1 - single;
      const cumulative = Math.min(100, (1 - cumulativeMiss) * 100);

      pts.push({
        wishNum: w,
        singleChance: Math.round(single * 1000) / 10,
        cumulativeChance: Math.round(cumulative * 10) / 10,
        isSoftPity: isSoft,
      });
    }

    const currentPity = Math.min(hardPity, currentSummary.currentPity);
    const curPt = pts[currentPity - 1];
    const curCum = curPt ? curPt.cumulativeChance : 0;

    const nextSingle =
      currentPity >= hardPity
        ? 100
        : currentPity + 1 >= softPity
        ? Math.min(100, Math.round((baseRate + slope * (currentPity + 1 - softPity + 1)) * 1000) / 10)
        : Math.round(baseRate * 1000) / 10;

    let next10Miss = 1.0;
    for (let k = currentPity + 1; k <= Math.min(hardPity, currentPity + 10); k++) {
      let p = baseRate;
      if (k >= hardPity) p = 1.0;
      else if (k >= softPity) p = Math.min(1.0, baseRate + slope * (k - softPity + 1));
      next10Miss *= 1 - p;
    }
    const next10Rate = Math.round((1 - next10Miss) * 1000) / 10;

    return {
      points: pts,
      currentCumulative: curCum,
      nextSingleRate: nextSingle,
      nextTenPullRate: next10Rate,
    };
  }, [selectedBanner, currentSummary]);

  // Recent pulls for this specific banner (up to 12)
  const recentBannerWishes = useMemo(() => {
    return wishes
      .filter((w) => w.bannerType === selectedBanner)
      .slice(-12)
      .reverse();
  }, [wishes, selectedBanner]);

  // Active hover point in chart
  const activeHoverPoint = useMemo(() => {
    if (!hoveredWishNum) return null;
    return points.find((p) => p.wishNum === hoveredWishNum) || null;
  }, [hoveredWishNum, points]);

  return (
    <div
      className={`space-y-6 ${
        settings.expandToFitScreen ? 'min-h-[calc(100vh-14rem)] flex flex-col justify-between' : ''
      }`}
    >
      <div className="space-y-6">
        {/* Dynamic Running Banners Showcase */}
        <ActiveBannerShowcase
          onSelectBanner={setSelectedBanner}
          selectedBanner={selectedBanner}
        />

        {/* Banner Selector Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(['character', 'weapon', 'standard', 'chronicled'] as BannerType[]).map((type) => {
            const sum = summaries[type];
            const isSelected = selectedBanner === type;
            const conf = BANNER_CONFIG[type];

            let icon = <Compass className="w-4 h-4" />;
            if (type === 'weapon') icon = <Sword className="w-4 h-4" />;
            if (type === 'standard') icon = <Layers className="w-4 h-4" />;
            if (type === 'chronicled') icon = <Scroll className="w-4 h-4" />;

            return (
              <button
                key={type}
                onClick={() => setSelectedBanner(type)}
                className={`p-4 rounded-2xl text-left border transition-all duration-200 cursor-pointer relative overflow-hidden group ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#161f36] to-[#0f1526] border-amber-500/50 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/30'
                    : 'bg-[#0d1222]/80 border-white/5 hover:bg-[#12192e] hover:border-white/10 text-slate-300'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
                )}
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <span className={isSelected ? 'text-amber-400' : 'text-slate-400'}>{icon}</span>
                    <span className="truncate">{conf.title.split(' ')[0]}</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-black/40 text-slate-400 border border-white/5">
                    {sum.currentPity}/{conf.hardPity}
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black font-mono text-white tabular-nums tracking-tight">
                    {sum.currentPity}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">pity</span>
                </div>
                {type === 'character' && (
                  <div className="mt-2 text-[10px]">
                    {sum.isGuaranteed ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                        <ShieldCheck className="w-3 h-3" /> Guaranteed Next
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-400/90">
                        <AlertCircle className="w-3 h-3" /> 50/50 Chance
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Main Banner Hero Card */}
        <div className="relative acrylic-card rounded-3xl p-6 sm:p-8 overflow-hidden transition-all duration-300">
          {/* Ambient Lighting */}
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8 justify-between">
            {/* Left: Banner Info & Distance details */}
            <div className="flex-1 space-y-5 text-center lg:text-left w-full">
              <div>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    {config.title}
                  </span>
                  {selectedBanner === 'character' && (
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wide flex items-center gap-1.5 ${
                        currentSummary.isGuaranteed
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-xs shadow-emerald-500/20'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                      }`}
                    >
                      {currentSummary.isGuaranteed ? (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Guaranteed Featured 5★
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5" />
                          50/50 Featured Chance
                        </>
                      )}
                    </span>
                  )}
                  {selectedBanner === 'weapon' && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                      Epitomized Path (Max 1 Fate Point)
                    </span>
                  )}
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight font-['Plus_Jakarta_Sans']">
                  {currentSummary.pullsToHardPity === 0 ? (
                    <span className="text-amber-400">Next Wish is 5★ Guaranteed!</span>
                  ) : (
                    <>
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 font-mono tabular-nums">
                        {currentSummary.pullsToHardPity}
                      </span>{' '}
                      wishes until Hard Pity
                    </>
                  )}
                </h2>

                <p className="text-sm text-slate-400 mt-1">
                  {inSoftPity ? (
                    <span className="text-amber-400 font-semibold animate-pulse">
                      ⚡ Soft Pity Active! Exceptionally high 5★ probability per wish!
                    </span>
                  ) : (
                    <>
                      Soft pity begins at wish{' '}
                      <span className="text-amber-300 font-semibold">{currentSummary.softPity}</span> (
                      <span className="text-amber-300 font-mono font-bold">
                        {currentSummary.pullsToSoftPity}
                      </span>{' '}
                      wishes away)
                    </>
                  )}
                </p>
              </div>

              {/* Primogem Conversion & Comparison Box */}
              <div className="bg-[#090e1c]/80 rounded-2xl p-4 border border-white/5 space-y-3">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-sm">
                      ✦
                    </div>
                    <div>
                      <div className="text-slate-400">Primogems for Hard Pity</div>
                      <div className="text-sm font-bold text-sky-200 font-mono tabular-nums">
                        {currentSummary.primosToHardPity.toLocaleString()} Primos
                      </div>
                    </div>
                  </div>

                  <div className="h-6 w-px bg-white/10 hidden sm:block" />

                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-sm">
                      ★
                    </div>
                    <div>
                      <div className="text-slate-400">Your Ready Wishes</div>
                      <div className="text-sm font-bold text-amber-200 font-mono tabular-nums">
                        {userReadyWishes} Pulls Ready
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ready status verdict */}
                <div
                  className={`px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2.5 font-medium ${
                    canHitNow
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {canHitNow ? (
                    <>
                      <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        <strong>Guaranteed Ready:</strong> Your inventory has enough fates to reach the 5★ threshold right now.
                      </span>
                    </>
                  ) : (
                    <>
                      <Coins className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        Need <strong>{deficitPulls} more wishes</strong> (
                        {deficitPrimos.toLocaleString()} Primogems) to guarantee the 5★ item.
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* 4-Star Pity Indicator */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>4★ Pity Gauge</span>
                  <span className="font-mono text-purple-300 font-bold tabular-nums">
                    {currentSummary.current4StarPity} / 10
                  </span>
                </div>
                <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden border border-white/5">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(currentSummary.current4StarPity / 10) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Right: Circular Gauge */}
            <div className="flex flex-col items-center justify-center p-4">
              <div className="relative flex items-center justify-center">
                <svg className="w-48 h-48 sm:w-52 sm:h-52 transform -rotate-90">
                  {/* Background Ring */}
                  <circle
                    cx="50%"
                    cy="50%"
                    r={radius}
                    className="stroke-slate-800/80"
                    strokeWidth="12"
                    fill="transparent"
                  />
                  {/* Soft Pity marker dash */}
                  <circle
                    cx="50%"
                    cy="50%"
                    r={radius}
                    className="stroke-amber-500/20"
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={`${circumference}`}
                    strokeDashoffset={
                      circumference - (currentSummary.softPity / currentSummary.hardPity) * circumference
                    }
                  />
                  {/* Active Progress Ring */}
                  <circle
                    cx="50%"
                    cy="50%"
                    r={radius}
                    className={`transition-all duration-1000 ease-out ${
                      inSoftPity
                        ? 'stroke-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]'
                        : 'stroke-amber-500'
                    }`}
                    strokeWidth="12"
                    strokeLinecap="round"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>

                {/* Center Content */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-4xl sm:text-5xl font-black font-mono text-white tracking-tight tabular-nums">
                    {currentSummary.currentPity}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    / {currentSummary.hardPity} Pity
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1.5 ${
                      inSoftPity
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-black/40 text-slate-400'
                    }`}
                  >
                    {percentage}%
                  </span>
                </div>
              </div>

              {/* Quick Pull / Test buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                <button
                  onClick={() => onAddQuickWish(selectedBanner, 3)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold border border-white/10 hover:border-white/20 transition cursor-pointer"
                  title="Log 1x 3★ Pull"
                >
                  +1 Pull
                </button>
                <button
                  onClick={() => {
                    for (let i = 0; i < 9; i++) onAddQuickWish(selectedBanner, 3);
                    onAddQuickWish(selectedBanner, 4);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold border border-white/10 hover:border-white/20 transition cursor-pointer"
                  title="Log a 10-Pull (9x 3★, 1x 4★)"
                >
                  +10 Pulls
                </button>
                <button
                  onClick={() => onAddQuickWish(selectedBanner, 4)}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 text-xs font-semibold border border-purple-500/30 transition cursor-pointer"
                >
                  +1 4★
                </button>
                <button
                  onClick={() => setShowQuickAdd(!showQuickAdd)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/40 transition cursor-pointer flex items-center gap-1 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>+5★ Pull</span>
                </button>
              </div>

              {/* Quick 5-Star Add Form */}
              {showQuickAdd && (
                <div className="mt-3 p-3 bg-[#0a0e1c] rounded-xl border border-amber-500/40 space-y-2 w-full max-w-xs shadow-xl animate-in fade-in duration-200">
                  <div className="text-xs font-bold text-amber-300">Log 5★ Item Pull</div>
                  <input
                    type="text"
                    placeholder="e.g. Mitya, Furina, Jean"
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (quickName.trim()) {
                          onAddQuickWish(selectedBanner, 5, quickName.trim());
                          setQuickName('');
                          setShowQuickAdd(false);
                        }
                      }}
                      className="flex-1 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition cursor-pointer"
                    >
                      Confirm 5★
                    </button>
                    <button
                      onClick={() => setShowQuickAdd(false)}
                      className="px-2 py-1 bg-white/5 text-slate-400 rounded-lg text-xs hover:bg-white/10 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar: Recent 5-Stars in this banner */}
          <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Banner 5★ History ({currentSummary.fiveStarsCount})
              </span>
              <div className="flex flex-wrap items-center gap-2 py-1">
                {currentSummary.fiveStarList.slice(0, 4).map((f) => {
                  const elem = getCharacterElement(f.name);
                  const elemStyle = ELEMENT_COLORS[elem];

                  return (
                    <div
                      key={f.id}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-semibold ${elemStyle.bg} ${elemStyle.border} ${elemStyle.text}`}
                    >
                      <span className="leading-snug break-words">{f.name}</span>
                      <span className="font-mono text-[10px] px-1 rounded bg-black/40 text-amber-300 shrink-0">
                        {f.pity}p
                      </span>
                    </div>
                  );
                })}
                {currentSummary.fiveStarList.length === 0 && (
                  <span className="text-xs text-slate-500 italic">No 5★ recorded yet</span>
                )}
              </div>
            </div>

            <button
              onClick={onViewHistory}
              className="flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 transition cursor-pointer"
            >
              <span>View All 5★ Pulls</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Probability Curve & Activity Feed */}
      {settings.showProbabilityCurve && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          {/* Probability Distribution & Soft Pity Curve */}
          <div className="lg:col-span-2 acrylic-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">5★ Probability & Soft Pity Curve</h3>
                  <p className="text-[11px] text-slate-400">
                    Live cumulative chance and per-wish probability from pull 1 to {currentSummary.hardPity}
                  </p>
                </div>
              </div>

              {/* Stats badges */}
              <div className="flex items-center gap-2">
                <div className="px-2.5 py-1 rounded-xl bg-black/40 border border-white/5 text-xs">
                  <span className="text-slate-400">Next Wish: </span>
                  <span className="font-mono font-bold text-amber-300 tabular-nums">{nextSingleRate}%</span>
                </div>
                <div className="px-2.5 py-1 rounded-xl bg-black/40 border border-white/5 text-xs">
                  <span className="text-slate-400">Next 10-Pull: </span>
                  <span className="font-mono font-bold text-emerald-300 tabular-nums">{nextTenPullRate}%</span>
                </div>
              </div>
            </div>

            {/* Interactive Probability Bars / Curve */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span>Pull 1 (0.6% base)</span>
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  <Sparkle className="w-3 h-3" /> Soft Pity ({currentSummary.softPity}+)
                </span>
                <span>Pull {currentSummary.hardPity} (100% guarantee)</span>
              </div>

              {/* SVG / Bar visualizer */}
              <div
                onTouchStart={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const touchX = e.touches[0].clientX - rect.left;
                  const ratio = Math.max(0, Math.min(1, touchX / rect.width));
                  const wishNum = Math.min(currentSummary.hardPity, Math.max(1, Math.round(ratio * currentSummary.hardPity)));
                  setHoveredWishNum(wishNum);
                }}
                onTouchMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const touchX = e.touches[0].clientX - rect.left;
                  const ratio = Math.max(0, Math.min(1, touchX / rect.width));
                  const wishNum = Math.min(currentSummary.hardPity, Math.max(1, Math.round(ratio * currentSummary.hardPity)));
                  setHoveredWishNum(wishNum);
                }}
                onTouchEnd={() => setHoveredWishNum(null)}
                className="h-28 w-full bg-[#070a14]/90 rounded-2xl p-2.5 border border-white/5 flex items-end gap-[1px] relative overflow-hidden group touch-none"
              >
                {/* Soft pity zone background */}
                <div
                  className="absolute top-0 bottom-0 right-0 bg-amber-500/5 border-l border-amber-500/20 pointer-events-none"
                  style={{
                    width: `${
                      ((currentSummary.hardPity - currentSummary.softPity + 1) /
                        currentSummary.hardPity) *
                      100
                    }%`,
                  }}
                />

                {/* You Are Here Current Pity Marker */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-sky-400 z-20 pointer-events-none transition-all duration-300 shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                  style={{
                    left: `${Math.min(
                      98,
                      Math.max(2, (currentSummary.currentPity / currentSummary.hardPity) * 100)
                    )}%`,
                  }}
                >
                  <div className="absolute -top-1 -translate-x-1/2 px-1.5 py-0.5 rounded bg-sky-500 text-[9px] font-black text-slate-950 uppercase tracking-tighter whitespace-nowrap shadow-md">
                    You ({currentSummary.currentPity})
                  </div>
                </div>

                {/* Bars for every wish */}
                {points.map((pt) => {
                  const isPast = pt.wishNum <= currentSummary.currentPity;

                  return (
                    <div
                      key={pt.wishNum}
                      onMouseEnter={() => setHoveredWishNum(pt.wishNum)}
                      onMouseLeave={() => setHoveredWishNum(null)}
                      className={`flex-1 rounded-t-xs transition-all cursor-pointer relative ${
                        pt.isSoftPity
                          ? isPast
                            ? 'bg-gradient-to-t from-amber-600 to-amber-300 hover:from-amber-400 hover:to-amber-200'
                            : 'bg-amber-500/25 hover:bg-amber-500/50'
                          : isPast
                          ? 'bg-sky-500/80 hover:bg-sky-400'
                          : 'bg-slate-700/40 hover:bg-slate-500'
                      }`}
                      style={{
                        height: `${Math.max(6, Math.min(100, pt.cumulativeChance))}%`,
                      }}
                    />
                  );
                })}
              </div>

              {/* Hover / Live Inspector */}
              <div className="bg-[#090d1c] rounded-xl p-3 border border-white/5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-300">
                    {activeHoverPoint ? (
                      <>
                        Inspecting <strong>Wish #{activeHoverPoint.wishNum}</strong>:{' '}
                        <span className="text-amber-300 font-bold font-mono">
                          {activeHoverPoint.singleChance}%
                        </span>{' '}
                        single pull chance ·{' '}
                        <span className="text-emerald-300 font-bold font-mono">
                          {activeHoverPoint.cumulativeChance}%
                        </span>{' '}
                        cumulative 5★ probability
                      </>
                    ) : (
                      <>
                        At your current pity (<strong>Wish #{currentSummary.currentPity}</strong>):{' '}
                        <span className="text-emerald-300 font-bold font-mono">
                          {currentCumulative}%
                        </span>{' '}
                        cumulative 5★ probability. Hover or scrub to inspect odds!
                      </>
                    )}
                  </span>
                </div>

                <div className="text-[11px] font-mono text-slate-400 hidden sm:block">
                  Soft Pity starts @ #{currentSummary.softPity}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Banner Wish Activity Feed */}
          <div className="acrylic-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Recent Banner Pulls</h3>
                  <p className="text-[11px] text-slate-400">
                    Last {recentBannerWishes.length} wishes logged
                  </p>
                </div>
              </div>

              <span className="text-xs font-mono text-slate-400 tabular-nums">
                Total: {currentSummary.totalPulls}
              </span>
            </div>

            <div className="space-y-1.5 max-h-[175px] overflow-y-auto pr-1">
              {recentBannerWishes.map((w, idx) => (
                <div
                  key={w.id || idx}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#080c18] border border-white/5 text-xs hover:border-white/10 transition"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      className={`font-black font-mono px-1.5 py-0.5 rounded text-[10px] shrink-0 ${
                        w.rarity === 5
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : w.rarity === 4
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-black/40 text-slate-400'
                      }`}
                    >
                      {w.rarity}★
                    </span>
                    <span
                      className={`leading-snug break-words font-medium ${
                        w.rarity === 5
                          ? 'text-amber-300 font-bold'
                          : w.rarity === 4
                          ? 'text-purple-300'
                          : 'text-slate-300'
                      }`}
                    >
                      {w.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-500 shrink-0">
                    <span className="font-mono text-slate-400 tabular-nums">#{w.pity || 1}p</span>
                    <span className="hidden xs:inline text-[10px] text-slate-500">
                      {w.time ? w.time.substring(5, 10) : ''}
                    </span>
                  </div>
                </div>
              ))}

              {recentBannerWishes.length === 0 && (
                <div className="py-8 text-center text-xs text-slate-500 italic">
                  No wishes recorded on this banner yet. Use the quick buttons or Import tab!
                </div>
              )}
            </div>

            {/* Quick Helper Note */}
            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>Pity resets on 5★ pull</span>
              </span>
              <button
                onClick={onViewHistory}
                className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
              >
                Full Log →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
