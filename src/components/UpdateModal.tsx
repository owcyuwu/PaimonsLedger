import React from 'react';
import {
  Download,
  X,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Monitor,
  Smartphone,
  Globe,
  AlertCircle,
  FileCode,
} from 'lucide-react';
import { UpdateCheckResult, TargetAsset, CURRENT_VERSION, RELEASES_URL } from '../services/updateService.ts';

interface UpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  updateInfo: UpdateCheckResult | null;
  isChecking?: boolean;
  onCheckAgain?: () => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({
  isOpen,
  onClose,
  updateInfo,
  isChecking = false,
  onCheckAgain,
}) => {
  if (!isOpen) return null;

  const hasUpdate = Boolean(updateInfo?.hasUpdate && updateInfo?.release);
  const platform = updateInfo?.platform || 'web';
  const targetAsset = updateInfo?.targetAsset;
  const allAssets = updateInfo?.allAssets || [];
  const release = updateInfo?.release;
  const checkFailed = Boolean(updateInfo?.error) && !isChecking;
  const releasesLink = release?.htmlUrl || RELEASES_URL;

  const handleDownload = (asset: TargetAsset) => {
    if (!asset.downloadUrl) return;
    const a = document.createElement('a');
    a.href = asset.downloadUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.download = asset.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="acrylic-card rounded-3xl p-6 sm:p-7 border border-white/10 w-full max-w-xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-xl border ${
                hasUpdate
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                  : checkFailed
                  ? 'bg-slate-500/15 border-slate-500/30 text-slate-300'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
              }`}
            >
              {hasUpdate ? (
                <Sparkles className="w-5 h-5" />
              ) : checkFailed ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-white">Paimon&apos;s Ledger Update Center</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300">
                  Current: v{CURRENT_VERSION}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {hasUpdate
                  ? `✦ New version v${updateInfo?.latestVersion} is ready for download!`
                  : checkFailed
                  ? "Couldn't check for updates right now."
                  : "You're running the latest official version."}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        {isChecking ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
            <p className="text-sm font-bold text-slate-200">Checking GitHub Releases for updates...</p>
            <p className="text-xs text-slate-500 font-mono">Querying official release artifacts</p>
          </div>
        ) : updateInfo?.error ? (
          <div className="bg-[#0d1220] p-5 rounded-2xl border border-amber-500/25 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-amber-300 font-bold">
              <AlertCircle className="w-4 h-4" />
              <span>Update Check</span>
            </div>
            <p className="text-slate-300 leading-relaxed">{updateInfo.error}</p>
            {onCheckAgain && (
              <button
                onClick={onCheckAgain}
                className="mt-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Update Check</span>
              </button>
            )}
          </div>
        ) : hasUpdate && release ? (
          <div className="space-y-5">
            {/* Version Diff Banner */}
            <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-transparent p-4 rounded-2xl border border-amber-500/30 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-amber-300">
                    {release.name || `Release v${release.version}`}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                  <span>Published {new Date(release.publishedAt).toLocaleDateString()}</span>
                  <span>•</span>
                  <span className="capitalize flex items-center gap-1">
                    {platform === 'windows' ? (
                      <Monitor className="w-3 h-3 text-sky-400" />
                    ) : platform === 'android' ? (
                      <Smartphone className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Globe className="w-3 h-3 text-purple-400" />
                    )}
                    <span>Detected OS: {platform}</span>
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Target Version</span>
                <span className="text-sm font-mono font-bold text-emerald-400">
                  v{release.version}
                </span>
              </div>
            </div>

            {/* Recommended Platform Download Action */}
            {targetAsset ? (
              <div className="bg-[#0d1220] p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <Download className="w-4 h-4 text-amber-400" />
                    <span>Recommended for your device:</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {targetAsset.sizeFormatted}
                  </span>
                </div>

                <button
                  onClick={() => handleDownload(targetAsset)}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-sm transition cursor-pointer flex items-center justify-center gap-2.5 shadow-lg shadow-amber-500/25 active:scale-[0.99]"
                >
                  <Download className="w-4 h-4" />
                  <span>Download {targetAsset.label}</span>
                </button>

                <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>
                    Safe in-place update: Running the new version will preserve all your wish history and primogem records!
                  </span>
                </p>
              </div>
            ) : null}

            {/* Other Binaries / Alternative Formats */}
            {allAssets.length > 1 && (
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slate-400">
                  Other available download formats:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {allAssets
                    .filter((a) => a.downloadUrl !== targetAsset?.downloadUrl)
                    .map((a) => (
                      <button
                        key={a.name}
                        onClick={() => handleDownload(a)}
                        className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-left transition cursor-pointer flex items-center justify-between gap-2"
                      >
                        <div className="truncate">
                          <span className="font-bold text-slate-200 block truncate">{a.label}</span>
                          <span className="text-[10px] text-slate-500 font-mono truncate">{a.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-amber-400 shrink-0">
                          {a.sizeFormatted}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Formatted Release Notes / Changelog */}
            {release.body && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-sky-400" />
                  <span>What&apos;s New in v{release.version}:</span>
                </span>
                <div className="bg-[#0d1220] p-4 rounded-2xl border border-slate-800 max-h-48 overflow-y-auto text-xs text-slate-300 space-y-1.5 leading-relaxed font-sans">
                  {release.body
                    .split('\n')
                    .filter((line) => line.trim().length > 0)
                    .map((line, idx) => {
                      if (line.startsWith('###') || line.startsWith('####')) {
                        return (
                          <div key={idx} className="font-bold text-amber-300 pt-1 text-[11px]">
                            {line.replace(/^#+\s*/, '')}
                          </div>
                        );
                      }
                      if (line.startsWith('-') || line.startsWith('*')) {
                        return (
                          <div key={idx} className="flex items-start gap-1.5 pl-1 text-[11px]">
                            <span className="text-amber-400 shrink-0">•</span>
                            <span>{line.replace(/^[-*]\s*/, '')}</span>
                          </div>
                        );
                      }
                      return (
                        <p key={idx} className="text-[11px] text-slate-400">
                          {line}
                        </p>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Up to date state */
          <div className="bg-[#0d1220] p-6 rounded-2xl border border-slate-800 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div>
              <h4 className="font-bold text-white text-sm">You&apos;re completely up to date!</h4>
              <p className="text-xs text-slate-400 mt-1">
                Paimon&apos;s Ledger v{CURRENT_VERSION} is currently the newest available release.
              </p>
              {updateInfo?.lastChecked && (
                <p className="text-[10px] text-slate-500 mt-2 font-mono">
                  Last checked: {new Date(updateInfo.lastChecked).toLocaleTimeString()}
                </p>
              )}
            </div>

            {onCheckAgain && (
              <button
                onClick={onCheckAgain}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition cursor-pointer inline-flex items-center gap-1.5 border border-slate-700"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                <span>Check for Updates Now</span>
              </button>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
          {releasesLink ? (
            <a
              href={releasesLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-amber-300 transition flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>GitHub Releases</span>
            </a>
          ) : (
            <span />
          )}

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer"
          >
            {hasUpdate ? 'Remind Me Later' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
