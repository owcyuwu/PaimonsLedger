import React, { useState, useEffect } from 'react';
import {
  Coins,
  Calendar,
  Sparkles,
  TrendingUp,
  Target,
  Plus,
  Trash2,
  X,
  FileSpreadsheet,
  Edit3,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react';
import { PrimogemEntry, SOURCE_LABELS } from '../data/genshinData.ts';
import { calculatePrimogemStats, calculateGoalProgress } from '../utils/primogemCalculator.ts';
import { BannerPitySummary } from '../utils/pityCalculator.ts';
import { UserWallet } from '../services/storageService.ts';
import {
  SourceMultiSelector,
  PrimogemSource,
  calculateEvenSplit,
} from './SourceMultiSelector.tsx';
import { PrimogemSpreadsheetModal } from './PrimogemSpreadsheetModal.tsx';

interface PrimogemTrackerProps {
  entries: PrimogemEntry[];
  wallet: UserWallet;
  characterSummary: BannerPitySummary;
  onAddEntry: (entry: PrimogemEntry) => void;
  onAddEntriesBatch?: (entries: PrimogemEntry[]) => void;
  onReplaceEntriesBatch?: (entries: PrimogemEntry[]) => void;
  onUpdateWalletPrimos?: (newPrimos: number, newEntries?: PrimogemEntry[]) => void;
  onDeleteEntry: (id: string) => void;
}

export const PrimogemTracker: React.FC<PrimogemTrackerProps> = ({
  entries,
  wallet,
  characterSummary,
  onAddEntry,
  onAddEntriesBatch,
  onReplaceEntriesBatch,
  onUpdateWalletPrimos,
  onDeleteEntry,
}) => {
  const stats = calculatePrimogemStats(entries);
  const todayStr = new Date().toISOString().split('T')[0];

  // Spreadsheet Hub Modal State
  const [showSpreadsheetModal, setShowSpreadsheetModal] = useState(false);

  // Manual Log Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [manualSources, setManualSources] = useState<PrimogemSource[]>(['daily_commissions']);
  const [manualSplitMode, setManualSplitMode] = useState<'even' | 'custom'>('even');
  const [manualAllocations, setManualAllocations] = useState<Record<string, number>>({});
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayStr);

  // Direct Count Adjustment Modal State
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [directCount, setDirectCount] = useState(wallet.primogems.toString());
  const [adjustSources, setAdjustSources] = useState<PrimogemSource[]>([
    'events',
    'daily_commissions',
  ]);
  const [adjustSplitMode, setAdjustSplitMode] = useState<'even' | 'custom'>('even');
  const [adjustAllocations, setAdjustAllocations] = useState<Record<string, number>>({});
  const [adjustNote, setAdjustNote] = useState('');
  const [adjustDate, setAdjustDate] = useState(todayStr);

  // Direct Daily Primogem Count Editor Modal State (for any past or current day)
  const [showDayEditorModal, setShowDayEditorModal] = useState(false);
  const [dayEditorDate, setDayEditorDate] = useState<string>(todayStr);
  const [editedDayEntries, setEditedDayEntries] = useState<PrimogemEntry[]>([]);
  const [dayTotalInput, setDayTotalInput] = useState<string>('0');
  const [dayExtraSources, setDayExtraSources] = useState<PrimogemSource[]>(['daily_commissions']);
  const [dayExtraSplitMode, setDayExtraSplitMode] = useState<'even' | 'custom'>('even');
  const [dayExtraAllocations, setDayExtraAllocations] = useState<Record<string, number>>({});
  const [dayExtraNote, setDayExtraNote] = useState<string>('');
  const [syncDayDiffWithWallet, setSyncDayDiffWithWallet] = useState<boolean>(true);

  const loadDayIntoEditor = (targetDate: string) => {
    const matching = entries
      .filter((e) => e.date === targetDate)
      .map((e) => ({ ...e }));
    const currentSum = matching.reduce((acc, e) => acc + e.amount, 0);
    setDayEditorDate(targetDate);
    setEditedDayEntries(matching);
    setDayTotalInput(currentSum.toString());
    setDayExtraSources(['daily_commissions']);
    setDayExtraSplitMode('even');
    setDayExtraAllocations({ daily_commissions: 0 });
    setDayExtraNote('');
  };

  const openDayEditor = (targetDate: string) => {
    loadDayIntoEditor(targetDate);
    setSyncDayDiffWithWallet(true);
    setShowDayEditorModal(true);
  };

  const stepEditorDate = (offsetDays: number) => {
    const current = new Date(dayEditorDate + 'T12:00:00');
    if (isNaN(current.getTime())) return;
    current.setDate(current.getDate() + offsetDays);
    const nextDateStr = current.toISOString().split('T')[0];
    loadDayIntoEditor(nextDateStr);
  };

  const originalDayTotal = entries
    .filter((e) => e.date === dayEditorDate)
    .reduce((acc, e) => acc + e.amount, 0);

  const editedEntriesSum = editedDayEntries.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
  const parsedDayTotal = Math.max(0, parseInt(dayTotalInput, 10) || 0);
  const unallocatedDayDiff = parsedDayTotal - editedEntriesSum;
  const netDayDiffFromOriginal = parsedDayTotal - originalDayTotal;

  useEffect(() => {
    if (unallocatedDayDiff > 0 && dayExtraSplitMode === 'even') {
      setDayExtraAllocations(calculateEvenSplit(unallocatedDayDiff, dayExtraSources));
    }
  }, [unallocatedDayDiff, dayExtraSources, dayExtraSplitMode]);

  const handleToggleDayExtraSource = (src: PrimogemSource) => {
    setDayExtraSources((prev) => {
      let next: PrimogemSource[];
      if (prev.includes(src)) {
        if (prev.length === 1) return prev;
        next = prev.filter((s) => s !== src);
      } else {
        next = [...prev, src];
      }
      if (dayExtraSplitMode === 'even' && unallocatedDayDiff > 0) {
        setDayExtraAllocations(calculateEvenSplit(unallocatedDayDiff, next));
      }
      return next;
    });
  };

  const handleDayExtraAllocationChange = (src: PrimogemSource, amt: number) => {
    setDayExtraAllocations((prev) => ({
      ...prev,
      [src]: Math.max(0, amt),
    }));
  };

  const handleInlineEntryAmountChange = (id: string, newAmtStr: string) => {
    const val = Math.max(0, parseInt(newAmtStr, 10) || 0);
    const updated = editedDayEntries.map((e) => (e.id === id ? { ...e, amount: val } : e));
    setEditedDayEntries(updated);
    const newSum = updated.reduce((acc, e) => acc + e.amount, 0);
    setDayTotalInput(newSum.toString());
  };

  const handleInlineEntrySourceChange = (id: string, newSource: PrimogemSource) => {
    setEditedDayEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, source: newSource } : e))
    );
  };

  const handleInlineEntryNoteChange = (id: string, newNote: string) => {
    setEditedDayEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, note: newNote } : e))
    );
  };

  const handleInlineDeleteEntry = (id: string) => {
    const updated = editedDayEntries.filter((e) => e.id !== id);
    setEditedDayEntries(updated);
    const newSum = updated.reduce((acc, e) => acc + e.amount, 0);
    setDayTotalInput(newSum.toString());
  };

  const handleApplyDiffToFirstEntry = () => {
    if (editedDayEntries.length === 0 || unallocatedDayDiff === 0) return;
    const first = editedDayEntries[0];
    const newFirstAmt = Math.max(0, first.amount + unallocatedDayDiff);
    const updated = editedDayEntries.map((e, idx) =>
      idx === 0 ? { ...e, amount: newFirstAmt } : e
    );
    setEditedDayEntries(updated);
    const newSum = updated.reduce((acc, e) => acc + e.amount, 0);
    setDayTotalInput(newSum.toString());
  };

  const handleSaveDayEditor = (e: React.FormEvent) => {
    e.preventDefault();

    let finalDayEntries: PrimogemEntry[] = editedDayEntries
      .map((item) => ({
        ...item,
        date: dayEditorDate,
        amount: Math.max(0, Number(item.amount) || 0),
        note: item.note?.trim() || undefined,
      }))
      .filter((item) => item.amount > 0);

    if (unallocatedDayDiff > 0) {
      const extraEntries: PrimogemEntry[] = dayExtraSources
        .filter((src) => (dayExtraAllocations[src] || 0) > 0)
        .map((src) => ({
          id: `primo-${Date.now()}-${src}-${Math.random().toString(36).substring(2, 7)}`,
          date: dayEditorDate,
          amount: dayExtraAllocations[src] || 0,
          source: src,
          note: dayExtraNote.trim() || `Edited daily count (${dayEditorDate})`,
        }));
      finalDayEntries = [...finalDayEntries, ...extraEntries];
    } else if (unallocatedDayDiff < 0) {
      if (parsedDayTotal <= 0) {
        finalDayEntries = [];
      } else if (finalDayEntries.length > 0 && editedEntriesSum > 0) {
        let remaining = parsedDayTotal;
        finalDayEntries = finalDayEntries
          .map((item, idx) => {
            if (idx === finalDayEntries.length - 1) {
              return { ...item, amount: Math.max(0, remaining) };
            }
            const scaled = Math.max(
              0,
              Math.round((item.amount / editedEntriesSum) * parsedDayTotal)
            );
            const allocated = Math.min(remaining, scaled);
            remaining -= allocated;
            return { ...item, amount: allocated };
          })
          .filter((item) => item.amount > 0);
      }
    }

    const finalDaySum = finalDayEntries.reduce((acc, item) => acc + item.amount, 0);
    const actualNetDiff = finalDaySum - originalDayTotal;

    const otherDaysEntries = entries.filter((item) => item.date !== dayEditorDate);
    const mergedEntries = [...otherDaysEntries, ...finalDayEntries].sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    if (onReplaceEntriesBatch) {
      onReplaceEntriesBatch(mergedEntries);
    }

    if (syncDayDiffWithWallet && actualNetDiff !== 0 && onUpdateWalletPrimos) {
      onUpdateWalletPrimos(Math.max(0, wallet.primogems + actualNetDiff));
    }

    setShowDayEditorModal(false);
  };

  useEffect(() => {
    if (showAdjustModal) {
      setDirectCount(wallet.primogems.toString());
      setAdjustSources(['events', 'daily_commissions']);
      setAdjustSplitMode('even');
      setAdjustNote('');
      setAdjustDate(new Date().toISOString().split('T')[0]);
    }
  }, [showAdjustModal, wallet.primogems]);

  const parsedManualAmount = parseInt(amount, 10) || 0;
  useEffect(() => {
    if (parsedManualAmount > 0 && manualSplitMode === 'even') {
      setManualAllocations(calculateEvenSplit(parsedManualAmount, manualSources));
    }
  }, [parsedManualAmount, manualSources, manualSplitMode]);

  const parsedDirectCount = parseInt(directCount, 10) || 0;
  const directDiff = parsedDirectCount - wallet.primogems;
  useEffect(() => {
    if (directDiff > 0 && adjustSplitMode === 'even') {
      setAdjustAllocations(calculateEvenSplit(directDiff, adjustSources));
    }
  }, [directDiff, adjustSources, adjustSplitMode]);

  const handleToggleManualSource = (src: PrimogemSource) => {
    setManualSources((prev) => {
      let next: PrimogemSource[];
      if (prev.includes(src)) {
        if (prev.length === 1) return prev;
        next = prev.filter((s) => s !== src);
      } else {
        next = [...prev, src];
      }
      if (manualSplitMode === 'even' && parsedManualAmount > 0) {
        setManualAllocations(calculateEvenSplit(parsedManualAmount, next));
      }
      return next;
    });
  };

  const handleManualAllocationChange = (src: PrimogemSource, amt: number) => {
    setManualAllocations((prev) => ({
      ...prev,
      [src]: Math.max(0, amt),
    }));
  };

  const handleToggleAdjustSource = (src: PrimogemSource) => {
    setAdjustSources((prev) => {
      let next: PrimogemSource[];
      if (prev.includes(src)) {
        if (prev.length === 1) return prev;
        next = prev.filter((s) => s !== src);
      } else {
        next = [...prev, src];
      }
      if (adjustSplitMode === 'even' && directDiff > 0) {
        setAdjustAllocations(calculateEvenSplit(directDiff, next));
      }
      return next;
    });
  };

  const handleAdjustAllocationChange = (src: PrimogemSource, amt: number) => {
    setAdjustAllocations((prev) => ({
      ...prev,
      [src]: Math.max(0, amt),
    }));
  };

  const goal = calculateGoalProgress({
    targetCharacter: wallet.targetCharacter,
    currentPity: characterSummary.currentPity,
    isGuaranteed: characterSummary.isGuaranteed,
    primogems: wallet.primogems,
    intertwinedFates: wallet.intertwinedFates,
    hasWelkin: wallet.hasWelkin,
  });

  const handleQuickAdd = (amt: number, src: PrimogemEntry['source'], defaultNote: string) => {
    const newEntry: PrimogemEntry = {
      id: `primo-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      date: new Date().toISOString().split('T')[0],
      amount: amt,
      source: src,
      note: defaultNote,
    };
    onAddEntry(newEntry);
  };

  const handleManualFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedManualAmount <= 0) return;

    const entriesToSave: PrimogemEntry[] = manualSources
      .filter((src) => (manualAllocations[src] || 0) > 0)
      .map((src) => ({
        id: `primo-${Date.now()}-${src}-${Math.random().toString(36).substring(2, 7)}`,
        date,
        amount: manualAllocations[src] || 0,
        source: src,
        note: note.trim() || undefined,
      }));

    if (entriesToSave.length === 0) return;

    if (onAddEntriesBatch) {
      onAddEntriesBatch(entriesToSave);
    } else {
      entriesToSave.forEach((entry) => onAddEntry(entry));
    }

    setAmount('');
    setNote('');
    setShowAddModal(false);
  };

  const handleAdjustFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (directDiff > 0 && adjustSources.length > 0) {
      const entriesToSave: PrimogemEntry[] = adjustSources
        .filter((src) => (adjustAllocations[src] || 0) > 0)
        .map((src) => ({
          id: `primo-${Date.now()}-${src}-${Math.random().toString(36).substring(2, 7)}`,
          date: adjustDate,
          amount: adjustAllocations[src] || 0,
          source: src,
          note: adjustNote.trim() || `Count adjusted (+${directDiff} primos)`,
        }));

      if (onUpdateWalletPrimos) {
        onUpdateWalletPrimos(parsedDirectCount, entriesToSave);
      } else if (onAddEntriesBatch) {
        onAddEntriesBatch(entriesToSave);
      }
    } else {
      if (onUpdateWalletPrimos) {
        onUpdateWalletPrimos(parsedDirectCount);
      }
    }

    setShowAdjustModal(false);
  };

  const maxDayAmount = Math.max(1, ...stats.recentDays.map((d) => d.amount));

  return (
    <div className="space-y-6">
      {/* 4 Time Period KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Today (Clickable to edit today's count) */}
        <div
          onClick={() => openDayEditor(todayStr)}
          title="Click to directly edit today's Primogem count"
          className="acrylic-card p-4 rounded-2xl relative overflow-hidden group cursor-pointer hover:border-amber-500/40 transition-all"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span className="flex items-center gap-1.5">
              <span>Earned Today</span>
              <Edit3 className="w-3 h-3 text-slate-500 group-hover:text-amber-400 transition-colors" />
            </span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black font-mono text-white tracking-tight tabular-nums">
            {stats.today.toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-300 font-medium mt-1 font-mono flex items-center justify-between">
            <span>≈ {(stats.today / 160).toFixed(1)} Wishes</span>
            <span className="text-[10px] text-amber-400/80 opacity-0 group-hover:opacity-100 transition-opacity">
              Edit Today →
            </span>
          </div>
        </div>

        {/* This Week */}
        <div className="acrylic-card p-4 rounded-2xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>This Week (7 Days)</span>
            <Calendar className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-3xl font-black font-mono text-sky-200 tracking-tight tabular-nums">
            {stats.thisWeek.toLocaleString()}
          </div>
          <div className="text-[11px] text-sky-400 font-medium mt-1 font-mono">
            ≈ {(stats.thisWeek / 160).toFixed(1)} Wishes
          </div>
        </div>

        {/* This Month */}
        <div className="acrylic-card p-4 rounded-2xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>This Month</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black font-mono text-emerald-300 tracking-tight tabular-nums">
            {stats.thisMonth.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-400 font-medium mt-1 font-mono">
            ≈ {(stats.thisMonth / 160).toFixed(1)} Wishes
          </div>
        </div>

        {/* All Time Recorded */}
        <div className="acrylic-card p-4 rounded-2xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>All Time Recorded</span>
            <Coins className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-black font-mono text-purple-200 tracking-tight tabular-nums">
            {stats.allTime.toLocaleString()}
          </div>
          <div className="text-[11px] text-purple-400 font-medium mt-1 font-mono">
            ≈ {(stats.allTime / 160).toFixed(1)} Wishes
          </div>
        </div>
      </div>

      {/* Target Goal & Saving Planner Banner */}
      <div className="acrylic-card rounded-3xl p-6 sm:p-7 border border-amber-500/25 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left flex-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300">
                <Target className="w-4 h-4" />
              </span>
              <span className="text-xs uppercase font-extrabold tracking-wider text-amber-400">
                Target 5★ Goal Planner
              </span>
            </div>

            <h3 className="text-2xl font-black text-white font-['Plus_Jakarta_Sans']">
              Target: <span className="text-amber-300">{goal.targetCharacter}</span>
            </h3>

            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              {goal.isReadyNow ? (
                <span className="text-emerald-400 font-bold">
                  🎉 You have enough wishes ({goal.currentTotalWishes} wishes) to
                  guarantee {goal.targetCharacter} right now!
                </span>
              ) : (
                <>
                  You have <strong className="text-white font-mono">{goal.currentTotalWishes}</strong> wishes.{' '}
                  You need <strong className="text-amber-300 font-mono">{goal.pullsRemainingToGuarantee} more wishes</strong> (
                  {goal.primosRemainingToGuarantee.toLocaleString()} Primogems) to guarantee{' '}
                  {goal.targetCharacter} in the worst case. Projected guarantee in approx.{' '}
                  <strong className="text-amber-400 font-mono">{goal.daysNeeded} days</strong>.
                </>
              )}
            </p>

            {/* Progress Bar */}
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 font-mono">
                <span>Saving Progress (Worst-Case Guarantee)</span>
                <span className="font-bold text-amber-300 tabular-nums">{goal.progressPercent}%</span>
              </div>
              <div className="w-full bg-black/50 rounded-full h-3 overflow-hidden border border-white/5">
                <div
                  className="bg-gradient-to-r from-amber-500 via-orange-400 to-amber-300 h-full rounded-full transition-all duration-700 shadow-sm shadow-amber-500/40"
                  style={{ width: `${goal.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons: Direct Count Adjustment, Past Day Editor & Manual Logger */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0 w-full sm:w-auto">
            {/* Primary: Direct Count Adjustment */}
            <button
              onClick={() => setShowAdjustModal(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Coins className="w-4 h-4" />
              <span>Adjust Count Directly</span>
            </button>

            {/* Edit Past / Specific Day Count */}
            <button
              onClick={() => openDayEditor(todayStr)}
              className="px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-400" />
              <span>Edit Daily Primo Count</span>
            </button>

            {/* Secondary: Manual Multi-Source Logger */}
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>+ Log Primogems</span>
            </button>

            {/* Tertiary: Spreadsheet Import & Export Hub */}
            <button
              onClick={() => setShowSpreadsheetModal(true)}
              className="px-4 py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 hover:border-sky-500/50 font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-sky-400" />
              <span>Spreadsheet Hub</span>
            </button>

            {/* Quick Presets */}
            <div className="flex gap-1.5 justify-center sm:justify-start">
              <button
                onClick={() =>
                  handleQuickAdd(60, 'daily_commissions', 'Daily Commissions (4 + Katheryne)')
                }
                title="Add 60 Primogems"
                className="px-2.5 py-1 bg-black/40 hover:bg-white/10 text-slate-300 text-[11px] rounded-lg border border-white/10 transition cursor-pointer"
              >
                +60 Daily
              </button>
              <button
                onClick={() =>
                  handleQuickAdd(90, 'welkin', 'Blessing of the Welkin Moon Daily Login')
                }
                title="Add 90 Primogems"
                className="px-2.5 py-1 bg-black/40 hover:bg-white/10 text-slate-300 text-[11px] rounded-lg border border-white/10 transition cursor-pointer"
              >
                +90 Welkin
              </button>
              <button
                onClick={() =>
                  handleQuickAdd(800, 'abyss', 'Spiral Abyss Floor 9-12 36★ Clear')
                }
                title="Add 800 Primogems"
                className="px-2.5 py-1 bg-black/40 hover:bg-white/10 text-slate-300 text-[11px] rounded-lg border border-white/10 transition cursor-pointer"
              >
                +800 Abyss
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts: Daily Bar Chart & Source Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: 14-Day Visual Income Bar Chart (Interactive: Click any day to edit!) */}
        <div className="lg:col-span-2 acrylic-card p-6 rounded-3xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
            <div>
              <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-400" />
                <span>Daily Primogems Earned (Last 14 Days)</span>
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                <Edit3 className="w-3 h-3 text-amber-400" />
                <span>Click any day bar below to directly edit that day&apos;s Primogem count</span>
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                Avg: ~{stats.dailyAverages} / day
              </span>
              <button
                type="button"
                onClick={() => openDayEditor(todayStr)}
                className="px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[11px] font-bold transition cursor-pointer flex items-center gap-1"
              >
                <Calendar className="w-3 h-3 text-amber-400" />
                <span>Pick Date to Edit</span>
              </button>
            </div>
          </div>

          <div className="h-44 flex items-end justify-between gap-1.5 pt-6 pb-2 border-b border-white/5">
            {stats.recentDays.map((day, idx) => {
              const heightPercent =
                maxDayAmount > 0 ? Math.max(10, Math.round((day.amount / maxDayAmount) * 100)) : 10;
              const dateLabel = day.date.slice(5);
              const isToday = day.date === todayStr;

              return (
                <button
                  type="button"
                  key={idx}
                  onClick={() => openDayEditor(day.date)}
                  title={`Click to edit Primogems for ${day.date} (${day.amount.toLocaleString()} Primos)`}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group relative cursor-pointer focus:outline-none"
                >
                  <div className="absolute -top-11 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none bg-[#0a0f1f] px-2.5 py-1 rounded-lg text-[10px] text-amber-300 font-mono border border-amber-500/40 whitespace-nowrap z-20 shadow-xl flex items-center gap-1">
                    <span>{day.date}: {day.amount.toLocaleString()} ✦</span>
                    <span className="text-sky-300 font-sans font-bold">(Click to edit)</span>
                  </div>

                  <div
                    className={`w-full rounded-t-lg transition-all shadow-xs relative ${
                      day.amount > 0
                        ? 'bg-gradient-to-t from-sky-600 via-sky-400 to-amber-300 group-hover:from-amber-500 group-hover:via-amber-400 group-hover:to-amber-200 group-hover:ring-2 group-hover:ring-amber-400/60'
                        : 'bg-white/10 group-hover:bg-amber-500/40 border border-dashed border-white/15 group-hover:border-amber-400/50'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />

                  <span
                    className={`text-[9px] font-mono -rotate-45 origin-center transition-colors ${
                      !isToday && (stats.recentDays.length - 1 - idx) % 2 === 1 ? 'invisible sm:visible ' : ''
                    }${
                      isToday
                        ? 'text-amber-300 font-bold'
                        : 'text-slate-400 group-hover:text-amber-300 group-hover:font-bold'
                    }`}
                  >
                    {dateLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Source Breakdown */}
        <div className="acrylic-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>Income by Source</span>
            </h4>
          </div>

          <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
            {stats.sourceBreakdown.map((src) => (
              <div key={src.source} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 truncate">{src.label}</span>
                  <span className="font-mono text-slate-400 text-[11px] tabular-nums">
                    {src.amount.toLocaleString()} ({src.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-black/50 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-amber-400 h-full rounded-full"
                    style={{ width: `${src.percentage}%` }}
                  />
                </div>
              </div>
            ))}

            {stats.sourceBreakdown.length === 0 && (
              <div className="text-xs text-slate-500 py-4 text-center">No logs recorded yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Primogem History Log Table */}
      <div className="acrylic-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
          <div>
            <h4 className="font-extrabold text-sm text-white">Recent Earnings Entries</h4>
            <span className="text-xs text-slate-400">
              Total: {entries.length} records · Click any date or edit icon to adjust that day&apos;s count
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => openDayEditor(todayStr)}
              className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 font-semibold text-xs transition cursor-pointer flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-400" />
              <span>Edit Any Day&apos;s Count</span>
            </button>
            <button
              onClick={() => setShowSpreadsheetModal(true)}
              className="px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 font-semibold text-xs transition cursor-pointer flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-sky-400" />
              <span>Spreadsheet Import / Export</span>
            </button>
          </div>
        </div>

        <div className="divide-y divide-white/5 max-h-80 overflow-y-auto">
          {entries
            .slice()
            .reverse()
            .slice(0, 30)
            .map((entry) => {
              const meta = SOURCE_LABELS[entry.source] || {
                label: entry.source,
                color: 'text-slate-400',
              };

              return (
                <div key={entry.id} className="py-2.5 flex items-center justify-between text-xs group">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => openDayEditor(entry.date)}
                      title={`Click to edit all Primogems for ${entry.date}`}
                      className="font-mono text-slate-300 hover:text-amber-300 bg-white/5 hover:bg-amber-500/15 border border-white/10 hover:border-amber-500/30 px-2 py-0.5 rounded-lg text-[11px] transition cursor-pointer shrink-0"
                    >
                      {entry.date}
                    </button>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-200">{meta.label}</div>
                      {entry.note && (
                        <div className="text-[11px] text-slate-400 break-words">{entry.note}</div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <span className="font-mono font-bold text-sky-300 tabular-nums">
                      +{entry.amount.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => openDayEditor(entry.date)}
                      title={`Edit Primogem count for ${entry.date}`}
                      className="p-1 text-slate-500 hover:text-amber-300 transition cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      title="Delete log"
                      className="p-1 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Modal 0: DIRECT DAILY PRIMOGEM COUNT EDITOR (Past or Current Day) */}
      {showDayEditorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="acrylic-card rounded-3xl p-6 border border-white/10 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white">
                    Edit Daily Primogem Count
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Click any past day or adjust the exact Primogem total if you forgot to log something
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDayEditorModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDayEditor} className="space-y-4">
              {/* Date Navigation Bar */}
              <div className="bg-black/40 p-3 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepEditorDate(-1)}
                    title="Previous Day"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <input
                    type="date"
                    value={dayEditorDate}
                    onChange={(e) => {
                      if (e.target.value) loadDayIntoEditor(e.target.value);
                    }}
                    className="px-3 py-1.5 bg-black/60 border border-amber-500/40 rounded-xl text-xs font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => stepEditorDate(1)}
                    title="Next Day"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Recent Day Pills */}
                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                  {stats.recentDays.slice(-5).map((d) => (
                    <button
                      type="button"
                      key={d.date}
                      onClick={() => loadDayIntoEditor(d.date)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-mono transition cursor-pointer border ${
                        dayEditorDate === d.date
                          ? 'bg-amber-500 text-slate-950 font-black border-amber-400'
                          : 'bg-white/5 text-slate-400 hover:text-white border-white/5'
                      }`}
                    >
                      {d.date === todayStr ? 'Today' : d.date.slice(5)} ({d.amount})
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct Total Override Input for Selected Day */}
              <div className="bg-[#0b1020] p-4 rounded-2xl border border-amber-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-amber-400" />
                    <span>Total Primogems Earned on {dayEditorDate}</span>
                  </label>
                  <span className="text-[11px] font-mono text-slate-400">
                    Previously Recorded:{' '}
                    <strong className="text-white">{originalDayTotal.toLocaleString()}</strong>
                  </span>
                </div>

                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    required
                    value={dayTotalInput}
                    onChange={(e) => setDayTotalInput(e.target.value)}
                    className="w-full pl-3.5 pr-24 py-2.5 bg-black/60 border border-white/15 rounded-xl text-base font-extrabold text-amber-300 font-mono focus:outline-none focus:border-amber-400"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-sky-400 font-bold pointer-events-none select-none">
                    ✦ Primos
                  </span>
                </div>

                {/* Quick Bump Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] text-slate-400 mr-1">Quick adjust:</span>
                  {[
                    { label: '+60 Daily', delta: 60 },
                    { label: '+90 Welkin', delta: 90 },
                    { label: '+150 Both', delta: 150 },
                    { label: '+160 (1 Wish)', delta: 160 },
                    { label: '+420 Event', delta: 420 },
                    { label: 'Reset to 0', delta: -parsedDayTotal },
                  ].map((chip) => (
                    <button
                      type="button"
                      key={chip.label}
                      onClick={() =>
                        setDayTotalInput(Math.max(0, parsedDayTotal + chip.delta).toString())
                      }
                      className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/40 text-[10px] font-mono font-semibold transition cursor-pointer"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* If Positive Unallocated Difference: Choose Source(s) or Apply to Existing Entry */}
              {unallocatedDayDiff > 0 && (
                <div className="p-4 rounded-2xl bg-black/50 border border-amber-500/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>
                        Adding{' '}
                        <strong className="text-amber-300 font-mono">
                          +{unallocatedDayDiff.toLocaleString()} Primos
                        </strong>{' '}
                        to {dayEditorDate}
                      </span>
                    </span>

                    {editedDayEntries.length > 0 && (
                      <button
                        type="button"
                        onClick={handleApplyDiffToFirstEntry}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[10px] font-bold transition cursor-pointer flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" />
                        <span>
                          Add directly to existing{' '}
                          {SOURCE_LABELS[editedDayEntries[0].source]?.label || 'entry'}
                        </span>
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Select which source(s) these missing Primogems came from:
                  </p>

                  <SourceMultiSelector
                    selectedSources={dayExtraSources}
                    onToggleSource={handleToggleDayExtraSource}
                    totalAmount={unallocatedDayDiff}
                    splitMode={dayExtraSplitMode}
                    onSplitModeChange={setDayExtraSplitMode}
                    allocations={dayExtraAllocations}
                    onAllocationChange={handleDayExtraAllocationChange}
                  />

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Note for Added Entry (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Forgot to log event / chest primos"
                      value={dayExtraNote}
                      onChange={(e) => setDayExtraNote(e.target.value)}
                      className="w-full px-3 py-1.5 bg-black/70 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}

              {/* If Negative Unallocated Difference: Scaling Down Notice */}
              {unallocatedDayDiff < 0 && (
                <div className="p-3.5 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-xs text-rose-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-rose-300">
                      Reducing {dayEditorDate} total by{' '}
                      {Math.abs(unallocatedDayDiff).toLocaleString()} Primos
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {parsedDayTotal === 0
                        ? 'All entries on this date will be cleared.'
                        : `Entries on this date will be adjusted to total ${parsedDayTotal.toLocaleString()} Primos.`}
                    </div>
                  </div>
                  {editedDayEntries.length === 1 && parsedDayTotal > 0 && (
                    <button
                      type="button"
                      onClick={handleApplyDiffToFirstEntry}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/40 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Apply to Entry
                    </button>
                  )}
                </div>
              )}

              {/* Existing Individual Entries on Selected Day */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">
                    Individual Entries on {dayEditorDate} ({editedDayEntries.length})
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    You can also edit each entry&apos;s exact amount or source below
                  </span>
                </div>

                {editedDayEntries.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-black/30 border border-white/5 text-center text-xs text-slate-500">
                    No entries were previously logged on {dayEditorDate}. Enter a total above to add Primogems for this day!
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {editedDayEntries.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-xl bg-black/40 border border-white/10 flex flex-col sm:flex-row sm:items-center gap-2"
                      >
                        <select
                          value={item.source}
                          onChange={(e) =>
                            handleInlineEntrySourceChange(
                              item.id,
                              e.target.value as PrimogemSource
                            )
                          }
                          className="px-2.5 py-1.5 bg-[#0a0f1f] border border-white/10 rounded-lg text-xs text-white font-semibold focus:outline-none focus:border-amber-400"
                        >
                          {Object.entries(SOURCE_LABELS).map(([key, meta]) => (
                            <option key={key} value={key}>
                              {meta.label}
                            </option>
                          ))}
                        </select>

                        <div className="relative w-full sm:w-28 shrink-0">
                          <input
                            type="number"
                            min="0"
                            value={item.amount}
                            onChange={(e) =>
                              handleInlineEntryAmountChange(item.id, e.target.value)
                            }
                            className="w-full pl-2.5 pr-7 py-1.5 bg-[#0a0f1f] border border-white/10 rounded-lg text-xs font-mono font-bold text-sky-300 focus:outline-none focus:border-amber-400"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-sky-400 pointer-events-none">
                            ✦
                          </span>
                        </div>

                        <input
                          type="text"
                          placeholder="Note (optional)"
                          value={item.note || ''}
                          onChange={(e) =>
                            handleInlineEntryNoteChange(item.id, e.target.value)
                          }
                          className="flex-1 px-2.5 py-1.5 bg-[#0a0f1f] border border-white/10 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />

                        <button
                          type="button"
                          onClick={() => handleInlineDeleteEntry(item.id)}
                          title="Remove this entry"
                          className="p-1.5 text-slate-500 hover:text-rose-400 transition cursor-pointer self-end sm:self-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Wallet Sync Toggle */}
              {netDayDiffFromOriginal !== 0 && (
                <label className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer select-none">
                  <div className="text-xs text-slate-200">
                    <div className="font-bold flex items-center gap-1.5">
                      <span>Also update current Wallet Balance</span>
                      <span
                        className={`font-mono text-xs ${
                          netDayDiffFromOriginal > 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        ({netDayDiffFromOriginal > 0 ? '+' : ''}
                        {netDayDiffFromOriginal.toLocaleString()} Primos)
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                      Wallet: {wallet.primogems.toLocaleString()} →{' '}
                      {Math.max(0, wallet.primogems + netDayDiffFromOriginal).toLocaleString()}{' '}
                      Primos
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={syncDayDiffWithWallet}
                    onChange={(e) => setSyncDayDiffWithWallet(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                </label>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs transition cursor-pointer shadow-md"
                >
                  Save {dayEditorDate} Count ({parsedDayTotal.toLocaleString()} Primos)
                </button>
                <button
                  type="button"
                  onClick={() => setShowDayEditorModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 text-slate-400 text-xs font-semibold hover:bg-white/10 transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 1: DIRECT COUNT ADJUSTMENT */}
      {showAdjustModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="acrylic-card rounded-3xl p-6 border border-white/10 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-amber-400" />
                <h3 className="font-extrabold text-base text-white">
                  Adjust Primogem Count Directly
                </h3>
              </div>
              <button
                onClick={() => setShowAdjustModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdjustFormSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-300">
                    New In-Game Primogem Balance
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Current: <strong className="text-white">{wallet.primogems.toLocaleString()}</strong>
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    required
                    value={directCount}
                    onChange={(e) => setDirectCount(e.target.value)}
                    className="w-full pl-3 pr-24 py-2 bg-black/50 border border-white/10 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-sky-400 font-bold pointer-events-none select-none">
                    ✦ Primos
                  </span>
                </div>
              </div>

              {directDiff > 0 && (
                <div className="p-3.5 rounded-2xl bg-black/50 border border-amber-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Difference to Log:</span>
                    </span>
                    <span className="text-sm font-mono font-extrabold text-amber-300 tabular-nums">
                      +{directDiff.toLocaleString()} Primogems
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Select which activities made your primogems increase. Choose multiple sources to split evenly or enter custom amounts:
                  </p>

                  <SourceMultiSelector
                    selectedSources={adjustSources}
                    onToggleSource={handleToggleAdjustSource}
                    totalAmount={directDiff}
                    splitMode={adjustSplitMode}
                    onSplitModeChange={setAdjustSplitMode}
                    allocations={adjustAllocations}
                    onAllocationChange={handleAdjustAllocationChange}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        value={adjustDate}
                        onChange={(e) => setAdjustDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-black/70 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Note (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. In-game count update"
                        value={adjustNote}
                        onChange={(e) => setAdjustNote(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-black/70 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>
                </div>
              )}

              {directDiff < 0 && (
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-slate-400 flex items-center justify-between">
                  <span>Balance reduction:</span>
                  <span className="font-mono text-rose-400 font-bold tabular-nums">
                    {directDiff.toLocaleString()} Primos (wished or spent)
                  </span>
                </div>
              )}

              {directDiff === 0 && (
                <div className="p-3 rounded-xl bg-black/30 border border-white/5 text-xs text-slate-400 text-center">
                  Balance matches current wallet (0 difference).
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs transition cursor-pointer shadow-md"
                >
                  {directDiff > 0
                    ? `Update Balance & Log +${directDiff.toLocaleString()} Primos`
                    : 'Update Balance'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 text-slate-400 text-xs font-semibold hover:bg-white/10 transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: MANUAL LOGGING MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="acrylic-card rounded-3xl p-6 border border-white/10 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                <span>Log Primogems Earned</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleManualFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Total Amount of Primogems Earned
                </label>
                <input
                  type="number"
                  placeholder="e.g. 60, 420, 800"
                  required
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-black/50 border border-white/10 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-amber-400"
                />
              </div>

              <SourceMultiSelector
                selectedSources={manualSources}
                onToggleSource={handleToggleManualSource}
                totalAmount={parsedManualAmount}
                splitMode={manualSplitMode}
                onSplitModeChange={setManualSplitMode}
                allocations={manualAllocations}
                onAllocationChange={handleManualAllocationChange}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 bg-black/50 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Note (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Natlan exploration, Livestream codes"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full px-3 py-2 bg-black/50 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs transition cursor-pointer shadow-md"
                >
                  Save {manualSources.length > 1 ? `${manualSources.length} Entries` : 'Entry'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 text-slate-400 text-xs font-semibold hover:bg-white/10 transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: SPREADSHEET IMPORT & EXPORT HUB */}
      <PrimogemSpreadsheetModal
        isOpen={showSpreadsheetModal}
        onClose={() => setShowSpreadsheetModal(false)}
        entries={entries}
        currentWalletPrimos={wallet.primogems}
        onAppendEntries={(newEntries) => {
          if (onAddEntriesBatch) {
            onAddEntriesBatch(newEntries);
          } else {
            newEntries.forEach((e) => onAddEntry(e));
          }
        }}
        onReplaceEntries={(allEntries) => {
          if (onReplaceEntriesBatch) {
            onReplaceEntriesBatch(allEntries);
          } else if (onAddEntriesBatch) {
            onAddEntriesBatch(allEntries);
          }
        }}
        onUpdateWalletPrimos={onUpdateWalletPrimos}
      />
    </div>
  );
};
