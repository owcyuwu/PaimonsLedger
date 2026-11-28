import React, { useState, useEffect } from 'react';
import { Sparkles, X, Moon, Coins, Trash2 } from 'lucide-react';
import { UserWallet } from '../services/storageService.ts';
import { CHARACTER_DATABASE, PrimogemEntry } from '../data/genshinData.ts';
import { ResetConfirmModal } from './ResetConfirmModal.tsx';
import {
  SourceMultiSelector,
  PrimogemSource,
  calculateEvenSplit,
} from './SourceMultiSelector.tsx';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: UserWallet;
  onSave: (wallet: UserWallet, newEntries?: PrimogemEntry[]) => void;
  onResetEverythingToZero?: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  onClose,
  wallet,
  onSave,
  onResetEverythingToZero,
}) => {
  const [primos, setPrimos] = useState(wallet.primogems.toString());
  const [intertwined, setIntertwined] = useState(wallet.intertwinedFates.toString());
  const [acquaint, setAcquaint] = useState(wallet.acquaintFates.toString());
  const [targetChar, setTargetChar] = useState(wallet.targetCharacter);
  const [hasWelkin, setHasWelkin] = useState(wallet.hasWelkin);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Difference logging state
  const [logDifference, setLogDifference] = useState(true);
  const [selectedSources, setSelectedSources] = useState<PrimogemSource[]>(['daily_commissions']);
  const [splitMode, setSplitMode] = useState<'even' | 'custom'>('even');
  const [allocations, setAllocations] = useState<Record<string, number>>({});
  const [logNote, setLogNote] = useState('');
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);

  // Sync state whenever modal opens or wallet changes
  useEffect(() => {
    if (isOpen) {
      setPrimos(wallet.primogems.toString());
      setIntertwined(wallet.intertwinedFates.toString());
      setAcquaint(wallet.acquaintFates.toString());
      setTargetChar(wallet.targetCharacter);
      setHasWelkin(wallet.hasWelkin);
      setSelectedSources(['daily_commissions']);
      setSplitMode('even');
      setLogDifference(true);
      setLogNote('');
      setLogDate(new Date().toISOString().split('T')[0]);
    }
  }, [isOpen, wallet]);

  const currentPrimosNum = parseInt(primos, 10) || 0;
  const diff = currentPrimosNum - wallet.primogems;

  // Recalculate even split whenever diff or sources change
  useEffect(() => {
    if (diff > 0 && splitMode === 'even') {
      setAllocations(calculateEvenSplit(diff, selectedSources));
    }
  }, [diff, selectedSources, splitMode]);

  const handleToggleSource = (source: PrimogemSource) => {
    setSelectedSources((prev) => {
      let next: PrimogemSource[];
      if (prev.includes(source)) {
        if (prev.length === 1) return prev; // keep at least 1 selected
        next = prev.filter((s) => s !== source);
      } else {
        next = [...prev, source];
      }
      if (splitMode === 'even' && diff > 0) {
        setAllocations(calculateEvenSplit(diff, next));
      }
      return next;
    });
  };

  const handleAllocationChange = (source: PrimogemSource, amount: number) => {
    setAllocations((prev) => ({
      ...prev,
      [source]: Math.max(0, amount),
    }));
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedWallet: UserWallet = {
      primogems: currentPrimosNum,
      intertwinedFates: parseInt(intertwined, 10) || 0,
      acquaintFates: parseInt(acquaint, 10) || 0,
      targetCharacter: targetChar || 'Mavuika',
      hasWelkin,
    };

    let newEntries: PrimogemEntry[] | undefined;
    if (diff > 0 && logDifference && selectedSources.length > 0) {
      newEntries = selectedSources
        .filter((src) => (allocations[src] || 0) > 0)
        .map((src) => ({
          id: `primo-${Date.now()}-${src}-${Math.random().toString(36).substring(2, 7)}`,
          date: logDate,
          amount: allocations[src] || 0,
          source: src,
          note: logNote.trim() || undefined,
        }));
    }

    onSave(updatedWallet, newEntries);
    onClose();
  };

  const featured5Stars = Object.values(CHARACTER_DATABASE)
    .filter((c) => c.rarity === 5 && !c.isStandard)
    .slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="acrylic-card rounded-3xl p-6 border border-white/10 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-400" />
            <h3 className="font-extrabold text-base text-white">Traveler Inventory & Goal</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Primogems Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-300">
                Current Primogems
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                Previous: <strong className="text-white">{wallet.primogems.toLocaleString()}</strong>
              </span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="0"
                value={primos}
                onChange={(e) => setPrimos(e.target.value)}
                className="w-full pl-3 pr-24 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-amber-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-sky-400 font-bold pointer-events-none select-none">
                ✦ Primos
              </span>
            </div>
          </div>

          {/* Difference Notification & Multi-Source Selector when count increases */}
          {diff > 0 && (
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-amber-500/40 space-y-3 shadow-inner">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-white">
                    Difference Detected:{' '}
                    <span className="text-amber-300 font-mono font-extrabold">
                      +{diff.toLocaleString()} Primos
                    </span>
                  </span>
                </div>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                  <input
                    type="checkbox"
                    checked={logDifference}
                    onChange={(e) => setLogDifference(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                  <span className="font-semibold">Log to Ledger</span>
                </label>
              </div>

              {logDifference && (
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <p className="text-[11px] text-slate-400">
                    Select which activities contributed to this increase. You can pick multiple sources and split the amount evenly or customize amounts:
                  </p>

                  <SourceMultiSelector
                    selectedSources={selectedSources}
                    onToggleSource={handleToggleSource}
                    totalAmount={diff}
                    splitMode={splitMode}
                    onSplitModeChange={setSplitMode}
                    allocations={allocations}
                    onAllocationChange={handleAllocationChange}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        value={logDate}
                        onChange={(e) => setLogDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Note (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. In-game count adjustment"
                        value={logNote}
                        onChange={(e) => setLogNote(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {diff < 0 && (
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Balance change:</span>
              <span className="font-mono text-rose-400 font-bold">
                {diff.toLocaleString()} Primos (wished or spent)
              </span>
            </div>
          )}

          {/* Fates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Intertwined Fates
              </label>
              <input
                type="number"
                min="0"
                value={intertwined}
                onChange={(e) => setIntertwined(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-amber-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Acquaint Fates
              </label>
              <input
                type="number"
                min="0"
                value={acquaint}
                onChange={(e) => setAcquaint(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-amber-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
          </div>

          {/* Welkin Moon Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-blue-400" />
              <div>
                <div className="text-xs font-semibold text-white">Blessing of the Welkin Moon</div>
                <div className="text-[10px] text-slate-400">+90 Primogems daily login</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={hasWelkin}
              onChange={(e) => setHasWelkin(e.target.checked)}
              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
            />
          </div>

          {/* Target Character */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Target 5★ Character for Saving Planner
            </label>
            <input
              type="text"
              value={targetChar}
              onChange={(e) => setTargetChar(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
            />
            {/* Quick chips */}
            <div className="flex items-center gap-1.5 flex-wrap mt-2">
              {featured5Stars.map((c) => (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => setTargetChar(c.name)}
                  className={`text-[11px] px-2 py-0.5 rounded-lg border transition cursor-pointer ${
                    targetChar === c.name
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs transition cursor-pointer shadow-md"
            >
              {diff > 0 && logDifference
                ? `Save & Log +${diff.toLocaleString()} Primos`
                : 'Save Wallet & Goal'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-400 text-xs font-semibold hover:bg-slate-700 transition cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {onResetEverythingToZero && (
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Need a fresh ledger?</span>
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="text-[11px] text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 transition cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Reset Everything to 0</span>
              </button>
            </div>
          )}
        </form>

        <ResetConfirmModal
          isOpen={showResetConfirm}
          onClose={() => setShowResetConfirm(false)}
          onConfirmReset={() => {
            if (onResetEverythingToZero) {
              onResetEverythingToZero();
            }
            setShowResetConfirm(false);
            onClose();
          }}
        />
      </div>
    </div>
  );
};
