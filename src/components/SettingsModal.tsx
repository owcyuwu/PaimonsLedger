import React from 'react';
import {
  Settings,
  X,
  Monitor,
  Type,
  Eye,
  RotateCcw,
  Sliders,
  Maximize2,
  Sparkles,
  Download,
  RefreshCw,
} from 'lucide-react';
import { UpdateCheckResult, CURRENT_VERSION } from '../services/updateService.ts';

export interface DisplaySettings {
  uiScale: number; // 0.8 to 1.4
  fontSize: 'small' | 'normal' | 'medium' | 'large';
  density: 'compact' | 'balanced' | 'expanded';
  showProbabilityCurve: boolean;
  expandToFitScreen: boolean;
}

export const DEFAULT_SETTINGS: DisplaySettings = {
  uiScale: 1.0,
  fontSize: 'normal',
  density: 'expanded',
  showProbabilityCurve: true,
  expandToFitScreen: true,
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: DisplaySettings;
  onUpdateSettings: (newSettings: DisplaySettings) => void;
  updateInfo?: UpdateCheckResult | null;
  onCheckForUpdates?: () => void;
  isCheckingUpdate?: boolean;
  onOpenUpdateCenter?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  updateInfo,
  onCheckForUpdates,
  isCheckingUpdate = false,
  onOpenUpdateCenter,
}) => {
  if (!isOpen) return null;

  const handleScaleChange = (scale: number) => {
    onUpdateSettings({ ...settings, uiScale: Number(scale.toFixed(2)) });
  };

  const handleResetDefaults = () => {
    onUpdateSettings(DEFAULT_SETTINGS);
  };

  const scalePresets = [
    { scale: 0.85, label: 'Compact', sub: '85%' },
    { scale: 1.0, label: 'Standard', sub: '100%' },
    { scale: 1.15, label: 'Large (1440p)', sub: '115%' },
    { scale: 1.3, label: 'Ultrawide/4K', sub: '130%' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="acrylic-card rounded-3xl p-6 sm:p-7 border border-white/10 w-full max-w-xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Display & Screen Scaling</h3>
              <p className="text-xs text-slate-400">
                Adjust sizing, font scale, and dynamic screen fitting for your monitor
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-6">
          {/* UI Scale / Zoom Level */}
          <div className="space-y-3 bg-[#0d1322] p-4 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <Monitor className="w-4 h-4 text-sky-400" />
                <span>UI Scaling / Zoom Level</span>
              </label>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                {Math.round(settings.uiScale * 100)}%
              </span>
            </div>

            {/* Slider */}
            <div className="flex items-center gap-3">
              <Sliders className="w-4 h-4 text-slate-500" />
              <input
                type="range"
                min="0.80"
                max="1.35"
                step="0.05"
                value={settings.uiScale}
                onChange={(e) => handleScaleChange(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {scalePresets.map((opt) => (
                <button
                  key={opt.scale}
                  type="button"
                  onClick={() => handleScaleChange(opt.scale)}
                  className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                    Math.abs(settings.uiScale - opt.scale) < 0.03
                      ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 font-bold ring-1 ring-amber-500/30'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="text-[10px] font-mono text-slate-500">{opt.sub}</div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              Instantly resizes the entire app to comfortably fit laptop, 1080p, 1440p, or ultrawide displays.
            </p>
          </div>

          {/* Text Size Presets */}
          <div className="space-y-3 bg-[#0d1322] p-4 rounded-2xl border border-slate-800">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <Type className="w-4 h-4 text-amber-400" />
              <span>Typography & Font Size</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'small', label: 'Compact', preview: 'Aa' },
                { id: 'normal', label: 'Default', preview: 'Aa' },
                { id: 'medium', label: 'Medium', preview: 'Aa' },
                { id: 'large', label: 'Large', preview: 'Aa' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      fontSize: item.id as DisplaySettings['fontSize'],
                    })
                  }
                  className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                    settings.fontSize === item.id
                      ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div
                    className={`font-black mb-0.5 ${
                      item.id === 'small'
                        ? 'text-xs'
                        : item.id === 'normal'
                        ? 'text-sm'
                        : item.id === 'medium'
                        ? 'text-base'
                        : 'text-lg'
                    }`}
                  >
                    {item.preview}
                  </div>
                  <div className="text-[11px]">{item.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Screen Filling & Probability Switches */}
          <div className="space-y-3">
            {/* Dynamic Screen Height Fit */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#0d1322] border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <Maximize2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Dynamic Screen Height Fitting</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-semibold">
                      Recommended
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Eliminates empty space at the bottom by expanding probability charts and wish breakdown
                  </div>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.expandToFitScreen}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, expandToFitScreen: e.target.checked })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            {/* Probability & Soft Pity Curve */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#0d1322] border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Show Probability & Soft Pity Curve
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Live curve showing base 0.6% rate, soft-pity ramp (74+), and current odds
                  </div>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showProbabilityCurve}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, showProbabilityCurve: e.target.checked })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
              </label>
            </div>
          </div>

          {/* Application Updates & Version Section */}
          <div className="bg-[#0d1322] p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-white">Application Updates & Version</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                v{CURRENT_VERSION}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-1">
              <div>
                <p className="text-slate-300 text-[11px] font-medium">
                  {updateInfo?.hasUpdate
                    ? `✦ Update Available: v${updateInfo.latestVersion}`
                    : "Paimon's Ledger is up to date"}
                </p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Platform: {updateInfo?.platform === 'windows' ? 'Windows 64-bit' : updateInfo?.platform === 'android' ? 'Android Mobile' : 'Web Browser'}
                  {updateInfo?.lastChecked && ` · Checked: ${new Date(updateInfo.lastChecked).toLocaleDateString()}`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {updateInfo?.hasUpdate && onOpenUpdateCenter && (
                  <button
                    type="button"
                    onClick={onOpenUpdateCenter}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-md transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>View v{updateInfo.latestVersion}</span>
                  </button>
                )}

                {onCheckForUpdates && (
                  <button
                    type="button"
                    onClick={onCheckForUpdates}
                    disabled={isCheckingUpdate}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
                    <span>{isCheckingUpdate ? 'Checking...' : 'Check for Updates'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-md transition cursor-pointer"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
