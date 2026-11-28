import React from 'react';
import {
  Sparkles,
  Coins,
  Compass,
  History,
  Dices,
  Download,
  LogIn,
  LogOut,
  Edit3,
  Settings,
  ArrowUpRight,
} from 'lucide-react';
import { UserWallet } from '../services/storageService.ts';
import { UpdateCheckResult, CURRENT_VERSION } from '../services/updateService.ts';
import { getActiveBannersForDate } from '../data/bannerData.ts';

interface HeaderProps {
  activeTab: 'banners' | 'history' | 'primogems' | 'import' | 'chat';
  setActiveTab: (tab: 'banners' | 'history' | 'primogems' | 'import' | 'chat') => void;
  wallet: UserWallet;
  onOpenWallet: () => void;
  user: any;
  onLogin: () => void;
  onLogout: () => void;
  onOpenSettings: () => void;
  updateInfo?: UpdateCheckResult | null;
  onOpenUpdateModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  wallet,
  onOpenWallet,
  user,
  onLogin,
  onLogout,
  onOpenSettings,
  updateInfo,
  onOpenUpdateModal,
}) => {
  const totalIntertwinedEquivalent =
    Math.floor(wallet.primogems / 160) + wallet.intertwinedFates;

  const tabs: {
    id: 'banners' | 'history' | 'primogems' | 'import' | 'chat';
    label: string;
    icon: React.ReactNode;
    shortcut: string;
    badge?: React.ReactNode;
  }[] = [
    {
      id: 'banners',
      label: 'Banners',
      icon: <Compass className="w-4 h-4" />,
      shortcut: '1',
    },
    {
      id: 'history',
      label: '5★ History',
      icon: <History className="w-4 h-4" />,
      shortcut: '2',
    },
    {
      id: 'primogems',
      label: 'Primogems',
      icon: <Coins className="w-4 h-4" />,
      shortcut: '3',
    },
    {
      id: 'import',
      label: 'Import',
      icon: <Download className="w-4 h-4" />,
      shortcut: '4',
    },
    {
      id: 'chat',
      label: 'Simulator',
      icon: <Dices className="w-4 h-4" />,
      shortcut: '5',
    },
  ];

  return (
    <header className="sticky top-0 z-40 acrylic-header transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[3.75rem] sm:min-h-[4.25rem] py-2 gap-2 sm:gap-3">
          {/* Zone 1: Brand & Version */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 xl:shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 p-px shadow-lg shadow-amber-500/15 flex items-center justify-center shrink-0 group">
              <div className="w-full h-full bg-[#090d1a] rounded-[11px] flex items-center justify-center transition-transform group-hover:scale-105">
                <Sparkles className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap min-w-0">
                <span className="font-extrabold text-sm sm:text-lg tracking-tight text-white truncate font-['Plus_Jakarta_Sans'] leading-tight">
                  Paimon&apos;s Ledger
                </span>
                <span className="hidden md:inline text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  v{getActiveBannersForDate().version}
                </span>
                <button
                  type="button"
                  onClick={onOpenUpdateModal}
                  title="Click to check for app updates"
                  className="hidden sm:inline text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition cursor-pointer"
                >
                  v{CURRENT_VERSION}
                </button>
                {updateInfo?.hasUpdate && (
                  <button
                    type="button"
                    onClick={onOpenUpdateModal}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-mono text-[10px] font-bold transition cursor-pointer shadow-sm animate-pulse"
                    title={`New version v${updateInfo.latestVersion} available! Click to update`}
                  >
                    <span>Update v{updateInfo.latestVersion}</span>
                    <ArrowUpRight className="w-3 h-3 text-amber-400" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5 whitespace-nowrap leading-none min-w-0 overflow-hidden">
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>{user ? 'Cloud Synced' : 'Offline Ready'}</span>
                </span>
                <span className="text-slate-600 hidden md:inline">·</span>
                <span className="text-slate-500 hidden md:inline truncate">Genshin Companion</span>
              </div>
            </div>
          </div>

          {/* Zone 2: Navigation Links (Desktop) */}
          <nav aria-label="Main" className="hidden xl:flex items-center gap-1 p-1 bg-[#070a14]/80 rounded-xl border border-white/5 shadow-inner shrink-0">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  title={`${tab.label} (${tab.shortcut})`}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer relative border ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-300 shadow-sm border-amber-500/30'
                      : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.badge}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Traveler Stash & Profile */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Traveler Stash Trigger */}
            <button
              type="button"
              onClick={onOpenWallet}
              title="Click to edit Primogems & Fates (Shortcut: Ctrl + E)"
              aria-label={`Wallet: ${wallet.primogems} Primogems, ${wallet.intertwinedFates} Intertwined Fates. Edit`}
              className="flex items-center gap-1.5 sm:gap-2 bg-[#0d1222]/90 hover:bg-[#131b32] transition-colors px-2 sm:px-2.5 py-1.5 rounded-xl border border-white/10 shadow-sm cursor-pointer group"
            >
              {/* Primogems */}
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center text-[9px] font-black text-white shadow-xs">
                  ✦
                </div>
                <span className="text-xs font-bold text-sky-200 font-mono tabular-nums">
                  {wallet.primogems.toLocaleString()}
                </span>
              </div>

              {/* Intertwined Fates */}
              <div className="flex items-center gap-1.5 pl-1 border-l border-white/10">
                <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-pink-400 to-purple-500 flex items-center justify-center text-[8px] font-black text-white shadow-xs">
                  ★
                </div>
                <span className="text-xs font-bold text-pink-200 font-mono tabular-nums">
                  {wallet.intertwinedFates}
                </span>
              </div>

              {/* Total Wishes Equivalent */}
              <div className="hidden md:flex items-center gap-1 text-[11px] text-amber-300 font-medium pl-1 border-l border-white/10">
                <span className="text-slate-400 text-[10px]">Total:</span>
                <span className="font-extrabold font-mono text-amber-300 tabular-nums">
                  {totalIntertwinedEquivalent}
                </span>
              </div>

              <Edit3 className="hidden sm:block w-3 h-3 text-slate-500 group-hover:text-amber-300 transition-colors ml-0.5" />
            </button>

            {/* User Auth */}
            {user ? (
              <div className="flex items-center gap-2 bg-[#0d1222]/90 pl-1.5 pr-2 py-1 rounded-xl border border-white/10">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Traveler'}
                    className="w-5 h-5 rounded-full border border-amber-400/50"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold flex items-center justify-center border border-amber-500/40">
                    {(user.displayName || user.email || 'T')[0].toUpperCase()}
                  </div>
                )}
                <span className="text-xs font-medium text-slate-200 hidden xl:inline max-w-[90px] truncate">
                  {user.displayName || 'Traveler'}
                </span>
                <button
                  onClick={onLogout}
                  title="Sign Out"
                  className="p-1 text-slate-400 hover:text-red-400 rounded transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onLogin}
                title="Sign In with Google to sync across devices"
                className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sync</span>
              </button>
            )}

            {/* Settings button */}
            <button
              onClick={onOpenSettings}
              title="Display & Scaling Settings (Ctrl + ,)"
              className="p-1.5 sm:p-2 rounded-xl bg-[#0d1222]/90 hover:bg-[#131b32] text-slate-400 hover:text-amber-300 border border-white/10 transition cursor-pointer flex items-center justify-center group"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4 transition-transform group-hover:rotate-45" />
            </button>
          </div>
        </div>

        {/* Navigation Bar for Tablets & Small Laptops */}
        <nav aria-label="Main" className="hidden sm:flex xl:hidden items-center gap-1.5 overflow-x-auto py-2 scrollbar-none border-t border-white/5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
