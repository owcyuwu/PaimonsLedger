import React from 'react';
import { Check } from 'lucide-react';
import { PrimogemEntry } from '../data/genshinData.ts';

export type PrimogemSource = PrimogemEntry['source'];

export interface SourceMeta {
  id: PrimogemSource;
  label: string;
  shortLabel: string;
  icon: string;
  bgActive: string;
  borderActive: string;
  textColor: string;
}

export const PRIMO_SOURCES: SourceMeta[] = [
  {
    id: 'daily_commissions',
    label: 'Daily Commissions',
    shortLabel: 'Commissions',
    icon: '☀️',
    bgActive: 'bg-amber-500/20',
    borderActive: 'border-amber-500/70',
    textColor: 'text-amber-300',
  },
  {
    id: 'events',
    label: 'In-Game Events',
    shortLabel: 'Events',
    icon: '✨',
    bgActive: 'bg-emerald-500/20',
    borderActive: 'border-emerald-500/70',
    textColor: 'text-emerald-300',
  },
  {
    id: 'quests',
    label: 'Quests & Achievements',
    shortLabel: 'Quests',
    icon: '📜',
    bgActive: 'bg-sky-500/20',
    borderActive: 'border-sky-500/70',
    textColor: 'text-sky-300',
  },
  {
    id: 'exploration',
    label: 'Exploration & Chests',
    shortLabel: 'Exploration',
    icon: '🧭',
    bgActive: 'bg-teal-500/20',
    borderActive: 'border-teal-500/70',
    textColor: 'text-teal-300',
  },
  {
    id: 'abyss',
    label: 'Spiral Abyss',
    shortLabel: 'Abyss',
    icon: '🛡️',
    bgActive: 'bg-indigo-500/20',
    borderActive: 'border-indigo-500/70',
    textColor: 'text-indigo-300',
  },
  {
    id: 'theater',
    label: 'Imaginarium Theater',
    shortLabel: 'Theater',
    icon: '🎭',
    bgActive: 'bg-purple-500/20',
    borderActive: 'border-purple-500/70',
    textColor: 'text-purple-300',
  },
  {
    id: 'welkin',
    label: 'Welkin Moon',
    shortLabel: 'Welkin',
    icon: '🌙',
    bgActive: 'bg-blue-500/20',
    borderActive: 'border-blue-500/70',
    textColor: 'text-blue-300',
  },
  {
    id: 'battle_pass',
    label: 'Battle Pass',
    shortLabel: 'Battle Pass',
    icon: '🎖️',
    bgActive: 'bg-rose-500/20',
    borderActive: 'border-rose-500/70',
    textColor: 'text-rose-300',
  },
  {
    id: 'codes',
    label: 'Redeem Codes',
    shortLabel: 'Codes',
    icon: '🎁',
    bgActive: 'bg-pink-500/20',
    borderActive: 'border-pink-500/70',
    textColor: 'text-pink-300',
  },
  {
    id: 'maintenance',
    label: 'Game Update Maintenance',
    shortLabel: 'Maintenance',
    icon: '🔧',
    bgActive: 'bg-orange-500/20',
    borderActive: 'border-orange-500/70',
    textColor: 'text-orange-300',
  },
  {
    id: 'shop',
    label: 'Paimon Bargains Shop',
    shortLabel: 'Shop',
    icon: '🛍️',
    bgActive: 'bg-violet-500/20',
    borderActive: 'border-violet-500/70',
    textColor: 'text-violet-300',
  },
  {
    id: 'other',
    label: 'Other Activities',
    shortLabel: 'Other',
    icon: '✦',
    bgActive: 'bg-slate-700/50',
    borderActive: 'border-slate-500',
    textColor: 'text-slate-200',
  },
];

export function calculateEvenSplit(
  total: number,
  sources: PrimogemSource[]
): Record<string, number> {
  if (sources.length === 0 || total <= 0) return {};
  const base = Math.floor(total / sources.length);
  const remainder = total % sources.length;
  const result: Record<string, number> = {};
  sources.forEach((src, idx) => {
    result[src] = base + (idx < remainder ? 1 : 0);
  });
  return result;
}

