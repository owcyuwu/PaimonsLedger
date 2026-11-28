import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, googleProvider, signInWithPopup, signOut } from './lib/firebase.ts';
import {
  WishItem,
  PrimogemEntry,
  BannerType,
  generateDemoWishes,
  generateDemoPrimogemLogs,
} from './data/genshinData.ts';
import {
  fetchUserData,
  saveWish,
  saveWishesBatch,
  deleteWish,
  savePrimogemLog,
  savePrimogemLogsBatch,
  replacePrimogemLogs,
  deletePrimogemLog,
  saveWallet,
  clearAllUserData,
  UserWallet,
  ZERO_WALLET,
  getMigratedLocalUserData,
} from './services/storageService.ts';
import {
  calculateBannerPity,
  calculateGlobalStats,
  reconcileAndMergeWishes,
  WishReconcileResult,
} from './utils/pityCalculator.ts';
import { Header } from './components/Header.tsx';
import { BannerPityCard } from './components/BannerPityCard.tsx';
// Heavier tabs are code-split so the first screen loads faster; they are
// prefetched in the background right after startup so switching stays instant.
const loadHistory = () => import('./components/FiveStarHistory.tsx');
const loadPrimogems = () => import('./components/PrimogemTracker.tsx');
const loadImport = () => import('./components/WishImportModal.tsx');
const loadSimulator = () => import('./components/WishSimulator.tsx');
const FiveStarHistory = lazy(() => loadHistory().then((m) => ({ default: m.FiveStarHistory })));
const PrimogemTracker = lazy(() => loadPrimogems().then((m) => ({ default: m.PrimogemTracker })));
const WishImportModal = lazy(() => loadImport().then((m) => ({ default: m.WishImportModal })));
const WishSimulator = lazy(() => loadSimulator().then((m) => ({ default: m.WishSimulator })));

