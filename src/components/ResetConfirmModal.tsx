import React, { useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ResetConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReset: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirmReset,
}) => {
  const [typedConfirmation, setTypedConfirmation] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirmReset();
    setTypedConfirmation('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="acrylic-card rounded-3xl p-6 sm:p-7 border border-rose-500/40 w-full max-w-md shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5 text-rose-400">
            <div className="p-2 rounded-xl bg-rose-500/15 border border-rose-500/30">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
            </div>
            <h3 className="font-extrabold text-base text-white">Reset Everything to Zero</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            Are you sure you want to reset everything back to zero?
          </p>
          <div className="p-3.5 rounded-2xl bg-rose-950/30 border border-rose-500/30 space-y-2 text-rose-200">
            <div className="font-bold text-rose-300">This action will:</div>
            <ul className="list-disc list-inside space-y-1 text-[11px] text-rose-200/90">
              <li>Reset <strong>all banner pity counters to 0</strong> (Character, Weapon, Standard, Chronicled).</li>
              <li>Wipe <strong>all wish pull history</strong> and 5-star records.</li>
              <li>Clear <strong>all Primogem earnings logs</strong> (Today, Week, Month, All Time).</li>
              <li>Reset your wallet to <strong>0 Primogems, 0 Intertwined Fates, 0 Acquaint Fates</strong>.</li>
              <li>Sync this blank state to Firebase Firestore and local storage.</li>
            </ul>
          </div>
          <p className="text-slate-400 text-[11px]">
            To confirm, type <strong className="text-white font-mono uppercase">RESET</strong> in the box below:
          </p>
          <input
            type="text"
            placeholder="Type RESET to confirm"
            value={typedConfirmation}
            onChange={(e) => setTypedConfirmation(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white uppercase font-mono focus:outline-none focus:border-rose-400"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={handleConfirm}
            disabled={typedConfirmation.trim().toUpperCase() !== 'RESET'}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-30 disabled:pointer-events-none text-white font-bold text-xs shadow-lg shadow-rose-600/20 transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            <span>Yes, Reset Everything to 0</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTypedConfirmation('');
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-400 text-xs font-semibold hover:bg-slate-700 transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