interface SourceMultiSelectorProps {
  selectedSources: PrimogemSource[];
  onToggleSource: (source: PrimogemSource) => void;
  totalAmount: number;
  splitMode: 'even' | 'custom';
  onSplitModeChange: (mode: 'even' | 'custom') => void;
  allocations: Record<string, number>;
  onAllocationChange: (source: PrimogemSource, amount: number) => void;
}

export const SourceMultiSelector: React.FC<SourceMultiSelectorProps> = ({
  selectedSources,
  onToggleSource,
  totalAmount,
  splitMode,
  onSplitModeChange,
  allocations,
  onAllocationChange,
}) => {
  const allocatedSum = selectedSources.reduce(
    (sum, src) => sum + (allocations[src] || 0),
    0
  );
  const remaining = totalAmount - allocatedSum;

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-slate-300">
            Source(s) of Primogems <span className="text-slate-500 text-[11px] font-normal">(select one or multiple)</span>
          </label>
          {selectedSources.length > 0 && (
            <span className="text-[11px] font-mono text-amber-400 font-bold">
              {selectedSources.length} selected
            </span>
          )}
        </div>

        {/* Multi-Select Badges Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
          {PRIMO_SOURCES.map((meta) => {
            const isSelected = selectedSources.includes(meta.id);
            return (
              <button
                type="button"
                key={meta.id}
                onClick={() => onToggleSource(meta.id)}
                className={`flex items-center gap-2 p-2 rounded-xl text-left border transition-all cursor-pointer text-xs ${
                  isSelected
                    ? `${meta.bgActive} ${meta.borderActive} ${meta.textColor} font-bold shadow-xs ring-1 ring-white/10`
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                }`}
              >
                <span className="text-sm shrink-0">{meta.icon}</span>
                <span className="truncate flex-1 text-[11px]">{meta.shortLabel}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* When multiple sources are selected, provide distribution controls */}
      {selectedSources.length > 1 && totalAmount > 0 && (
        <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">
              Split Distribution ({totalAmount.toLocaleString()} Primos):
            </span>
            <div className="flex rounded-lg bg-slate-800 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => onSplitModeChange('even')}
                className={`px-2 py-0.5 rounded-md font-medium transition cursor-pointer ${
                  splitMode === 'even'
                    ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Even Split
              </button>
              <button
                type="button"
                onClick={() => onSplitModeChange('custom')}
                className={`px-2 py-0.5 rounded-md font-medium transition cursor-pointer ${
                  splitMode === 'custom'
                    ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Custom Amounts
              </button>
            </div>
          </div>

          {splitMode === 'even' ? (
            <div className="text-[11px] text-slate-400 flex flex-wrap gap-1.5 items-center">
              <span>Automatically divided:</span>
              {selectedSources.map((src) => {
                const meta = PRIMO_SOURCES.find((m) => m.id === src);
                const amountForSrc = allocations[src] || 0;
                return (
                  <span
                    key={src}
                    className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono text-[11px] border border-slate-700/60"
                  >
                    {meta?.shortLabel}: <strong className="text-amber-300">+{amountForSrc}</strong>
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1.5 pt-1">
              <div className="grid grid-cols-2 gap-2">
                {selectedSources.map((src) => {
                  const meta = PRIMO_SOURCES.find((m) => m.id === src);
                  return (
                    <div
                      key={src}
                      className="flex items-center justify-between gap-1.5 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700/60"
                    >
                      <span className="text-[11px] text-slate-300 truncate font-medium pl-1 flex items-center gap-1">
                        <span>{meta?.icon}</span>
                        <span>{meta?.shortLabel}</span>
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={allocations[src] ?? 0}
                        onChange={(e) =>
                          onAllocationChange(src, parseInt(e.target.value, 10) || 0)
                        }
                        className="w-16 px-1.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-xs text-amber-300 font-mono text-right focus:outline-none focus:border-amber-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-slate-400">
                  Allocated: <strong className="text-white font-mono">{allocatedSum}</strong> / {totalAmount}
                </span>
                <span
                  className={`font-mono font-bold ${
                    remaining === 0
                      ? 'text-emerald-400'
                      : remaining > 0
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {remaining === 0
                    ? '✓ Balanced'
                    : remaining > 0
                    ? `${remaining} unallocated`
                    : `${Math.abs(remaining)} over`}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