const TabFallback = () => (
  <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-24 rounded-2xl bg-white/[0.04] border border-white/5" />
      ))}
    </div>
    <div className="h-72 rounded-3xl bg-white/[0.04] border border-white/5" />
  </div>
);
import { WalletModal } from './components/WalletModal.tsx';
import { SettingsModal, DisplaySettings, DEFAULT_SETTINGS } from './components/SettingsModal.tsx';
import { UpdateModal } from './components/UpdateModal.tsx';
import { checkForUpdates, UpdateCheckResult } from './services/updateService.ts';
import { Sparkles, Compass, Monitor, History, Coins, Download, Dices } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'banners' | 'history' | 'primogems' | 'import' | 'chat'>(() => {
    try {
      const tabParam = new URLSearchParams(window.location.search).get('tab');
      if (tabParam && ['banners', 'history', 'primogems', 'import', 'chat'].includes(tabParam)) {
        return tabParam as any;
      }
    } catch (e) {}
    return 'banners';
  });
  const [selectedBanner, setSelectedBanner] = useState<BannerType>('character');
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateCheckResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Warm up the code-split tabs once the first screen has rendered
  useEffect(() => {
    const warm = () => {
      loadHistory();
      loadPrimogems();
      loadImport();
      loadSimulator();
    };
    const w = window as any;
    const id = w.requestIdleCallback ? w.requestIdleCallback(warm, { timeout: 2500 }) : setTimeout(warm, 1200);
    return () => (w.cancelIdleCallback ? w.cancelIdleCallback(id) : clearTimeout(id));
  }, []);

  // Scroll back to top when switching tabs so each page starts at its header
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeTab]);

  // Background update check on app launch
  useEffect(() => {
    checkForUpdates(false)
      .then((res) => {
        setUpdateInfo(res);
      })
      .catch(() => {});
  }, []);

  const handleCheckForUpdatesManual = async () => {
    setIsCheckingUpdate(true);
    try {
      const res = await checkForUpdates(true);
      setUpdateInfo(res);
      setIsUpdateModalOpen(true);
    } catch (e) {
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  // Display Settings & Zoom Feedback
  const [zoomToast, setZoomToast] = useState<number | null>(null);
  const zoomToastTimeoutRef = React.useRef<any>(null);

  const triggerZoomToast = (scale: number) => {
    setZoomToast(scale);
    if (zoomToastTimeoutRef.current) clearTimeout(zoomToastTimeoutRef.current);
    zoomToastTimeoutRef.current = setTimeout(() => {
      setZoomToast(null);
    }, 1200);
  };

  const [settings, setSettings] = useState<DisplaySettings>(() => {
    try {
      const saved = localStorage.getItem('genshin_settings_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse saved settings:', e);
    }
    return DEFAULT_SETTINGS;
  });

  const handleUpdateSettings = (newSettings: DisplaySettings) => {
    if (newSettings.uiScale !== settings.uiScale) {
      triggerZoomToast(newSettings.uiScale);
    }
    setSettings(newSettings);
    try {
      localStorage.setItem('genshin_settings_v1', JSON.stringify(newSettings));
    } catch (e) {
      console.warn('Failed to save settings:', e);
    }
  };

  // Core State
  const [wishes, setWishes] = useState<WishItem[]>(() => {
    try {
      return getMigratedLocalUserData().wishes;
    } catch (e) {
      return [];
    }
  });
  const [primogemLogs, setPrimogemLogs] = useState<PrimogemEntry[]>(() => {
    try {
      return getMigratedLocalUserData().primogemLogs;
    } catch (e) {
      return [];
    }
  });
  const [wallet, setWallet] = useState<UserWallet>(() => {
    try {
      return getMigratedLocalUserData().wallet;
    } catch (e) {
      return ZERO_WALLET;
    }
  });

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsLoading(true);
      try {
        const data = await fetchUserData(currentUser?.uid);
        setWishes(data.wishes);
        setPrimogemLogs(data.primogemLogs);
        setWallet(data.wallet);
      } catch (err) {
        console.error('Error loading user data:', err);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Compute banner summaries
  const summaries = useMemo(() => {
    return {
      character: calculateBannerPity(wishes, 'character'),
      weapon: calculateBannerPity(wishes, 'weapon'),
      standard: calculateBannerPity(wishes, 'standard'),
      chronicled: calculateBannerPity(wishes, 'chronicled'),
    };
  }, [wishes]);

  // Compute global stats across all banners
  const globalStats = useMemo(() => {
    return calculateGlobalStats(wishes);
  }, [wishes]);

  // Desktop Windows Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
        if (e.key === 'Escape') {
          (document.activeElement as HTMLElement).blur();
        }
        return;
      }

      // Zoom In: Ctrl + = or Ctrl + + or NumpadAdd
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === '=' || e.key === '+' || e.code === 'Equal' || e.code === 'NumpadAdd')
      ) {
        e.preventDefault();
        setSettings((prev) => {
          const nextScale = Math.min(1.4, Number((prev.uiScale + 0.05).toFixed(2)));
          const updated = { ...prev, uiScale: nextScale };
          try {
            localStorage.setItem('genshin_settings_v1', JSON.stringify(updated));
          } catch (err) {}
          triggerZoomToast(nextScale);
          return updated;
        });
        return;
      }

      // Zoom Out: Ctrl + - or Ctrl + _ or NumpadSubtract
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === '-' || e.key === '_' || e.code === 'Minus' || e.code === 'NumpadSubtract')
      ) {
        e.preventDefault();
        setSettings((prev) => {
          const nextScale = Math.max(0.75, Number((prev.uiScale - 0.05).toFixed(2)));
          const updated = { ...prev, uiScale: nextScale };
          try {
            localStorage.setItem('genshin_settings_v1', JSON.stringify(updated));
          } catch (err) {}
          triggerZoomToast(nextScale);
          return updated;
        });
        return;
      }

      // Zoom Reset: Ctrl + 0 or Numpad0
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === '0' || e.code === 'Digit0' || e.code === 'Numpad0')
      ) {
        e.preventDefault();
        setSettings((prev) => {
          const updated = { ...prev, uiScale: 1.0 };
          try {
            localStorage.setItem('genshin_settings_v1', JSON.stringify(updated));
          } catch (err) {}
          triggerZoomToast(1.0);
          return updated;
        });
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        setIsSettingsOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setIsWalletOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsWalletOpen(false);
        setIsSettingsOpen(false);
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        // Tab shortcuts 1-5: ONLY when no modifiers are active
        if (e.key === '1' || e.code === 'Digit1') {
          setActiveTab('banners');
        } else if (e.key === '2' || e.code === 'Digit2') {
          setActiveTab('history');
        } else if (e.key === '3' || e.code === 'Digit3') {
          setActiveTab('primogems');
        } else if (e.key === '4' || e.code === 'Digit4') {
          setActiveTab('import');
        } else if (e.key === '5' || e.code === 'Digit5') {
          setActiveTab('chat');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Authentication Handlers
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error('Google Sign-in failed:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error('Sign-out failed:', err);
    }
  };

  // Wish Actions
  const handleAddQuickWish = (banner: BannerType, rarity: 3 | 4 | 5, name?: string) => {
    const defaultName =
      rarity === 5
        ? name || (banner === 'character' ? 'Featured 5★ Character' : '5★ Item')
        : rarity === 4
        ? '4★ Item'
        : '3★ Item';

    const newWish: WishItem = {
      id: `wish-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      bannerType: banner,
      name: defaultName,
      itemType: rarity === 5 && name ? 'character' : banner === 'weapon' ? 'weapon' : 'character',
      rarity,
      pity: 1, // Will be computed accurately chronologically
      time: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    const updated = [...wishes, newWish];
    setWishes(updated);
    saveWish(newWish, user?.uid);
  };

  const handleDeleteWish = (wishId: string) => {
    const updated = wishes.filter((w) => w.id !== wishId);
    setWishes(updated);
    deleteWish(wishId, user?.uid);
  };

  const handleImportWishes = (
    imported: WishItem[],
    mode: 'merge' | 'replace' = 'merge'
  ): WishReconcileResult => {
    if (mode === 'replace') {
      const sorted = [...imported].sort(
        (a, b) => (new Date(a.time).getTime() || 0) - (new Date(b.time).getTime() || 0)
      );
      const counters: Record<string, number> = {
        character: 0,
        weapon: 0,
        standard: 0,
        chronicled: 0,
      };
      for (const w of sorted) {
        const b = w.bannerType || 'character';
        counters[b] = (counters[b] || 0) + 1;
        w.pity = counters[b];
        if (w.rarity === 5) counters[b] = 0;
      }
      setWishes(sorted);
      saveWishesBatch(sorted, user?.uid);
      return {
        merged: sorted,
        newCount: sorted.length,
        duplicateCount: 0,
        totalCount: sorted.length,
      };
    }

    // Default: Incremental non-destructive merge with duplicate detection
    const result = reconcileAndMergeWishes(wishes, imported);
    setWishes(result.merged);
    saveWishesBatch(result.merged, user?.uid);
    return result;
  };

  const handleResetDemoData = () => {
    const demoWishes = generateDemoWishes();
    const demoPrimos = generateDemoPrimogemLogs();
    setWishes(demoWishes);
    setPrimogemLogs(demoPrimos);
    saveWishesBatch(demoWishes, user?.uid);
    for (const p of demoPrimos) {
      savePrimogemLog(p, user?.uid);
    }
    setActiveTab('banners');
  };

  const handleResetEverythingToZero = async () => {
    setIsLoading(true);
    try {
      const fresh = await clearAllUserData(user?.uid);
      setWishes(fresh.wishes);
      setPrimogemLogs(fresh.primogemLogs);
      setWallet(fresh.wallet);
      setActiveTab('banners');
    } catch (err) {
      console.error('Failed to reset all data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Primogem Actions
  const handleAddPrimogemEntry = (entry: PrimogemEntry) => {
    const updated = [...primogemLogs, entry];
    setPrimogemLogs(updated);
    savePrimogemLog(entry, user?.uid);

    // Also update wallet primogems
    const updatedWallet = {
      ...wallet,
      primogems: wallet.primogems + entry.amount,
    };
    setWallet(updatedWallet);
    saveWallet(updatedWallet, user?.uid);
  };

  const handleAddPrimogemEntriesBatch = (entries: PrimogemEntry[]) => {
    if (entries.length === 0) return;
    const updated = [...primogemLogs, ...entries];
    setPrimogemLogs(updated);
    savePrimogemLogsBatch(entries, user?.uid);

    const totalAdded = entries.reduce((s, e) => s + e.amount, 0);
    const updatedWallet = {
      ...wallet,
      primogems: wallet.primogems + totalAdded,
    };
    setWallet(updatedWallet);
    saveWallet(updatedWallet, user?.uid);
  };

  const handleReplacePrimogemEntriesBatch = (entries: PrimogemEntry[]) => {
    setPrimogemLogs(entries);
    replacePrimogemLogs(entries, user?.uid);
  };

  const handleDeletePrimogemEntry = (id: string) => {
    const updated = primogemLogs.filter((p) => p.id !== id);
    setPrimogemLogs(updated);
    deletePrimogemLog(id, user?.uid);
  };

  const handleSaveWallet = (newWallet: UserWallet, newEntries?: PrimogemEntry[]) => {
    setWallet(newWallet);
    saveWallet(newWallet, user?.uid);

    if (newEntries && newEntries.length > 0) {
      const updated = [...primogemLogs, ...newEntries];
      setPrimogemLogs(updated);
      savePrimogemLogsBatch(newEntries, user?.uid);
    }
  };

  const handleDirectBalanceAdjustment = (newPrimos: number, newEntries?: PrimogemEntry[]) => {
    const updatedWallet = {
      ...wallet,
      primogems: newPrimos,
    };
    setWallet(updatedWallet);
    saveWallet(updatedWallet, user?.uid);

    if (newEntries && newEntries.length > 0) {
      const updated = [...primogemLogs, ...newEntries];
      setPrimogemLogs(updated);
      savePrimogemLogsBatch(newEntries, user?.uid);
    }
  };

  if (isLoading && wishes.length === 0) {
    return (
      <div className="min-h-screen bg-[#0b0e17] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 animate-spin">
          ✦
        </div>
        <p className="mt-4 text-xs font-bold text-slate-400 tracking-wider uppercase">
          Loading Paimon&apos;s Ledger...
        </p>
      </div>
    );
  }

  const fontSizeClass =
    settings.fontSize === 'small'
      ? 'text-xs'
      : settings.fontSize === 'medium'
      ? 'text-base'
      : settings.fontSize === 'large'
      ? 'text-lg'
      : 'text-sm';

  return (
    <div
      style={{ zoom: settings.uiScale }}
      className={`min-h-screen min-h-dvh bg-[#070911] text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200 relative overflow-x-clip ${fontSizeClass}`}
    >
      {/* Background Celestial Radial Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[450px] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(245,158,11,0.06),rgba(0,0,0,0))] pointer-events-none" />
        <div className="absolute top-1/3 -right-40 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.04),rgba(0,0,0,0))] pointer-events-none" />
        <div className="absolute bottom-10 -left-40 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.03),rgba(0,0,0,0))] pointer-events-none" />
      </div>

      {/* Header with auth, wallet, settings & tabs */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        wallet={wallet}
        onOpenWallet={() => setIsWalletOpen(true)}
        user={user}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onOpenSettings={() => setIsSettingsOpen(true)}
        updateInfo={updateInfo}
        onOpenUpdateModal={() => setIsUpdateModalOpen(true)}
      />

      {/* Main Content Area */}
      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-28 sm:pb-8 relative z-10 ${
          settings.expandToFitScreen ? 'flex flex-col' : ''
        }`}
      >
        <Suspense fallback={<TabFallback />}>
        <div key={activeTab} className="tab-enter">
        {activeTab === 'banners' && (
          <BannerPityCard
            summaries={summaries}
            selectedBanner={selectedBanner}
            setSelectedBanner={setSelectedBanner}
            wallet={wallet}
            wishes={wishes}
            settings={settings}
            onAddQuickWish={handleAddQuickWish}
            onViewHistory={() => setActiveTab('history')}
          />
        )}

        {activeTab === 'history' && (
          <FiveStarHistory
            summaries={summaries}
            globalStats={globalStats}
            wishes={wishes}
            onDeleteWish={handleDeleteWish}
          />
        )}

        {activeTab === 'primogems' && (
          <PrimogemTracker
            entries={primogemLogs}
            wallet={wallet}
            characterSummary={summaries.character}
            onAddEntry={handleAddPrimogemEntry}
            onAddEntriesBatch={handleAddPrimogemEntriesBatch}
            onReplaceEntriesBatch={handleReplacePrimogemEntriesBatch}
            onUpdateWalletPrimos={handleDirectBalanceAdjustment}
            onDeleteEntry={handleDeletePrimogemEntry}
          />
        )}

        {activeTab === 'import' && (
          <WishImportModal
            onImportWishes={handleImportWishes}
            onResetDemoData={handleResetDemoData}
            onResetEverythingToZero={handleResetEverythingToZero}
            currentWishes={wishes}
          />
        )}

        {activeTab === 'chat' && (
          <WishSimulator summaries={summaries} wallet={wallet} />
        )}
        </div>
        </Suspense>
      </main>

      {/* Wallet / Goal Modal */}
      <WalletModal
        isOpen={isWalletOpen}
        onClose={() => setIsWalletOpen(false)}
        wallet={wallet}
        onSave={handleSaveWallet}
        onResetEverythingToZero={handleResetEverythingToZero}
      />

      {/* Display & Screen Scaling Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        updateInfo={updateInfo}
        onCheckForUpdates={handleCheckForUpdatesManual}
        isCheckingUpdate={isCheckingUpdate}
        onOpenUpdateCenter={() => {
          setIsSettingsOpen(false);
          setIsUpdateModalOpen(true);
        }}
      />

      {/* App Update Center Modal */}
      <UpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        updateInfo={updateInfo}
        isChecking={isCheckingUpdate}
        onCheckAgain={handleCheckForUpdatesManual}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-white/5 py-4 text-center text-xs text-slate-500 bg-[#070912]/90 relative z-10 hidden sm:block">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold text-slate-300">Paimon&apos;s Ledger</span>
            <span className="text-slate-600">·</span>
            <span>Genshin Impact Wish & Pity Engine</span>
          </div>
          <div className="text-[11px] text-slate-500 font-mono">
            Windows & Android Universal Edition
          </div>
        </div>
      </footer>

      {/* Mobile Native Android Bottom Navigation Bar */}
      <nav
        aria-label="Main"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090d1a]/90 backdrop-blur-xl border-t border-white/10 grid grid-cols-5 px-1 pt-1.5 safe-area-bottom shadow-[0_-8px_30px_rgba(0,0,0,0.45)]"
      >
        {[
          { id: 'banners', label: 'Banners', icon: <Compass className="w-5 h-5" /> },
          { id: 'history', label: '5★ History', icon: <History className="w-5 h-5" /> },
          { id: 'primogems', label: 'Primos', icon: <Coins className="w-5 h-5" /> },
          { id: 'import', label: 'Import', icon: <Download className="w-5 h-5" /> },
          { id: 'chat', label: 'Simulator', icon: <Dices className="w-5 h-5" /> },
        ].map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[52px] rounded-xl transition-colors cursor-pointer active:scale-95 ${
                isActive ? 'text-amber-300 font-bold' : 'text-slate-400 active:text-slate-200'
              }`}
            >
              <span
                className={`absolute -top-1.5 h-0.5 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)] transition-all duration-300 ${
                  isActive ? 'w-8 opacity-100' : 'w-0 opacity-0'
                }`}
              />
              <div
                className={`px-3 py-1 rounded-full transition-colors duration-200 ${
                  isActive ? 'bg-amber-500/20 text-amber-300' : ''
                }`}
              >
                {item.icon}
              </div>
              <span className="text-[10px] mt-0.5 leading-none whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* On-Screen Zoom HUD Indicator */}
      {zoomToast !== null && (
        <div className="fixed top-20 right-6 z-50 bg-[#0f152a]/95 border border-amber-500/60 shadow-2xl shadow-amber-500/10 rounded-2xl px-4 py-2 flex items-center gap-2.5 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150 ring-1 ring-amber-400/20">
          <Monitor className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-white">Scale:</span>
          <span className="text-xs font-mono font-black text-amber-300 tabular-nums">
            {Math.round(zoomToast * 100)}%
          </span>
        </div>
      )}
    </div>
  );
}
