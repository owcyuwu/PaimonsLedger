import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  RefreshCw,
  Clock,
  WifiOff,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Sword,
  Target,
  ArrowRight,
} from 'lucide-react';
import { BannerType, ELEMENT_COLORS } from '../data/genshinData.ts';
import {
  FeaturedCharacter,
  FeaturedWeaponBanner,
  VERIFIED_WIKI_URLS,
} from '../data/bannerData.ts';
import {
  getActiveBannerSchedule,
  getBannerTimeRemaining,
  resolveWikiImageDynamic,
  BannerSyncState,
} from '../services/bannerService.ts';

interface ActiveBannerShowcaseProps {
  onSelectBanner: (banner: BannerType) => void;
  selectedBanner: BannerType;
}

export const ActiveBannerShowcase: React.FC<ActiveBannerShowcaseProps> = ({
  onSelectBanner,
  selectedBanner,
}) => {
  const [syncState, setSyncState] = useState<BannerSyncState | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('paimon_banner_showcase_collapsed') === 'true';
  });
  const [notification, setNotification] = useState<string | null>(null);

  const loadBanners = async (force = false) => {
    if (force) setIsRefreshing(true);
    try {
      const state = await getActiveBannerSchedule(force);
      setSyncState(state);
      if (force) {
        showToast(
          state.isOnline
            ? `Active banners updated to Version ${state.schedule.version}!`
            : `Using Version ${state.schedule.version} schedule`
        );
      }
    } catch (err) {
      console.error('Failed to load active banners:', err);
    } finally {
      if (force) setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadBanners(false);

    const handleOnline = () => {
      loadBanners(true);
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  // Keep the countdown live, and roll over to the next phase the moment the
  // current one ends (the cache expires no later than the banner's end time)
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => t + 1);
      if (syncState && Date.now() >= syncState.expiresAt) loadBanners(false);
    }, 30_000);
    return () => clearInterval(id);
  }, [syncState]);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem('paimon_banner_showcase_collapsed', String(next));
  };

  if (!syncState) return null;

  const { schedule, isOnline, statusMessage } = syncState;
  const timeRemaining = getBannerTimeRemaining(schedule.endDate, schedule.startDate);

  return (
    <section className="mb-8 rounded-3xl acrylic-card p-5 sm:p-6 transition-all duration-300 relative overflow-hidden">
      {/* Background ambient astral glow */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

      {/* Toast Notification */}
      {notification && (
        <div className="mb-4 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs flex items-center justify-between animate-fadeIn">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
            {notification}
          </span>
          <button
            onClick={() => setNotification(null)}
            className="text-amber-400/60 hover:text-amber-200 text-xs font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 p-px flex items-center justify-center shrink-0 shadow-md shadow-amber-500/10">
            <div className="w-full h-full bg-[#0a0e1c] rounded-[11px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                Currently Running Event Wishes
              </h2>
              <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
                v{schedule.version} · {schedule.phase}
              </span>
            </div>
            <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-400 mt-0.5">
              <span className="flex items-center gap-1.5 text-amber-400 font-semibold font-mono text-[11px] tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {timeRemaining.text}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-[11px] text-slate-400">
                Official In-Game Schedule
              </span>
            </div>
          </div>
        </div>

        {/* Sync & Connection Status Controls */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Status Badge */}
          <div
            title={`Banner schedule sync state: ${statusMessage}`}
            className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-black/40 border border-white/5 text-[11px] whitespace-nowrap"
          >
            {isOnline ? (
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Online</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-slate-400 font-medium">
                <WifiOff className="w-3 h-3 text-slate-500" />
                <span>Offline</span>
              </span>
            )}
            <span className="text-slate-600">|</span>
            <span className="text-slate-300 font-mono text-[10px]">Auto-Sync</span>
          </div>

          {/* Sync Button */}
          <button
            onClick={() => loadBanners(true)}
            disabled={isRefreshing}
            title="Refresh current active banners from official servers"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-colors disabled:opacity-50 cursor-pointer shadow-sm whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Banners'}</span>
          </button>

          {/* Collapse/Expand Toggle */}
          <button
            onClick={toggleCollapse}
            title={isCollapsed ? 'Expand Banners' : 'Collapse Banners'}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/5 transition-all cursor-pointer"
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Banners Showcase Cards */}
      {!isCollapsed && (
        <div className="mt-5 space-y-4 relative z-10">
          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory scrollbar-none -mx-5 px-5 md:mx-0 md:px-0 pb-1 *:shrink-0 *:w-[86%] *:snap-center md:*:w-auto">
            {/* Character Banner 1 */}
            {schedule.characterBanners[0] && (
              <CharacterBannerCard
                character={schedule.characterBanners[0]}
                bannerIndex={1}
                isActiveSelection={selectedBanner === 'character'}
                onTrack={() => {
                  onSelectBanner('character');
                  showToast(`Selected Character Banner pity for ${schedule.characterBanners[0].name}`);
                }}
              />
            )}

            {/* Character Banner 2 */}
            {schedule.characterBanners[1] && (
              <CharacterBannerCard
                character={schedule.characterBanners[1]}
                bannerIndex={2}
                isActiveSelection={selectedBanner === 'character'}
                onTrack={() => {
                  onSelectBanner('character');
                  showToast(`Selected Character Banner pity for ${schedule.characterBanners[1].name}`);
                }}
              />
            )}

            {/* Weapon Banner */}
            <WeaponBannerCard
              weaponBanner={schedule.weaponBanner}
              isActiveSelection={selectedBanner === 'weapon'}
              onTrack={() => {
                onSelectBanner('weapon');
                showToast('Selected Weapon Banner Epitome Invocation pity');
              }}
            />
          </div>

          {/* Clean footer note */}
          <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400 px-1 border-t border-white/5">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>
                Click <strong className="text-slate-200 font-semibold">&ldquo;Track Pity&rdquo;</strong> to synchronize guaranteed wish calculations with the active banner pool.
              </span>
            </span>
            <button
              onClick={() => loadBanners(true)}
              disabled={isRefreshing}
              className="text-[11px] font-semibold text-amber-400/90 hover:text-amber-300 flex items-center gap-1.5 cursor-pointer transition-colors self-start sm:self-auto"
            >
              <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Verify Schedule</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

interface CharacterCardProps {
  character: FeaturedCharacter;
  bannerIndex: number;
  isActiveSelection: boolean;
  onTrack: () => void;
}

const CharacterBannerCard: React.FC<CharacterCardProps> = ({
  character,
  bannerIndex,
  isActiveSelection,
  onTrack,
}) => {
  const elementStyle = ELEMENT_COLORS[character.element] || ELEMENT_COLORS.none;
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const wikiFallback =
    VERIFIED_WIKI_URLS[`splash:${character.name.toLowerCase()}`] ||
    character.splashUrl ||
    character.cardUrl ||
    '';

  const [currentSplash, setCurrentSplash] = useState<string>(
    character.splashUrl || wikiFallback
  );

  useEffect(() => {
    const primary = character.splashUrl || wikiFallback;
    setCurrentSplash(primary);
    setImageError(false);
    setImageLoaded(false);
    if (!primary) {
      resolveWikiImageDynamic(character.name, 'splash').then((resolved) => {
        if (resolved) setCurrentSplash(resolved);
      });
    }
  }, [character.name, character.splashUrl, wikiFallback]);

  const handleImageError = async () => {
    if (wikiFallback && currentSplash !== wikiFallback) {
      setCurrentSplash(wikiFallback);
      return;
    }
    const dynamicUrl = await resolveWikiImageDynamic(character.name, 'splash');
    if (dynamicUrl && currentSplash !== dynamicUrl) {
      setCurrentSplash(dynamicUrl);
      return;
    }
    setImageError(true);
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 flex flex-col justify-between p-5 min-h-[280px] ${
        isActiveSelection
          ? 'bg-[#12192e] border-amber-500/60 shadow-xl shadow-amber-500/10 ring-1 ring-amber-500/30'
          : 'bg-[#0c1020]/90 border-white/5 hover:border-white/15 hover:bg-[#10162a]'
      }`}
    >
      {/* Character Cutout Graphic on Right with Seamless Fade */}
      {!imageError && currentSplash && (
        <div className="absolute top-0 right-0 bottom-0 w-[54%] sm:w-[58%] pointer-events-none select-none overflow-hidden">
          {/* Ambient Elemental Aura Glow */}
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full blur-3xl opacity-35"
            style={{ backgroundColor: elementStyle.primary }}
          />

          {/* Seamless Gradient Blend Overlays */}
          <div
            className={`absolute inset-0 z-10 pointer-events-none ${
              isActiveSelection
                ? 'bg-gradient-to-r from-[#12192e] via-[#12192e]/85 via-25% to-transparent'
                : 'bg-gradient-to-r from-[#0c1020] via-[#0c1020]/85 via-25% to-transparent'
            }`}
          />
          <div
            className={`absolute inset-0 z-10 pointer-events-none ${
              isActiveSelection
                ? 'bg-gradient-to-t from-[#12192e] to-transparent to-20%'
                : 'bg-gradient-to-t from-[#0c1020] to-transparent to-20%'
            }`}
          />

          <img
            src={currentSplash}
            alt={character.name}
            referrerPolicy="no-referrer"
            onLoad={() => setImageLoaded(true)}
            onError={handleImageError}
            className={`w-full h-full object-contain object-right transition-all duration-500 transform ${
              imageLoaded
                ? 'opacity-95 group-hover:opacity-100 scale-100 group-hover:scale-105'
                : 'opacity-0 scale-95'
            }`}
          />
        </div>
      )}

      {/* Foreground Information */}
      <div className="relative z-20 max-w-[58%] flex flex-col justify-between h-full">
        <div>
          {/* Tag & Rarity */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
              Character Wish {bannerIndex}
            </span>
            <span className="text-amber-400 text-xs font-black tracking-widest drop-shadow-[0_1px_4px_rgba(251,191,36,0.4)]">
              ★★★★★
            </span>
          </div>

          {/* Character Name & Title */}
          <div>
            <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-1.5 drop-shadow-sm font-['Plus_Jakarta_Sans']">
              <span>{character.name}</span>
              <span
                className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase font-mono shadow-xs"
                style={{
                  backgroundColor: elementStyle.bg,
                  color: elementStyle.primary,
                  border: `1px solid ${elementStyle.border}`,
                }}
              >
                {character.element}
              </span>
            </h3>
            <div className="text-xs text-amber-300/90 italic font-medium mt-0.5">
              &ldquo;{character.title}&rdquo;
            </div>
            <div className="mt-1 text-[11px] text-slate-400 font-mono">
              5★ · {character.weaponType}
            </div>
          </div>

          {/* Rate-up 4-Stars */}
          <div className="mt-3.5 pt-2.5 border-t border-white/5">
            <div className="text-[10px] font-semibold tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
              <span className="text-purple-400 font-bold">★★★★</span>
              <span>Rate-Up:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {character.featured4Stars.map((fourStar) => {
                const verifiedIcon = VERIFIED_WIKI_URLS[`icon:${fourStar.name.toLowerCase()}`];
                return (
                  <span
                    key={fourStar.name}
                    className="px-2 py-0.5 rounded-lg text-xs font-medium bg-black/50 text-slate-200 border border-white/10 flex items-center gap-1.5 shadow-xs"
                  >
                    {fourStar.iconUrl || verifiedIcon ? (
                      <img
                        src={fourStar.iconUrl || verifiedIcon}
                        alt={fourStar.name}
                        referrerPolicy="no-referrer"
                        onError={async (e) => {
                          const imgEl = e.currentTarget;
                          if (verifiedIcon && imgEl.src !== verifiedIcon) {
                            imgEl.src = verifiedIcon;
                            return;
                          }
                          const resolved = await resolveWikiImageDynamic(fourStar.name, 'icon');
                          if (resolved && imgEl.src !== resolved) {
                            imgEl.src = resolved;
                          } else {
                            imgEl.style.display = 'none';
                          }
                        }}
                        className="w-4 h-4 rounded-full object-cover border border-slate-600 shrink-0"
                      />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                    )}
                    <span>{fourStar.name}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Action Button: Track Pity */}
      <button
        onClick={onTrack}
        className="mt-4 relative z-20 w-full py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 text-xs font-bold transition-all flex items-center justify-center gap-2 group cursor-pointer shadow-xs hover:border-amber-400/50"
      >
        <Target className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
        <span>Track Pity for {character.name}</span>
        <ArrowRight className="w-3.5 h-3.5 text-amber-400/70 group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
};

interface WeaponCardProps {
  weaponBanner: FeaturedWeaponBanner;
  isActiveSelection: boolean;
  onTrack: () => void;
}

const WeaponBannerCard: React.FC<WeaponCardProps> = ({
  weaponBanner,
  isActiveSelection,
  onTrack,
}) => {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 flex flex-col justify-between p-5 min-h-[280px] md:col-span-2 lg:col-span-1 ${
        isActiveSelection
          ? 'bg-[#12192e] border-amber-500/60 shadow-xl shadow-amber-500/10 ring-1 ring-amber-500/30'
          : 'bg-[#0c1020]/90 border-white/5 hover:border-white/15 hover:bg-[#10162a]'
      }`}
    >
      {/* Ambient background glows */}
      <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />

      {/* Header Info */}
      <div className="relative z-20">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5">
            <Sword className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[10px] font-bold tracking-wider uppercase text-purple-400">
              Epitome Invocation
            </span>
          </div>
          <span className="text-amber-400 text-xs font-black tracking-widest drop-shadow-[0_1px_4px_rgba(251,191,36,0.4)]">
            ★★★★★
          </span>
        </div>

        <div className="flex items-baseline justify-between">
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight font-['Plus_Jakarta_Sans']">
            5★ Signature Weapons
          </h3>
          <span className="text-[10px] font-mono text-amber-400/80 font-medium">
            Fate Points (0/1)
          </span>
        </div>

        {/* Dual Centered Showcase Cards for the two 5★ Signature Weapons */}
        <div className="grid grid-cols-2 gap-2.5 mt-3">
          {weaponBanner.featured5Stars.map((w, idx) => {
            const isFirst = idx === 0;
            const wikiUrl = VERIFIED_WIKI_URLS[`weapon:${w.name.toLowerCase()}`] || '';
            const weaponSrc = w.iconUrl || wikiUrl;

            return (
              <div
                key={w.name}
                className={`relative rounded-xl p-2.5 sm:p-3 border flex flex-col items-center text-center transition-all duration-300 group/card ${
                  isFirst
                    ? 'bg-gradient-to-b from-purple-950/25 via-[#0d1222]/80 to-[#0d1222] border-purple-500/25 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10'
                    : 'bg-gradient-to-b from-sky-950/25 via-[#0d1222]/80 to-[#0d1222] border-sky-500/25 hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/10'
                }`}
              >
                {/* Weapon Aura Glow */}
                <div
                  className={`absolute inset-0 rounded-xl blur-xl opacity-20 pointer-events-none transition-opacity group-hover/card:opacity-40 ${
                    isFirst ? 'bg-purple-500' : 'bg-sky-500'
                  }`}
                />

                {/* Centered Weapon Art */}
                <div className="w-20 h-20 sm:w-22 sm:h-22 flex items-center justify-center my-1 relative z-10">
                  {weaponSrc ? (
                    <img
                      src={weaponSrc}
                      alt={w.name}
                      referrerPolicy="no-referrer"
                      onError={async (e) => {
                        const imgEl = e.currentTarget;
                        if (wikiUrl && imgEl.src !== wikiUrl) {
                          imgEl.src = wikiUrl;
                          return;
                        }
                        const resolved = await resolveWikiImageDynamic(w.name, 'weapon');
                        if (resolved && imgEl.src !== resolved) {
                          imgEl.src = resolved;
                        }
                      }}
                      className="w-full h-full object-contain filter transition-transform duration-300 group-hover/card:scale-110 drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]"
                    />
                  ) : (
                    <Sword className="w-8 h-8 text-amber-400/50" />
                  )}
                </div>

                {/* Weapon Title & Signature Tag */}
                <div className="relative z-10 w-full mt-1 flex-1 flex flex-col justify-between">
                  <div
                    title={w.name}
                    className="font-extrabold text-[11px] sm:text-xs text-white leading-snug break-words text-balance min-h-[2.1rem] flex items-center justify-center px-0.5 drop-shadow-xs"
                  >
                    {w.name}
                  </div>
                  <div className="mt-0.5">
                    <div
                      className={`text-[10px] font-semibold font-mono leading-tight break-words ${
                        isFirst ? 'text-purple-300' : 'text-sky-300'
                      }`}
                    >
                      {w.signatureFor}&apos;s Signature
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                      5★ · {w.weaponType}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Featured 4-Star Weapons */}
        <div className="mt-3 pt-2.5 border-t border-white/5">
          <div className="text-[10px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1">
            <span className="text-purple-400 font-bold">★★★★</span>
            <span>Rate-Up Weapons:</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {weaponBanner.featured4Stars.slice(0, 5).map((wItem) => (
              <span
                key={wItem.name}
                className="px-1.5 py-0.5 rounded-lg text-[10px] font-medium bg-black/40 text-slate-300 border border-white/5 flex items-center gap-1 hover:border-white/15 transition-colors"
              >
                {wItem.iconUrl && (
                  <img
                    src={wItem.iconUrl}
                    alt={wItem.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = 'none';
                    }}
                    className="w-3.5 h-3.5 rounded object-cover"
                  />
                )}
                <span>{wItem.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action Button: Track Weapon Banner Pity */}
      <button
        onClick={onTrack}
        className="mt-4 relative z-20 w-full py-2 px-3 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 border border-purple-500/35 text-xs font-bold transition-all flex items-center justify-center gap-2 group cursor-pointer shadow-xs hover:border-purple-400/50"
      >
        <Sword className="w-3.5 h-3.5 text-purple-400 group-hover:scale-110 transition-transform" />
        <span>Track Weapon Banner Pity</span>
        <ArrowRight className="w-3.5 h-3.5 text-purple-400/70 group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
};
