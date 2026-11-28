import React, { useState } from 'react';
import {
  Download,
  Upload,
  Link as LinkIcon,
  Copy,
  Check,
  Sparkles,
  Terminal,
  FileText,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Trash2,
  Monitor,
  FileSpreadsheet,
  Database,
  ShieldCheck,
  Table,
} from 'lucide-react';
import { WishItem, BannerType } from '../data/genshinData.ts';
import { ResetConfirmModal } from './ResetConfirmModal.tsx';
import { fetchGachaWishesUniversal } from '../services/gachaFetcher.ts';
import extractorScript from '../../scripts/get-wish-url.ps1?raw';
import { CURRENT_VERSION } from '../services/updateService.ts';

interface WishImportModalProps {
  onImportWishes: (wishes: WishItem[], mode?: 'merge' | 'replace') => any;
  onResetDemoData: () => void;
  onResetEverythingToZero: () => void;
  currentWishes: WishItem[];
}

export const WishImportModal: React.FC<WishImportModalProps> = ({
  onImportWishes,
  onResetDemoData,
  onResetEverythingToZero,
  currentWishes,
}) => {
  // Wish link import is Windows/desktop only; on Android users import on their PC or enter wishes manually
  const isAndroidApp =
    typeof window !== 'undefined' && !window.electronAPI && /android/i.test(navigator.userAgent || '');
  const [activeImportTab, setActiveImportTab] = useState<'url' | 'export' | 'file' | 'manual' | 'demo' | 'reset'>(
    isAndroidApp ? 'manual' : 'url'
  );
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Sync Mode: 'merge' = incremental non-destructive update since last sync (default); 'replace' = full overwrite
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');

  // URL Import State
  const [urlInput, setUrlInput] = useState('');
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);
  const [isAutoDetecting, setIsAutoDetecting] = useState(false);
  const [fetchProgress, setFetchProgress] = useState('');
  const [urlStatus, setUrlStatus] = useState<{ success?: boolean; message?: string; count?: number } | null>(null);
  const [scriptType, setScriptType] = useState<'inline' | 'download'>('inline');
  const [copiedScript, setCopiedScript] = useState(false);

  // Export Filter State
  const [exportBannerFilter, setExportBannerFilter] = useState<'all' | BannerType>('all');
  const [exportOnlyNewSinceLast, setExportOnlyNewSinceLast] = useState(false);
  const [lastExportTimestamp, setLastExportTimestamp] = useState<string | null>(() => {
    try {
      return localStorage.getItem('genshin_last_wish_export_time');
    } catch (e) {
      return null;
    }
  });

  const recordExportTimestamp = () => {
    const nowIso = new Date().toISOString();
    setLastExportTimestamp(nowIso);
    try {
      localStorage.setItem('genshin_last_wish_export_time', nowIso);
    } catch (e) {}
  };

  // Export State
  const [copiedCsv, setCopiedCsv] = useState(false);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);

  // File Import State
  const [jsonText, setJsonText] = useState('');
  const [fileError, setFileError] = useState('');

  // Manual Add State
  const [manualBanner, setManualBanner] = useState<BannerType>('character');
  const [manualName, setManualName] = useState('');
  const [manualRarity, setManualRarity] = useState<3 | 4 | 5>(3);
  const [manualItemType, setManualItemType] = useState<'character' | 'weapon'>('weapon');

  // Check if running inside Electron Desktop App
  const isDesktopApp = typeof window !== 'undefined' && Boolean(window.electronAPI?.isElectron);

  // One-line PowerShell extractor (same logic as scripts/get-wish-url.ps1).
  // Written with String.raw so nothing in it is altered by JS escaping. It reads the
  // game's log and web cache files (shared read, copy fallback) for Global and China clients,
  // and copies the newest Wish History link to the clipboard. No game memory, no network.
  const inlinePsCommand = String.raw`function Read-SharedBytes([string]$Path){$tmp=$null;try{$s=[System.IO.File]::Open($Path,'Open','Read','ReadWrite, Delete')}catch{$tmp=Join-Path $env:TEMP ('paimons-ledger-'+[guid]::NewGuid().ToString()+'.tmp');try{Copy-Item -LiteralPath $Path -Destination $tmp -ErrorAction Stop;$s=[System.IO.File]::Open($tmp,'Open','Read','ReadWrite, Delete')}catch{throw 'Genshin Impact is locking its cache file. Close the game (your link stays valid for 24 hours), then run this again.'}};try{$b=New-Object System.IO.MemoryStream;$s.CopyTo($b);,$b.ToArray()}finally{$s.Dispose();if($tmp){Remove-Item -LiteralPath $tmp -ErrorAction SilentlyContinue}}};try{$logs=Get-ChildItem -LiteralPath (Join-Path $env:USERPROFILE 'AppData\LocalLow\miHoYo') -Directory -ErrorAction SilentlyContinue|ForEach-Object{Join-Path $_.FullName 'output_log.txt'}|Where-Object{Test-Path -LiteralPath $_}|Get-Item|Sort-Object LastWriteTime -Descending;$gameData=$null;foreach($log in $logs){$t=[System.Text.Encoding]::UTF8.GetString((Read-SharedBytes $log.FullName));$h=[regex]::Match($t,'([A-Za-z]:/[^\r\n]*?/(?:GenshinImpact_Data|YuanShen_Data))');if($h.Success){$gameData=$h.Groups[1].Value;break}};if(-not $gameData){throw 'Could not find Genshin Impact. Start the game, open Wish History, then run this again.'};$cache=Get-ChildItem -LiteralPath (Join-Path $gameData 'webCaches') -Recurse -Filter 'data_2' -ErrorAction SilentlyContinue|Sort-Object LastWriteTime -Descending|Select-Object -First 1;if(-not $cache){throw 'No Wish History cache found. Open Wish History in-game, wait for it to load, then run this again.'};$raw=[System.Text.Encoding]::ASCII.GetString((Read-SharedBytes $cache.FullName));$links=[regex]::Matches($raw,'https://[^\s\x00"''<>]+/gacha_info/api/getGachaLog\?[^\s\x00"''<>]+');if($links.Count -eq 0){throw 'No Wish History link found. Links expire after 24 hours: open Wish History in-game again, then run this again.'};Set-Clipboard -Value $links[$links.Count-1].Value;Write-Host 'Done! Wish History link copied. Paste it into Paimons Ledger.' -ForegroundColor Green}catch{Write-Host $_.Exception.Message -ForegroundColor Yellow}`;

  // The same extractor as a readable .ps1 file the user can inspect, then run
  const handleDownloadScript = () => {
    const blob = new Blob([extractorScript.replace(/\r?\n/g, '\r\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'get-wish-url.ps1';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Runs the downloaded file. -ExecutionPolicy Bypass applies to this one run only; Windows
  // often blocks right-click -> "Run with PowerShell" for downloaded scripts.
  const runScriptCommand = String.raw`powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\Downloads\get-wish-url.ps1"`;

  const activePsScript = scriptType === 'inline' ? inlinePsCommand : runScriptCommand;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(activePsScript);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  // 1-Click Auto-Detect for Windows Desktop (Electron)
  const handleAutoDetectDesktop = async () => {
    if (!window.electronAPI?.autoDetectWishUrl) return;
    setIsAutoDetecting(true);
    setUrlStatus(null);
    setFetchProgress('Reading local Genshin Impact web cache...');

    try {
      const detectResult = await window.electronAPI.autoDetectWishUrl();
      if (!detectResult.success || !detectResult.url) {
        throw new Error(detectResult.error || 'Failed to detect active Wish URL from local game cache.');
      }

      setUrlInput(detectResult.url);
      setFetchProgress('Active Wish URL detected! Querying Hoyoverse servers...');

      const data = await fetchGachaWishesUniversal(detectResult.url, (status) => {
        setFetchProgress(status);
      });

      if (data.wishes && Array.isArray(data.wishes) && data.wishes.length > 0) {
        const res: any = onImportWishes(data.wishes, importMode);
        const newCount = res && typeof res.newCount === 'number' ? res.newCount : data.wishes.length;
        const dupCount = res && typeof res.duplicateCount === 'number' ? res.duplicateCount : 0;
        const totalCount = res && typeof res.totalCount === 'number' ? res.totalCount : currentWishes.length + newCount;

        setUrlStatus({
          success: true,
          message: importMode === 'merge'
            ? `✦ Dynamic Sync Complete! Added +${newCount} new wishes pulled since your last sync (${dupCount} existing historical wishes preserved). Total: ${totalCount} wishes.`
            : `Replaced entire wish ledger with ${data.wishes.length} wishes. Total: ${totalCount} wishes.`,
          count: newCount,
        });
        setUrlInput('');
      } else {
        throw new Error('No wishes found in log response. Ensure you loaded your Wish History in-game within the last 24 hours.');
      }
    } catch (err: any) {
      setUrlStatus({
        success: false,
        message: err.message || 'Auto-detection failed. Ensure Genshin Impact Wish History has been opened on this PC.',
      });
    } finally {
      setIsAutoDetecting(false);
      setFetchProgress('');
    }
  };

  // URL Fetcher (Web or pasted URL)
  const handleUrlFetch = async () => {
    if (!urlInput.trim()) return;
    setIsFetchingUrl(true);
    setUrlStatus(null);
    setFetchProgress('Connecting to Hoyoverse servers...');

    try {
      const data = await fetchGachaWishesUniversal(urlInput.trim(), (status) => {
        setFetchProgress(status);
      });

      if (data.wishes && Array.isArray(data.wishes) && data.wishes.length > 0) {
        const res: any = onImportWishes(data.wishes, importMode);
        const newCount = res && typeof res.newCount === 'number' ? res.newCount : data.wishes.length;
        const dupCount = res && typeof res.duplicateCount === 'number' ? res.duplicateCount : 0;
        const totalCount = res && typeof res.totalCount === 'number' ? res.totalCount : currentWishes.length + newCount;

        setUrlStatus({
          success: true,
          message: importMode === 'merge'
            ? `✦ Dynamic Sync Complete! Added +${newCount} new wishes pulled since your last sync (${dupCount} existing historical wishes preserved). Total: ${totalCount} wishes.`
            : `Replaced entire wish ledger with ${data.wishes.length} wishes. Total: ${totalCount} wishes.`,
          count: newCount,
        });
        setUrlInput('');
      } else {
        throw new Error('No wishes found in log response. Ensure your link was generated within the last 24 hours.');
      }
    } catch (err: any) {
      setUrlStatus({
        success: false,
        message: err.message || 'Error importing wish URL. Make sure you opened Wish History in Genshin Impact before running the command.',
      });
    } finally {
      setIsFetchingUrl(false);
      setFetchProgress('');
    }
  };

  // File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        parseAndImportJson(text);
      } catch (err: any) {
        setFileError('Invalid JSON file format. Please verify your file.');
      }
    };
    reader.readAsText(file);
  };

  // Universal JSON Parser (Paimon's Ledger native format, UIGF 4.0/3.0, and standard backups)
  const parseAndImportJson = (content: string) => {
    setFileError('');
    try {
      const parsed = JSON.parse(content);
      let importedList: WishItem[] = [];

      if (Array.isArray(parsed)) {
        // Direct array of WishItems
        importedList = parsed;
      } else if (parsed.list && Array.isArray(parsed.list)) {
        // UIGF standard format or native wrapped format
        for (const item of parsed.list) {
          const rawBanner = String(item.gacha_type || item.bannerType || '');
          let bType: BannerType = 'character';
          if (rawBanner === '301' || rawBanner === '400' || rawBanner.includes('char')) bType = 'character';
          else if (rawBanner === '302' || rawBanner.includes('weapon')) bType = 'weapon';
          else if (rawBanner === '200' || rawBanner.includes('standard')) bType = 'standard';
          else if (rawBanner === '500' || rawBanner.includes('chronicled')) bType = 'chronicled';

          importedList.push({
            id: item.id || `imp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            bannerType: bType,
            name: item.name || 'Unknown Item',
            itemType: (item.item_type || item.itemType || 'character').toLowerCase() === 'character' ? 'character' : 'weapon',
            rarity: Number(item.rank_type || item.rarity) === 5 ? 5 : Number(item.rank_type || item.rarity) === 4 ? 4 : 3,
            pity: Number(item.pity || item.pity_id) || 1,
            time: item.time || new Date().toISOString().replace('T', ' ').substring(0, 19),
          });
        }
      } else if (parsed.character || parsed.weapon || parsed.standard || parsed.chronicled) {
        // Grouped banner object structure
        for (const [key, bannerWishes] of Object.entries(parsed)) {
          if (Array.isArray(bannerWishes)) {
            const bType: BannerType =
              key.includes('weapon')
                ? 'weapon'
                : key.includes('chronicled')
                ? 'chronicled'
                : key.includes('standard')
                ? 'standard'
                : 'character';

            for (const item of bannerWishes) {
              importedList.push({
                id: item.id || `imp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                bannerType: bType,
                name: item.name || 'Unknown Item',
                itemType: (item.item_type || item.itemType || '').toLowerCase().includes('char') ? 'character' : 'weapon',
                rarity: Number(item.rank_type || item.rarity) === 5 ? 5 : Number(item.rank_type || item.rarity) === 4 ? 4 : 3,
                pity: Number(item.pity) || 1,
                time: item.time || new Date().toISOString(),
              });
            }
          }
        }
      }

      if (importedList.length === 0) {
        throw new Error('No valid wish entries detected in the JSON file.');
      }

      const res: any = onImportWishes(importedList, importMode);
      const newCount = res && typeof res.newCount === 'number' ? res.newCount : importedList.length;
      const dupCount = res && typeof res.duplicateCount === 'number' ? res.duplicateCount : 0;
      const totalCount = res && typeof res.totalCount === 'number' ? res.totalCount : currentWishes.length + newCount;

      setJsonText('');
      setExportSuccessMsg(
        importMode === 'merge'
          ? `✦ Dynamic Sync Complete! Added +${newCount} new wishes (${dupCount} duplicate/historical wishes preserved). Total: ${totalCount} wishes.`
          : `Replaced entire wish ledger with ${importedList.length} wishes. Total: ${totalCount} wishes.`
      );
      setTimeout(() => setExportSuccessMsg(null), 4000);
    } catch (err: any) {
      setFileError(err.message || 'Failed to parse JSON file');
    }
  };

  // Helper to compute wishes to export based on banner filter & dynamic time delta
  const getWishesToExport = () => {
    return currentWishes.filter((w) => {
      if (exportBannerFilter !== 'all' && w.bannerType !== exportBannerFilter) {
        return false;
      }
      if (exportOnlyNewSinceLast && lastExportTimestamp) {
        const wishTime = new Date(w.time).getTime();
        const lastExpTime = new Date(lastExportTimestamp).getTime();
        if (!isNaN(wishTime) && !isNaN(lastExpTime) && wishTime <= lastExpTime) {
          return false;
        }
      }
      return true;
    });
  };

  // --- EXPORT ENGINE 1: Paimon's Ledger Native JSON Backup ---
  const handleExportNativeJson = () => {
    const targetWishes = getWishesToExport();
    if (targetWishes.length === 0) {
      triggerExportToast('No wishes match the selected export filter.');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const exportData = {
      format: "PaimonsLedger",
      version: CURRENT_VERSION,
      exportTime: new Date().toISOString(),
      filter: {
        banner: exportBannerFilter,
        onlyNewSinceLast: exportOnlyNewSinceLast,
        sinceTimestamp: exportOnlyNewSinceLast ? lastExportTimestamp : null,
      },
      totalWishes: targetWishes.length,
      banners: {
        character: targetWishes.filter((w) => w.bannerType === 'character'),
        weapon: targetWishes.filter((w) => w.bannerType === 'weapon'),
        standard: targetWishes.filter((w) => w.bannerType === 'standard'),
        chronicled: targetWishes.filter((w) => w.bannerType === 'chronicled'),
      },
      list: targetWishes,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paimons_ledger_wishes_${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    recordExportTimestamp();
    triggerExportToast(`Paimon's Ledger native backup downloaded (${targetWishes.length} wishes)!`);
  };

  // --- EXPORT ENGINE 2: Universal Item & Gacha Format (UIGF v4.0 Standard) ---
  const handleExportUigfJson = () => {
    const targetWishes = getWishesToExport();
    if (targetWishes.length === 0) {
      triggerExportToast('No wishes match the selected export filter.');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const uigfData = {
      info: {
        uid: "0",
        lang: "en-us",
        export_time: new Date().toISOString().replace('T', ' ').substring(0, 19),
        export_app: "PaimonsLedger",
        export_app_version: `v${CURRENT_VERSION}`,
        uigf_version: "v4.0",
      },
      list: targetWishes.map((w) => {
        let gachaType = "301";
        if (w.bannerType === "weapon") gachaType = "302";
        else if (w.bannerType === "standard") gachaType = "200";
        else if (w.bannerType === "chronicled") gachaType = "500";

        return {
          id: w.id,
          uid: "0",
          gacha_type: gachaType,
          item_id: "",
          count: "1",
          time: w.time,
          name: w.name,
          item_type: w.itemType === 'character' ? 'Character' : 'Weapon',
          rank_type: String(w.rarity),
          pity_id: String(w.pity),
        };
      }),
    };

    const blob = new Blob([JSON.stringify(uigfData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uigf_wishes_backup_${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    recordExportTimestamp();
    triggerExportToast(`Universal UIGF 4.0 backup downloaded (${targetWishes.length} wishes)!`);
  };

  // --- EXPORT ENGINE 3: Spreadsheet / Excel CSV Export ---
  const handleExportCsv = () => {
    const targetWishes = getWishesToExport();
    if (targetWishes.length === 0) {
      triggerExportToast('No wishes match the selected export filter.');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const headers = ['Time', 'Banner Type', 'Name', 'Item Type', 'Rarity', 'Pity', '50/50 Result'];
    
    const rows = targetWishes.map((w) => {
      const bannerLabel =
        w.bannerType === 'character'
          ? 'Character Event'
          : w.bannerType === 'weapon'
          ? 'Weapon Event'
          : w.bannerType === 'chronicled'
          ? 'Chronicled Wish'
          : 'Standard Wish';

      const status =
        w.rarity === 5
          ? w.isWon5050
            ? 'Won 50/50'
            : w.guaranteed
            ? 'Guaranteed'
            : 'Standard / Lost 50/50'
          : '—';

      const safeName = w.name.replace(/"/g, '""');
      return `"${w.time}","${bannerLabel}","${safeName}","${w.itemType === 'character' ? 'Character' : 'Weapon'}",${w.rarity},${w.pity},"${status}"`;
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paimons_ledger_wishes_${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    recordExportTimestamp();
    triggerExportToast(`Spreadsheet CSV wish history downloaded (${targetWishes.length} wishes)!`);
  };

  // --- EXPORT ENGINE 4: Copy Tab-Separated Data for Google Sheets ---
  const handleCopyTsvForSheets = () => {
    const targetWishes = getWishesToExport();
    if (targetWishes.length === 0) {
      triggerExportToast('No wishes match the selected export filter.');
      return;
    }
    const headers = ['Time', 'Banner', 'Name', 'Item Type', 'Rarity', 'Pity', '50/50 Status'];
    const rows = targetWishes.map((w) => {
      const bannerLabel =
        w.bannerType === 'character'
          ? 'Character Event'
          : w.bannerType === 'weapon'
          ? 'Weapon Event'
          : w.bannerType === 'chronicled'
          ? 'Chronicled Wish'
          : 'Standard Wish';

      const status =
        w.rarity === 5
          ? w.isWon5050
            ? 'Won 50/50'
            : w.guaranteed
            ? 'Guaranteed'
            : 'Standard / Lost 50/50'
          : '—';

      return [w.time, bannerLabel, w.name, w.itemType === 'character' ? 'Character' : 'Weapon', `${w.rarity}★`, w.pity, status].join('\t');
    });

    const tsvContent = [headers.join('\t'), ...rows].join('\n');
    navigator.clipboard.writeText(tsvContent).then(() => {
      setCopiedCsv(true);
      setTimeout(() => setCopiedCsv(false), 2000);
      recordExportTimestamp();
      triggerExportToast(`Copied ${targetWishes.length} wishes formatted for Google Sheets / Excel!`);
    });
  };

  const triggerExportToast = (msg: string) => {
    setExportSuccessMsg(msg);
    setTimeout(() => setExportSuccessMsg(null), 3000);
  };

  const handleAddManualWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) return;

    const newWish: WishItem = {
      id: `man-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      bannerType: manualBanner,
      name: manualName.trim(),
      itemType: manualItemType,
      rarity: manualRarity,
      pity: 1,
      time: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    onImportWishes([...currentWishes, newWish]);
    setManualName('');
  };

  // Banner breakdown counts for export summary
  const charWishes = currentWishes.filter((w) => w.bannerType === 'character').length;
  const wepWishes = currentWishes.filter((w) => w.bannerType === 'weapon').length;
  const stdWishes = currentWishes.filter((w) => w.bannerType === 'standard').length;
  const chronWishes = currentWishes.filter((w) => w.bannerType === 'chronicled').length;
  const fiveStarsCount = currentWishes.filter((w) => w.rarity === 5).length;

  return (
    <div className="space-y-6">
      {/* Feedback Toast */}
      {exportSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{exportSuccessMsg}</span>
        </div>
      )}

      {/* Import / Export Navigation Tabs */}
      {isAndroidApp && (
        <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-100 text-xs leading-relaxed space-y-1">
          <p className="font-bold text-sky-300">Importing your wish history on Android</p>
          <p>
            Automatic wish import isn&apos;t available on Android yet. To bring in your full history, use
            Paimon&apos;s Ledger on your Windows PC, export a backup from <strong>Wish Exporter &amp; Backup</strong>,
            then open it here with <strong>Import Backup File</strong>. You can also add wishes yourself with{' '}
            <strong>Manual Entry</strong>.
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 border-b border-white/5 pb-3 overflow-x-auto scrollbar-none">
        {!isAndroidApp && (
        <button
          onClick={() => setActiveImportTab('url')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeImportTab === 'url'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <LinkIcon className="w-3.5 h-3.5" />
          <span>In-Game Wish Link (Native Extractor)</span>
        </button>
        )}

        <button
          onClick={() => setActiveImportTab('export')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeImportTab === 'export'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-sky-500/10 text-sky-400 hover:text-sky-300 border border-sky-500/30'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>✦ Wish Exporter & Backup</span>
          <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-black/40 font-mono text-slate-300">
            {currentWishes.length}
          </span>
        </button>

        <button
          onClick={() => setActiveImportTab('file')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeImportTab === 'file'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Import Backup File (JSON / UIGF)</span>
        </button>

        <button
          onClick={() => setActiveImportTab('manual')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeImportTab === 'manual'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Manual Entry</span>
        </button>

        <button
          onClick={() => setActiveImportTab('demo')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeImportTab === 'demo'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load Demo Data</span>
        </button>

        <button
          onClick={() => setActiveImportTab('reset')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeImportTab === 'reset'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'bg-rose-500/10 text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 border border-rose-500/30'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Reset Everything to 0</span>
        </button>
      </div>

      {/* Tab 1: In-Game URL Import with Native Paimon's Ledger Extractor */}
      {activeImportTab === 'url' && !isAndroidApp && (
        <div className="acrylic-card rounded-3xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-amber-400" />
                <span>Paimon&apos;s Ledger Native Wish Extractor</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Directly retrieve and sync your official in-game wish history with zero third-party dependencies or external scripts.
              </p>
            </div>

            {/* If running in Windows Electron desktop app, show 1-click auto detect */}
            {isDesktopApp && (
              <button
                onClick={handleAutoDetectDesktop}
                disabled={isAutoDetecting}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 transition cursor-pointer flex items-center gap-2 disabled:opacity-50 shrink-0"
              >
                {isAutoDetecting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Auto-Detecting...</span>
                  </>
                ) : (
                  <>
                    <Monitor className="w-4 h-4" />
                    <span>✦ 1-Click Auto-Detect from Game</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Step-by-step instructions */}
          <div className="space-y-3 bg-[#0d1220] p-4 rounded-2xl border border-slate-800 text-xs text-slate-300">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-amber-400" />
                <span>Windows PC Instructions (Self-Contained PowerShell Extractor)</span>
              </h4>

              {/* Method toggle */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[10px]">
                <button
                  type="button"
                  onClick={() => setScriptType('inline')}
                  className={`px-2 py-0.5 rounded font-bold transition cursor-pointer ${
                    scriptType === 'inline' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Copy Command
                </button>
                <button
                  type="button"
                  onClick={() => setScriptType('download')}
                  className={`px-2 py-0.5 rounded font-bold transition cursor-pointer ${
                    scriptType === 'download' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Download Script
                </button>
              </div>
            </div>

            <ol className="list-decimal list-inside space-y-1.5 text-slate-300 leading-relaxed">
              <li>Launch <strong>Genshin Impact</strong> on PC (Global or China client).</li>
              <li>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-amber-300 font-mono">F3</kbd> to open Wishes, then click <strong>History</strong>.</li>
              <li>Wait for your in-game wish history entries to load completely.</li>
              {scriptType === 'inline' ? (
                <li>Open <strong>Windows PowerShell</strong>, paste this command and press Enter:</li>
              ) : (
                <>
                  <li>Download the script below into your <strong>Downloads</strong> folder (you can open it in Notepad to read it first).</li>
                  <li>
                    Open <strong>Windows PowerShell</strong>, paste the run command below and press Enter. Saved it somewhere else? Right-click the file, choose <strong>Copy as path</strong>, and use that path instead.
                  </li>
                </>
              )}
              <li>Paste the copied link into the box below and import.</li>
            </ol>

            {scriptType === 'download' && (
              <button
                type="button"
                onClick={handleDownloadScript}
                className="w-full flex items-center justify-center gap-2 bg-slate-950 hover:bg-slate-900 p-2.5 rounded-xl border border-slate-800 hover:border-amber-500/40 text-amber-300 text-xs font-bold transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download get-wish-url.ps1</span>
              </button>
            )}

            <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-[11px] text-sky-300">
              <span className="truncate flex-1 select-all">{activePsScript}</span>
              <button
                onClick={handleCopyScript}
                className="shrink-0 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 transition cursor-pointer flex items-center gap-1 text-[10px]"
              >
                {copiedScript ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedScript ? 'Copied!' : scriptType === 'inline' ? 'Copy Command' : 'Copy Run Command'}</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                Read-only and safe: it only reads the game's log and web cache files on disk to find your Wish History link, then copies it to your clipboard. It never touches game memory or the running game, and sends nothing anywhere.
              </span>
            </p>
          </div>

          {/* Dynamic Incremental Sync Mode Selector */}
          <div className="bg-[#0d1220] p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>Wish Ingestion &amp; Sync Mode</span>
              </span>
              <span className="text-[11px] font-semibold text-amber-300">
                {importMode === 'merge' ? '✦ Incremental Dynamic Sync (Recommended)' : '⚠️ Full Replace Mode'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1.5 ${
                  importMode === 'merge'
                    ? 'bg-amber-500/15 border-amber-500/60 text-white shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-amber-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Dynamic Incremental Sync</span>
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-mono">Recommended</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Only imports wishes pulled <strong>since your last sync</strong>. Never overwrites or loses historical pulls, preserving records indefinitely even after Hoyoverse deletes them from the in-game 6-month log!
                </p>
              </button>

              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1.5 ${
                  importMode === 'replace'
                    ? 'bg-rose-500/15 border-rose-500/60 text-white shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-rose-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Full Ledger Overwrite</span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Wipes your current wish ledger and replaces it entirely with the wishes found in this sync. (Warning: older wishes beyond 6 months will be permanently lost).
                </p>
              </button>
            </div>
          </div>

          {/* URL Input Form */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-300">
              Paste Extracted Wish History URL (authkey link):
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="https://public-operation-hk4e-sg.hoyoverse.com/gacha_info/api/getGachaLog?authkey=..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-mono"
              />
              <button
                onClick={handleUrlFetch}
                disabled={isFetchingUrl || !urlInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-md transition cursor-pointer flex items-center justify-center gap-2"
              >
                {isFetchingUrl ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Importing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Import Wishes</span>
                  </>
                )}
              </button>
            </div>

            {/* Fetch Progress Indicator */}
            {fetchProgress && (
              <div className="text-xs text-amber-300 flex items-center gap-2 font-mono py-1 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>{fetchProgress}</span>
              </div>
            )}

            {/* Status Feedback */}
            {urlStatus && (
              <div
                className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 border ${
                  urlStatus.success
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                }`}
              >
                {urlStatus.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>{urlStatus.message}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Dedicated Paimon's Ledger Wish Exporter & Backup Suite */}
      {activeImportTab === 'export' && (
        <div className="acrylic-card rounded-3xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Download className="w-5 h-5 text-amber-400" />
              <span>✦ Paimon&apos;s Ledger Wish Exporter & Backup Suite</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Own your data completely with zero lock-in. Export all your wish records in native JSON, universal open standard (UIGF 4.0), or Excel spreadsheet format.
            </p>
          </div>

          {/* Current Ledger Summary Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-[#0d1220] p-3 rounded-2xl border border-slate-800">
              <span className="text-[11px] text-slate-400">Total Wishes</span>
              <div className="text-xl font-black text-amber-300 font-mono mt-0.5">
                {currentWishes.length.toLocaleString()}
              </div>
            </div>
            <div className="bg-[#0d1220] p-3 rounded-2xl border border-slate-800">
              <span className="text-[11px] text-slate-400">Character Banner</span>
              <div className="text-xl font-black text-sky-300 font-mono mt-0.5">
                {charWishes.toLocaleString()}
              </div>
            </div>
            <div className="bg-[#0d1220] p-3 rounded-2xl border border-slate-800">
              <span className="text-[11px] text-slate-400">Weapon Banner</span>
              <div className="text-xl font-black text-orange-300 font-mono mt-0.5">
                {wepWishes.toLocaleString()}
              </div>
            </div>
            <div className="bg-[#0d1220] p-3 rounded-2xl border border-slate-800">
              <span className="text-[11px] text-slate-400">Standard / Chronicled</span>
              <div className="text-xl font-black text-purple-300 font-mono mt-0.5">
                {(stdWishes + chronWishes).toLocaleString()}
              </div>
            </div>
            <div className="bg-[#0d1220] p-3 rounded-2xl border border-slate-800">
              <span className="text-[11px] text-slate-400">5★ Items Pulled</span>
              <div className="text-xl font-black text-amber-400 font-mono mt-0.5">
                {fiveStarsCount}
              </div>
            </div>
          </div>

          {/* Dynamic Export Filter & Scope Bar */}
          <div className="bg-[#0d1220] p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-amber-400" />
                <span>Export Filter &amp; Scope</span>
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-amber-300">
                  {getWishesToExport().length} of {currentWishes.length} wishes selected
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* Banner filter pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {(['all', 'character', 'weapon', 'standard', 'chronicled'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setExportBannerFilter(b)}
                    className={`px-3 py-1 rounded-xl font-bold transition cursor-pointer text-xs ${
                      exportBannerFilter === b
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {b === 'all'
                      ? `All Banners (${currentWishes.length})`
                      : b === 'character'
                      ? `Character (${charWishes})`
                      : b === 'weapon'
                      ? `Weapon (${wepWishes})`
                      : b === 'standard'
                      ? `Standard (${stdWishes})`
                      : `Chronicled (${chronWishes})`}
                  </button>
                ))}
              </div>

              {/* Dynamic Delta Filter: Only wishes since last export */}
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={exportOnlyNewSinceLast}
                  onChange={(e) => setExportOnlyNewSinceLast(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-0 cursor-pointer"
                />
                <span>Only export wishes made since last export</span>
                {lastExportTimestamp && (
                  <span className="text-[10px] text-slate-500 font-mono">
                    ({new Date(lastExportTimestamp).toLocaleDateString()})
                  </span>
                )}
              </label>
            </div>
          </div>

          {/* Export Options Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Format 1: Native Paimon's Ledger Backup */}
            <div className="bg-[#0d1220] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <Database className="w-4 h-4 text-amber-400" />
                  <span>Paimon&apos;s Ledger Native Backup (.json)</span>
                </div>
                <p className="text-xs text-slate-400">
                  Full-fidelity JSON backup containing complete banner categorizations, timestamps, pity chains, and metadata.
                </p>
              </div>

              <button
                onClick={handleExportNativeJson}
                disabled={currentWishes.length === 0}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 shadow-md shadow-amber-500/20"
              >
                <Download className="w-4 h-4" />
                <span>Download Native Backup ({currentWishes.length} Wishes)</span>
              </button>
            </div>

            {/* Format 2: Universal Item & Gacha Format (UIGF 4.0) */}
            <div className="bg-[#0d1220] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Universal UIGF 4.0 Standard (.json)</span>
                </div>
                <p className="text-xs text-slate-400">
                  The official open-source community gacha standard. Fully compatible with other community trackers and backup analyzers.
                </p>
              </div>

              <button
                onClick={handleExportUigfJson}
                disabled={currentWishes.length === 0}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>Export Standard UIGF v4.0</span>
              </button>
            </div>

            {/* Format 3: Spreadsheet / Excel CSV */}
            <div className="bg-[#0d1220] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <FileSpreadsheet className="w-4 h-4 text-sky-400" />
                  <span>Microsoft Excel / Spreadsheet (.csv)</span>
                </div>
                <p className="text-xs text-slate-400">
                  Tabular CSV with UTF-8 BOM encoding. Opens instantly in Microsoft Excel, Google Sheets, or LibreOffice with full column styling.
                </p>
              </div>

              <button
                onClick={handleExportCsv}
                disabled={currentWishes.length === 0}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Download Spreadsheet CSV</span>
              </button>
            </div>

            {/* Format 4: Copy Tabular Data for Google Sheets */}
            <div className="bg-[#0d1220] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <Table className="w-4 h-4 text-purple-400" />
                  <span>Copy for Google Sheets (Clipboard TSV)</span>
                </div>
                <p className="text-xs text-slate-400">
                  Copies all wish rows as tab-separated values ready to paste directly into Google Sheets or Excel with <kbd className="px-1 py-0.5 rounded bg-slate-800 text-[10px] font-mono">Ctrl+V</kbd>.
                </p>
              </div>

              <button
                onClick={handleCopyTsvForSheets}
                disabled={currentWishes.length === 0}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/30 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {copiedCsv ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCsv ? 'Copied to Clipboard!' : 'Copy TSV for Google Sheets'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Import Backup File (JSON / UIGF) */}
      {activeImportTab === 'file' && (
        <div className="acrylic-card rounded-3xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-amber-400" />
              <span>Import Wish Backup File</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Restore your wish history from Paimon&apos;s Ledger native backups, standard UIGF 4.0/3.0/2.0 JSON files, or raw JSON wish arrays.
            </p>
          </div>

          {/* Sync Mode for File Import */}
          <div className="bg-[#0d1220] p-3.5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-slate-200">Import Mode:</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer flex items-center gap-1.5 ${
                  importMode === 'merge'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>Incremental Merge (Keep existing)</span>
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer flex items-center gap-1.5 ${
                  importMode === 'replace'
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <span>Full Replace</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Upload File */}
            <div className="bg-[#0d1220] p-6 rounded-2xl border border-dashed border-slate-700 flex flex-col items-center justify-center text-center space-y-3">
              <Upload className="w-10 h-10 text-amber-400" />
              <div>
                <h4 className="font-bold text-white text-sm">Upload JSON File</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select any .json backup file from your device
                </p>
              </div>
              <label className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-amber-300 border border-slate-700 transition cursor-pointer">
                <span>Select .json file</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Quick Export Redirection */}
            <div className="bg-[#0d1220] p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center space-y-3">
              <Download className="w-10 h-10 text-sky-400" />
              <div>
                <h4 className="font-bold text-white text-sm">Looking to Export Wishes?</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Our new Wish Exporter supports Native JSON, UIGF 4.0, and CSV formats
                </p>
              </div>
              <button
                onClick={() => setActiveImportTab('export')}
                className="px-4 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-xs font-bold text-sky-300 border border-sky-500/40 transition cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Open Wish Exporter Hub</span>
              </button>
            </div>
          </div>

          {/* Paste Raw JSON */}
          <div className="space-y-2 pt-2">
            <label className="block text-xs font-semibold text-slate-300">
              Or Paste Raw JSON Backup Content:
            </label>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="Paste JSON content here..."
              className="w-full h-32 px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-mono resize-none"
            />
            <div className="flex justify-between items-center">
              {fileError ? (
                <span className="text-xs text-rose-400 font-medium flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {fileError}
                </span>
              ) : (
                <span className="text-[11px] text-slate-500">
                  Supports Paimon&apos;s Ledger format, UIGF, and standard JSON wish arrays.
                </span>
              )}
              <button
                onClick={() => parseAndImportJson(jsonText)}
                disabled={!jsonText.trim()}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-md transition cursor-pointer"
              >
                Parse & Import JSON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Manual Wish Entry */}
      {activeImportTab === 'manual' && (
        <div className="acrylic-card rounded-3xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" />
              <span>Manual Wish Entry</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Add individual wishes directly to your ledger to log single pulls or adjust pity counters.
            </p>
          </div>

          <form onSubmit={handleAddManualWish} className="space-y-4 max-w-lg">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Banner Type</label>
                <select
                  value={manualBanner}
                  onChange={(e) => setManualBanner(e.target.value as BannerType)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="character">Character Event Wish</option>
                  <option value="weapon">Weapon Event Wish</option>
                  <option value="standard">Standard Wish</option>
                  <option value="chronicled">Chronicled Wish</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Star Rarity</label>
                <select
                  value={manualRarity}
                  onChange={(e) => setManualRarity(Number(e.target.value) as 3 | 4 | 5)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 font-bold"
                >
                  <option value={5} className="text-amber-400">5★ Legendary</option>
                  <option value={4} className="text-purple-400">4★ Rare</option>
                  <option value={3} className="text-sky-400">3★ Common</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Item Type</label>
                <select
                  value={manualItemType}
                  onChange={(e) => setManualItemType(e.target.value as 'character' | 'weapon')}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="character">Character</option>
                  <option value="weapon">Weapon</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Item Name</label>
                <input
                  type="text"
                  placeholder="e.g. Raiden Shogun, Rust"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!manualName.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-md transition cursor-pointer"
            >
              Add Wish to History
            </button>
          </form>
        </div>
      )}

      {/* Tab 5: Load Demo Data */}
      {activeImportTab === 'demo' && (
        <div className="acrylic-card rounded-3xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Load Realistic Sample Demo Data</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Populates your ledger with a rich history of sample wishes, pity chains, win/loss history, and Primogem logs to test all calculations and charts.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-2">
            <h4 className="font-bold flex items-center gap-1.5 text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Notice</span>
            </h4>
            <p className="text-slate-300">
              Loading demo data will append realistic demo wishes across Character, Weapon, Standard, and Chronicled banners.
            </p>
          </div>

          <button
            onClick={onResetDemoData}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-md transition cursor-pointer flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Load Demo Data Now</span>
          </button>
        </div>
      )}

      {/* Tab 6: Reset Everything to 0 */}
      {activeImportTab === 'reset' && (
        <div className="acrylic-card rounded-3xl p-6 border border-rose-500/30 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-rose-300 flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-rose-400" />
              <span>Reset Everything to Zero</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Start completely fresh: Clears all wish history, pity counters, Primogem logs, and sets your wallet to zero.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-200 space-y-2">
            <h4 className="font-bold flex items-center gap-1.5 text-rose-300">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Zero-Reset Permanent Guarantee</span>
            </h4>
            <p className="text-slate-300">
              Once you confirm, all records are cleared permanently from local and cloud storage. The app will never resurrect demo data automatically.
            </p>
          </div>

          <button
            onClick={() => setShowResetConfirm(true)}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/30 transition cursor-pointer flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset All Data to Zero</span>
          </button>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      <ResetConfirmModal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirmReset={() => {
          onResetEverythingToZero();
          setShowResetConfirm(false);
          setActiveImportTab(isAndroidApp ? 'manual' : 'url');
        }}
      />
    </div>
  );
};
