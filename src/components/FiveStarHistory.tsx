import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Search,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  Award,
  Trash2,
  Calendar,
  Compass,
  Sword,
  Layers,
  Scroll,
  BarChart3,
} from 'lucide-react';
import {
  BannerType,
  BANNER_CONFIG,
  ELEMENT_COLORS,
  getCharacterElement,
  WishItem,
} from '../data/genshinData.ts';
import {
  BannerPitySummary,
  FiveStarRecord,
  GlobalWishStats,
  calculateBannerAveragePityList,
} from '../utils/pityCalculator.ts';

interface FiveStarHistoryProps {
  summaries: Record<BannerType, BannerPitySummary>;
  globalStats: GlobalWishStats;
  wishes: WishItem[];
  onDeleteWish?: (wishId: string) => void;
}

export const FiveStarHistory: React.FC<FiveStarHistoryProps> = ({
  summaries,
  globalStats,
  wishes,
  onDeleteWish,
}) => {
  const [filterBanner, setFilterBanner] = useState<BannerType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'pityHigh' | 'pityLow'>('newest');

  const bannerAveragePities = useMemo(() => {
    return calculateBannerAveragePityList(wishes);
  }, [wishes]);

  let records: FiveStarRecord[] = [];
  if (filterBanner === 'all') {
    records = [
      ...summaries.character.fiveStarList,
      ...summaries.weapon.fiveStarList,
      ...summaries.standard.fiveStarList,
      ...summaries.chronicled.fiveStarList,
    ];
  } else {
    records = [...summaries[filterBanner].fiveStarList];
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    records = records.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.bannerType.toLowerCase().includes(q)
    );
  }

  records.sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.time).getTime() - new Date(a.time).getTime();
    if (sortBy === 'oldest') return new Date(a.time).getTime() - new Date(b.time).getTime();
    if (sortBy === 'pityHigh') return b.pity - a.pity;
    if (sortBy === 'pityLow') return a.pity - b.pity;
    return 0;
  });

  const getBannerIcon = (type: BannerType) => {
    switch (type) {
      case 'character':
        return <Compass className="w-4 h-4 text-amber-400" />;
      case 'weapon':
        return <Sword className="w-4 h-4 text-purple-400" />;
      case 'standard':
        return <Layers className="w-4 h-4 text-sky-400" />;
      case 'chronicled':
        return <Scroll className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Total 5-Stars */}
        <div className="acrylic-card p-4 rounded-2xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Total 5★ Obtained</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black font-mono text-white tracking-tight tabular-nums">
            {globalStats.total5Stars}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Across all banners
          </div>
        </div>

        {/* Overall Average 5-Star Pity */}
        <div className="acrylic-card p-4 rounded-2xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Overall Average Pity</span>
            <TrendingUp className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-3xl font-black font-mono tracking-tight tabular-nums ${
                globalStats.overallAverage5StarPity <= 62
                  ? 'text-emerald-400'
                  : globalStats.overallAverage5StarPity <= 75
                  ? 'text-amber-300'
                  : 'text-rose-400'
              }`}
            >
              {globalStats.overallAverage5StarPity}
            </span>
            <span className="text-xs text-slate-400">pulls</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {globalStats.overallAverage5StarPity < 65 ? 'Lucky average' : 'Normal Soft Pity range'}
          </div>
        </div>

        {/* 50/50 Win Rate */}
        <div className="acrylic-card p-4 rounded-2xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>50/50 Win Rate</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black font-mono text-emerald-400 tracking-tight tabular-nums">
              {globalStats.overall5050WinRate}%
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Character Event Banner
          </div>
        </div>

        {/* Luckiest Pull */}
        <div className="acrylic-card p-4 rounded-2xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Luckiest 5★ Pull</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          {globalStats.luckiest5Star ? (
            <div>
              <div className="text-sm sm:text-base font-black text-amber-300 leading-snug break-words">
                {globalStats.luckiest5Star.name}
              </div>
              <div className="text-[11px] text-emerald-400 font-mono font-bold mt-0.5">
                At only {globalStats.luckiest5Star.pity} pulls!
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-500 italic mt-2">None yet</div>
          )}
        </div>
      </div>

      {/* Average Pity per Banner Visualization */}
      <div className="acrylic-card p-5 sm:p-6 rounded-3xl space-y-5 transition-all duration-300">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white tracking-tight">
                Average Pity by Banner Type
              </h3>
              <p className="text-xs text-slate-400">
                Pulls to 5★ mapped against hard pity and soft pity thresholds
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> &lt;66 Lucky
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> 66–76 Normal
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400" /> &gt;76 Late
            </span>
          </div>
        </div>

        {/* 4 Banner Progress Bars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bannerAveragePities.map((item) => {
            const hasData = item.totalFiveStars > 0;

            return (
              <div
                key={item.bannerType}
                className="bg-[#090e1c] p-4 rounded-2xl border border-white/5 hover:border-white/10 transition space-y-3"
              >
                {/* Banner title & count header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getBannerIcon(item.bannerType)}
                    <span className="font-bold text-xs text-white">{item.title}</span>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-black/40 text-slate-400 border border-white/5">
                    {item.totalFiveStars} {item.totalFiveStars === 1 ? '5★ item' : '5★ items'}
                  </span>
                </div>

                {/* Numbers and percentage status */}
                <div className="flex items-baseline justify-between">
                  {hasData ? (
                    <div className="flex items-baseline gap-1.5">
                      <span className={`text-2xl font-black font-mono tabular-nums ${item.textColor}`}>
                        {item.averagePity}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        / {item.hardPity} pulls
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm font-semibold text-slate-500 italic">
                      No 5★ pulls logged
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    {hasData && (
                      <span className="text-xs font-mono font-bold text-slate-300 tabular-nums">
                        {item.percentageOfHardPity}% of Hard Pity
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                        item.luckRating === 'lucky'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : item.luckRating === 'average'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : item.luckRating === 'soft-pity'
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : 'bg-white/5 text-slate-400 border-white/10'
                      }`}
                    >
                      {item.luckLabel}
                    </span>
                  </div>
                </div>

                {/* Progress Bar with Soft Pity Marker */}
                <div className="relative pt-1">
                  <div className="w-full bg-black/50 rounded-full h-3 overflow-hidden border border-white/5 relative">
                    {hasData && (
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${item.barColor} transition-all duration-700 shadow-sm`}
                        style={{ width: `${item.percentageOfHardPity}%` }}
                      />
                    )}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-amber-400/80 z-10 pointer-events-none"
                      style={{ left: `${item.percentageOfSoftPity}%` }}
                      title={`Soft pity starts at pull ${item.softPity}`}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1 font-mono">
                    <span>0 pulls</span>
                    <span className="text-amber-400/80">
                      Soft Pity ({item.softPity})
                    </span>
                    <span>Hard Pity ({item.hardPity})</span>
                  </div>
                </div>

                {/* Recent Pulls Preview */}
                {hasData && item.pityList.length > 0 && (
                  <div className="pt-1 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[10px]">
                    <span className="text-slate-500 shrink-0">Pulls:</span>
                    {item.pityList.map((pityVal, idx) => (
                      <span
                        key={idx}
                        className={`px-1.5 py-0.5 rounded font-mono shrink-0 tabular-nums ${
                          pityVal < 60
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : pityVal >= 75
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-white/5 text-slate-300 border border-white/10'
                        }`}
                      >
                        {pityVal}p
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="acrylic-card p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Banner Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none">
          {[
            { id: 'all', label: 'All Banners', count: globalStats.total5Stars },
            { id: 'character', label: 'Character', count: summaries.character.fiveStarsCount },
            { id: 'weapon', label: 'Weapon', count: summaries.weapon.fiveStarsCount },
            { id: 'standard', label: 'Standard', count: summaries.standard.fiveStarsCount },
            { id: 'chronicled', label: 'Chronicled', count: summaries.chronicled.fiveStarsCount },
          ].map((tab) => {
            const isActive = filterBanner === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterBanner(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>

        {/* Search & Sort */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-52">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search 5★ items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="px-2.5 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="pityLow">Lowest Pity (Luckiest)</option>
            <option value="pityHigh">Highest Pity</option>
          </select>
        </div>
      </div>

      {/* 5-Star Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {records.map((item, idx) => {
          const elem = getCharacterElement(item.name);
          const elemStyle = ELEMENT_COLORS[elem];
          const isEarly = item.pity < 60;
          const isLate = item.pity >= 78;

          return (
            <div
              key={`${item.id}-${idx}`}
              className="p-4 rounded-2xl border transition-all hover:scale-[1.01] relative overflow-hidden bg-gradient-to-b from-[#11172a] to-[#0a0e1c] border-white/5 hover:border-amber-500/40 shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-lg border ${elemStyle.bg} ${elemStyle.border} ${elemStyle.text}`}
                  >
                    ✦
                  </div>

                  <div>
                    <h4 className="font-extrabold text-base text-white tracking-tight leading-tight">
                      {item.name}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                      <span className="capitalize">{BANNER_CONFIG[item.bannerType].title.split(' ')[0]}</span>
                      <span>·</span>
                      <span className="capitalize">{item.itemType}</span>
                    </div>
                  </div>
                </div>

                {/* Pity Badge */}
                <div className="text-right">
                  <div
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono font-black text-xs border tabular-nums ${
                      isEarly
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-xs'
                        : isLate
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}
                  >
                    <span>{item.pity}</span>
                    <span className="text-[10px] font-normal text-slate-400">Pulls</span>
                  </div>
                </div>
              </div>

              {/* Status and Date Footer */}
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                {/* 50/50 Status */}
                {item.bannerType === 'character' ? (
                  item.isGuaranteed ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded-md border border-sky-500/30">
                      <ShieldCheck className="w-3 h-3" /> Guaranteed
                    </span>
                  ) : item.isWon5050 ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/30">
                      <Sparkles className="w-3 h-3" /> Won 50/50
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/30">
                      <AlertCircle className="w-3 h-3" /> Lost 50/50
                    </span>
                  )
                ) : (
                  <span className="text-[11px] text-slate-400 font-mono">
                    {BANNER_CONFIG[item.bannerType].title}
                  </span>
                )}

                <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {item.time ? item.time.split(' ')[0] : 'N/A'}
                  </span>
                  {onDeleteWish && (
                    <button
                      onClick={() => onDeleteWish(item.id)}
                      title="Remove record"
                      className="p-1 hover:text-rose-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {records.length === 0 && (
          <div className="col-span-full p-12 text-center acrylic-card rounded-2xl">
            <Sparkles className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h4 className="text-base font-bold text-slate-300">No 5-Stars in this filter</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Import your wish log or add wishes manually to view your full pity breakdown!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
