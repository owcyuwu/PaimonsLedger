import React, { useState, useId } from 'react';
import {
  X,
  FileSpreadsheet,
  Upload,
  Download,
  Copy,
  Check,
  AlertCircle,
  FileText,
  Table,
  Sparkles,
  ArrowRight,
  Database,
} from 'lucide-react';
import { PrimogemEntry, SOURCE_LABELS } from '../data/genshinData.ts';
import { PRIMO_SOURCES, PrimogemSource } from './SourceMultiSelector.tsx';

interface PrimogemSpreadsheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: PrimogemEntry[];
  currentWalletPrimos: number;
  onAppendEntries: (newEntries: PrimogemEntry[]) => void;
  onReplaceEntries: (allEntries: PrimogemEntry[]) => void;
  onUpdateWalletPrimos?: (newPrimos: number, entries?: PrimogemEntry[]) => void;
}

interface ParsedRowPreview {
  rawIndex: number;
  date: string;
  amount: number;
  source: PrimogemSource;
  note: string;
  isValid: boolean;
  error?: string;
}

export const PrimogemSpreadsheetModal: React.FC<PrimogemSpreadsheetModalProps> = ({
  isOpen,
  onClose,
  entries,
  currentWalletPrimos,
  onAppendEntries,
  onReplaceEntries,
  onUpdateWalletPrimos,
}) => {
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');

  // Input states
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [delimiter, setDelimiter] = useState<'auto' | '\t' | ',' | ';'>('auto');
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [syncWallet, setSyncWallet] = useState<boolean>(true);

  // Column mapping states
  const [hasHeader, setHasHeader] = useState(true);
  const [dateCol, setDateCol] = useState<number>(0);
  const [amountCol, setAmountCol] = useState<number>(1);
  const [sourceCol, setSourceCol] = useState<number>(2);
  const [noteCol, setNoteCol] = useState<number>(3);

  // UI feedback states
  const [copiedExport, setCopiedExport] = useState(false);
  const [importedSuccessMsg, setImportedSuccessMsg] = useState<string | null>(null);
  const [showErrorRows, setShowErrorRows] = useState(false);

  // Unique ID for file input accessibility
  const fileInputId = useId();

  if (!isOpen) return null;

  // Intelligent source mapping from spreadsheet text to PrimogemSource enum
  const mapTextToSource = (text: string): PrimogemSource => {
    const clean = (text || '').trim().toLowerCase();
    if (!clean) return 'other';

    // Direct match against source IDs
    for (const s of PRIMO_SOURCES) {
      if (s.id === clean || s.label.toLowerCase() === clean || s.shortLabel.toLowerCase() === clean) {
        return s.id;
      }
    }

    if (clean.includes('comm') || clean.includes('katheryne') || clean.includes('daily')) return 'daily_commissions';
    if (clean.includes('welkin') || clean.includes('moon') || clean.includes('blessing')) return 'welkin';
    if (clean.includes('abyss') || clean.includes('floor')) return 'abyss';
    if (clean.includes('theater') || clean.includes('imaginarium')) return 'theater';
    if (clean.includes('event') || clean.includes('flagship') || clean.includes('festival')) return 'events';
    if (clean.includes('chest') || clean.includes('explo') || clean.includes('oculi') || clean.includes('waypoint')) return 'exploration';
    if (clean.includes('quest') || clean.includes('archon') || clean.includes('story') || clean.includes('achieve')) return 'quests';
    if (clean.includes('code') || clean.includes('stream') || clean.includes('gift') || clean.includes('redeem')) return 'codes';
    if (clean.includes('maint') || clean.includes('update') || clean.includes('compensation') || clean.includes('bug')) return 'maintenance';
    if (clean.includes('battle') || clean.includes('pass') || clean.includes('bp') || clean.includes('gnostic')) return 'battle_pass';
    if (clean.includes('shop') || clean.includes('bargain') || clean.includes('stardust') || clean.includes('starglitter')) return 'shop';

    return 'other';
  };

  // Date parsing helper
  const normalizeDate = (val: string): string | null => {
    if (!val) return null;
    const clean = val.trim().replace(/"/g, '');
    
    // YYYY-MM-DD or YYYY/MM/DD
    const isoMatch = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (isoMatch) {
      const y = isoMatch[1];
      const m = isoMatch[2].padStart(2, '0');
      const d = isoMatch[3].padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    // MM/DD/YYYY or DD/MM/YYYY
    const slashMatch = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
    if (slashMatch) {
      const part1 = parseInt(slashMatch[1], 10);
      const part2 = parseInt(slashMatch[2], 10);
      const y = slashMatch[3];
      // If part1 > 12, it must be DD/MM/YYYY
      if (part1 > 12) {
        return `${y}-${String(part2).padStart(2, '0')}-${String(part1).padStart(2, '0')}`;
      }
      // Default to MM/DD/YYYY
      return `${y}-${String(part1).padStart(2, '0')}-${String(part2).padStart(2, '0')}`;
    }

    // Attempt JS Date constructor fallback
    const d = new Date(clean);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split('T')[0];
    }

    return null;
  };

  // Split lines respecting CSV quotes
  const parseCSVLine = (line: string, activeSep: string): string[] => {
    if (activeSep === '\t') {
      return line.split('\t').map((c) => c.trim().replace(/^"|"$/g, ''));
    }

    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === activeSep && !inQuotes) {
        result.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
    return result;
  };

  // Determine delimiter
  const lines = rawText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  let effectiveSep = delimiter === 'auto' ? ',' : delimiter;
  if (delimiter === 'auto' && lines.length > 0) {
    const firstLine = lines[0];
    const tabs = (firstLine.match(/\t/g) || []).length;
    const commas = (firstLine.match(/,/g) || []).length;
    const semis = (firstLine.match(/;/g) || []).length;

    if (tabs >= commas && tabs >= semis && tabs > 0) effectiveSep = '\t';
    else if (semis > commas && semis > 0) effectiveSep = ';';
    else effectiveSep = ',';
  }

  // Parse sample row for header columns
  const firstRowCols = lines.length > 0 ? parseCSVLine(lines[0], effectiveSep) : [];

  // Parse all rows into preview items
  const startIndex = hasHeader && lines.length > 1 ? 1 : 0;
  const parsedRows: ParsedRowPreview[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const rowCols = parseCSVLine(lines[i], effectiveSep);
    if (rowCols.length === 0 || rowCols.every((c) => !c.trim())) continue;

    const rawDate = rowCols[dateCol] || '';
    const rawAmt = rowCols[amountCol] || '';
    const rawSrc = rowCols[sourceCol] || '';
    const rawNote = rowCols[noteCol] || '';

    const cleanDate = normalizeDate(rawDate);
    const cleanAmt = parseInt(rawAmt.replace(/[^0-9-]/g, ''), 10);
    const cleanSrc = mapTextToSource(rawSrc);

    let isValid = true;
    let error: string | undefined;

    if (!cleanDate) {
      isValid = false;
      error = `Invalid date '${rawDate}'`;
    } else if (isNaN(cleanAmt) || cleanAmt <= 0) {
      isValid = false;
      error = `Invalid amount '${rawAmt}' (must be positive number)`;
    }

    parsedRows.push({
      rawIndex: i + 1,
      date: cleanDate || rawDate || 'Invalid Date',
      amount: isNaN(cleanAmt) ? 0 : cleanAmt,
      source: cleanSrc,
      note: rawNote,
      isValid,
      error,
    });
  }

  const validRows = parsedRows.filter((r) => r.isValid);
  const invalidRows = parsedRows.filter((r) => !r.isValid);
  const totalImportPrimos = validRows.reduce((acc, r) => acc + r.amount, 0);

  // File drop/upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setRawText(content);
        // Auto-detect headers from first line
        const top = content.split(/\r?\n/)[0] || '';
        const lower = top.toLowerCase();
        if (
          lower.includes('date') ||
          lower.includes('amount') ||
          lower.includes('primo') ||
          lower.includes('source')
        ) {
          setHasHeader(true);
        }
      }
    };
    reader.readAsText(file);
  };

  // Commit Import
  const handleCommitImport = () => {
    if (validRows.length === 0) return;

    const newEntries: PrimogemEntry[] = validRows.map((row, idx) => ({
      id: `imported-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`,
      date: row.date,
      amount: row.amount,
      source: row.source,
      note: row.note ? row.note : `Imported from spreadsheet (${row.date})`,
    }));

    if (importMode === 'replace') {
      onReplaceEntries(newEntries);
      if (syncWallet && onUpdateWalletPrimos) {
        onUpdateWalletPrimos(totalImportPrimos, newEntries);
      }
      setImportedSuccessMsg(
        `Successfully replaced ledger with ${newEntries.length} entries (+${totalImportPrimos.toLocaleString()} Primogems)!`
      );
    } else {
      onAppendEntries(newEntries);
      if (syncWallet && onUpdateWalletPrimos) {
        onUpdateWalletPrimos(currentWalletPrimos + totalImportPrimos, newEntries);
      }
      setImportedSuccessMsg(
        `Successfully appended ${newEntries.length} new entries (+${totalImportPrimos.toLocaleString()} Primogems)!`
      );
    }

    setTimeout(() => {
      setImportedSuccessMsg(null);
      onClose();
    }, 1400);
  };

  // Export to CSV function
  const handleExportCSV = () => {
    const headers = ['Date', 'Amount', 'Source ID', 'Source Category', 'Notes'];
    const rows = entries.map((e) => {
      const meta = SOURCE_LABELS[e.source] || { label: e.source };
      const safeNote = (e.note || '').replace(/"/g, '""');
      return `"${e.date}",${e.amount},"${e.source}","${meta.label}","${safeNote}"`;
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `paimons_ledger_primogems_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Download Blank Template CSV
  const handleDownloadTemplate = () => {
    const today = new Date().toISOString().split('T')[0];
    const templateContent =
      '\uFEFF' +
      [
        'Date,Amount,Source,Notes',
        `${today},60,Daily Commissions,4 Commissions and Katheryne bonus`,
        `${today},90,Welkin Moon,Blessing of the Welkin Moon Daily Login`,
        `${today},800,Spiral Abyss,Floor 9 to 12 36 Stars Clear`,
        `${today},1000,Events,Version Flagship Event Completion`,
        `${today},300,Redeem Codes,Version Livestream Program Code`,
        `${today},450,Exploration,Chests and Pyroculi in Natlan`,
      ].join('\r\n');

    const blob = new Blob([templateContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'primogems_import_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy Tab-Separated Data for Google Sheets / Excel
  const handleCopyClipboardForSheets = () => {
    const headers = ['Date', 'Amount', 'Source', 'Notes'];
    const rows = entries.map((e) => {
      const meta = SOURCE_LABELS[e.source] || { label: e.source };
      return [e.date, e.amount, meta.label, e.note || ''].join('\t');
    });

    const tsvContent = [headers.join('\t'), ...rows].join('\n');
    navigator.clipboard.writeText(tsvContent).then(() => {
      setCopiedExport(true);
      setTimeout(() => setCopiedExport(false), 2000);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#111728] rounded-3xl border border-slate-700 w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-[#151c32]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-lg text-white">Primogem Spreadsheet Hub</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Sheets & Excel
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Import from Google Sheets, Microsoft Excel, CSV, or TSV with live column mapping.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-[#0e1322] px-6">
          <button
            onClick={() => setActiveTab('import')}
            className={`py-3.5 px-4 font-bold text-xs border-b-2 flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'import'
                ? 'border-amber-400 text-amber-300 bg-amber-400/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Import Spreadsheet</span>
            {validRows.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-300 font-mono">
                {validRows.length} rows
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`py-3.5 px-4 font-bold text-xs border-b-2 flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'export'
                ? 'border-amber-400 text-amber-300 bg-amber-400/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Export & Templates</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono">
              {entries.length} logs
            </span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {importedSuccessMsg && (
            <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{importedSuccessMsg}</span>
            </div>
          )}

          {activeTab === 'import' && (
            <div className="space-y-5">
              {/* Step 1: Input source (Upload file or direct paste) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* File Upload Box */}
                <div className="bg-[#141b2f] p-4 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                      <Upload className="w-4 h-4 text-amber-400" />
                      <span>Option A: Upload File (.csv, .tsv, .txt)</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Choose an exported CSV or TSV file from your computer or phone.
                    </p>
                  </div>

                  <label
                    htmlFor={fileInputId}
                    className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-700 hover:border-amber-500/60 rounded-xl bg-slate-900/50 hover:bg-slate-900/80 transition cursor-pointer text-center group"
                  >
                    <FileSpreadsheet className="w-6 h-6 text-slate-500 group-hover:text-amber-400 mb-1 transition" />
                    <span className="text-xs font-semibold text-slate-300 group-hover:text-white">
                      {fileName ? fileName : 'Click to select CSV / TSV file'}
                    </span>
                    <span className="text-[10px] text-slate-500 mt-0.5">
                      Supports comma or tab delimited sheets
                    </span>
                    <input
                      id={fileInputId}
                      type="file"
                      accept=".csv,.tsv,.txt"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Direct Paste Box */}
                <div className="bg-[#141b2f] p-4 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                      <Copy className="w-4 h-4 text-sky-400" />
                      <span>Option B: Paste Directly from Sheets / Excel</span>
                    </div>
                    {rawText && (
                      <button
                        onClick={() => {
                          setRawText('');
                          setFileName(null);
                        }}
                        className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Select rows in Google Sheets or Excel, press <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[10px]">Ctrl+C</kbd>, and paste here!
                  </p>

                  <textarea
                    value={rawText}
                    onChange={(e) => {
                      setRawText(e.target.value);
                      if (fileName) setFileName(null);
                    }}
                    placeholder={`Date\tAmount\tSource\tNotes\n2026-10-31\t60\tDaily Commissions\tKatheryne\n2026-10-31\t90\tWelkin Moon\tDaily login`}
                    className="w-full h-24 bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-500/80 resize-none"
                  />
                </div>
              </div>

              {/* Parsing Settings & Column Mapping */}
              {lines.length > 0 && (
                <div className="bg-[#141b2f] p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <Table className="w-4 h-4 text-amber-400" />
                      <span className="font-bold text-xs text-white">Column Mapping & Parser Options</span>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      {/* Delimiter */}
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <span>Delimiter:</span>
                        <select
                          value={delimiter}
                          onChange={(e) => setDelimiter(e.target.value as any)}
                          className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none"
                        >
                          <option value="auto">Auto-detect ({effectiveSep === '\t' ? 'Tab' : effectiveSep === ';' ? 'Semicolon' : 'Comma'})</option>
                          <option value="&#9;">Tab (\t)</option>
                          <option value=",">Comma (,)</option>
                          <option value=";">Semicolon (;)</option>
                        </select>
                      </div>

                      {/* Header Row Toggle */}
                      <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={hasHeader}
                          onChange={(e) => setHasHeader(e.target.checked)}
                          className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
                        />
                        <span>First row has column headers</span>
                      </label>
                    </div>
                  </div>

                  {/* Column Selectors */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                        Date Column:
                      </label>
                      <select
                        value={dateCol}
                        onChange={(e) => setDateCol(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:border-amber-500 focus:outline-none"
                      >
                        {firstRowCols.map((col, idx) => (
                          <option key={idx} value={idx}>
                            Col {idx + 1}: {col ? `"${col}"` : `Column ${idx + 1}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                        Amount / Primos Column:
                      </label>
                      <select
                        value={amountCol}
                        onChange={(e) => setAmountCol(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:border-amber-500 focus:outline-none"
                      >
                        {firstRowCols.map((col, idx) => (
                          <option key={idx} value={idx}>
                            Col {idx + 1}: {col ? `"${col}"` : `Column ${idx + 1}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                        Source Category Column:
                      </label>
                      <select
                        value={sourceCol}
                        onChange={(e) => setSourceCol(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:border-amber-500 focus:outline-none"
                      >
                        {firstRowCols.map((col, idx) => (
                          <option key={idx} value={idx}>
                            Col {idx + 1}: {col ? `"${col}"` : `Column ${idx + 1}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                        Notes / Memo Column:
                      </label>
                      <select
                        value={noteCol}
                        onChange={(e) => setNoteCol(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:border-amber-500 focus:outline-none"
                      >
                        {firstRowCols.map((col, idx) => (
                          <option key={idx} value={idx}>
                            Col {idx + 1}: {col ? `"${col}"` : `Column ${idx + 1}`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Summary Metric Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-3">
                      <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs">
                        <span className="text-slate-400">Valid Rows: </span>
                        <strong className="text-emerald-400 font-mono">{validRows.length}</strong>
                      </div>

                      <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs">
                        <span className="text-slate-400">Total Primogems: </span>
                        <strong className="text-amber-300 font-mono">+{totalImportPrimos.toLocaleString()}</strong>
                      </div>

                      {invalidRows.length > 0 && (
                        <button
                          onClick={() => setShowErrorRows(!showErrorRows)}
                          className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold hover:bg-rose-500/20 transition cursor-pointer flex items-center gap-1.5"
                        >
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{invalidRows.length} skipped rows ({showErrorRows ? 'hide' : 'inspect'})</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Error breakdown table if toggled */}
                  {showErrorRows && invalidRows.length > 0 && (
                    <div className="p-3 bg-rose-950/30 border border-rose-500/30 rounded-xl space-y-1.5 text-xs text-rose-200 max-h-36 overflow-y-auto">
                      <div className="font-bold text-[11px] text-rose-400 uppercase tracking-wider">
                        Skipped or Invalid Rows:
                      </div>
                      {invalidRows.map((err, idx) => (
                        <div key={idx} className="font-mono text-[11px] text-rose-300">
                          Row {err.rawIndex}: {err.error}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Live Table Preview */}
                  {validRows.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                        <span>Data Preview (First {Math.min(10, validRows.length)} of {validRows.length} records):</span>
                        <span className="text-[11px] text-slate-500">Auto-formatted</span>
                      </div>

                      <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900/60 max-h-48 overflow-y-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-mono text-[11px] sticky top-0">
                            <tr>
                              <th className="py-2 px-3">Date</th>
                              <th className="py-2 px-3">Amount</th>
                              <th className="py-2 px-3">Detected Source</th>
                              <th className="py-2 px-3">Notes</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300 text-[11px]">
                            {validRows.slice(0, 10).map((row, idx) => {
                              const meta = SOURCE_LABELS[row.source] || { label: row.source };
                              return (
                                <tr key={idx} className="hover:bg-slate-800/40">
                                  <td className="py-1.5 px-3 text-slate-400">{row.date}</td>
                                  <td className="py-1.5 px-3 text-amber-300 font-bold">
                                    +{row.amount.toLocaleString()}
                                  </td>
                                  <td className="py-1.5 px-3">
                                    <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200">
                                      {meta.label}
                                    </span>
                                  </td>
                                  <td className="py-1.5 px-3 text-slate-400 truncate max-w-xs font-sans">
                                    {row.note || '—'}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Mode and Sync Options */}
                  <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-2xl space-y-3">
                    <div className="text-xs font-bold text-slate-200 flex items-center gap-2">
                      <Database className="w-4 h-4 text-amber-400" />
                      <span>Import Destination Mode</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <label
                        className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition ${
                          importMode === 'append'
                            ? 'bg-amber-500/10 border-amber-500/50 text-white'
                            : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name="importMode"
                          checked={importMode === 'append'}
                          onChange={() => setImportMode('append')}
                          className="mt-0.5 text-amber-500 focus:ring-0"
                        />
                        <div>
                          <div className="font-bold text-amber-300">Append to Existing Records</div>
                          <div className="text-[11px] text-slate-400">
                            Keep your current {entries.length} log entries and add the {validRows.length} new entries to your ledger.
                          </div>
                        </div>
                      </label>

                      <label
                        className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition ${
                          importMode === 'replace'
                            ? 'bg-rose-500/10 border-rose-500/50 text-white'
                            : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name="importMode"
                          checked={importMode === 'replace'}
                          onChange={() => setImportMode('replace')}
                          className="mt-0.5 text-rose-500 focus:ring-0"
                        />
                        <div>
                          <div className="font-bold text-rose-300">Replace Entire History</div>
                          <div className="text-[11px] text-slate-400">
                            Wipes existing records and sets your Primogem ledger history exclusively to the imported spreadsheet.
                          </div>
                        </div>
                      </label>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none pt-1">
                      <input
                        type="checkbox"
                        checked={syncWallet}
                        onChange={(e) => setSyncWallet(e.target.checked)}
                        className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
                      />
                      <span>
                        Also synchronize Primogem wallet balance (
                        {importMode === 'replace'
                          ? `Set wallet count to +${totalImportPrimos.toLocaleString()}`
                          : `Add +${totalImportPrimos.toLocaleString()} to current wallet (${currentWalletPrimos.toLocaleString()} → ${(currentWalletPrimos + totalImportPrimos).toLocaleString()})`}
                        )
                      </span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-5">
              {/* Quick actions row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Export CSV */}
                <div className="bg-[#141b2f] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <Download className="w-4 h-4 text-amber-400" />
                      <span>Download Ledger as CSV</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Exports all {entries.length} primogem logs into a UTF-8 CSV file with Excel-compatible BOM.
                    </p>
                  </div>

                  <button
                    onClick={handleExportCSV}
                    disabled={entries.length === 0}
                    className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-amber-500/20"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download CSV ({entries.length} Entries)</span>
                  </button>
                </div>

                {/* 2. Copy for Google Sheets / Excel */}
                <div className="bg-[#141b2f] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <Copy className="w-4 h-4 text-sky-400" />
                      <span>Copy for Google Sheets</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Copies all rows as tab-separated values ready to paste directly into Google Sheets or Excel.
                    </p>
                  </div>

                  <button
                    onClick={handleCopyClipboardForSheets}
                    disabled={entries.length === 0}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {copiedExport ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300">Copied to Clipboard!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Tabular Data</span>
                      </>
                    )}
                  </button>
                </div>

                {/* 3. Download Blank Template */}
                <div className="bg-[#141b2f] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      <span>Blank Import Template</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Get a pre-formatted template with standard column headers and sample Genshin earnings rows.
                    </p>
                  </div>

                  <button
                    onClick={handleDownloadTemplate}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Blank Template</span>
                  </button>
                </div>
              </div>

              {/* Supported Source Reference Card */}
              <div className="bg-[#141b2f] p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Recognized Category & Source Keywords in Spreadsheets</span>
                </div>
                <p className="text-xs text-slate-400">
                  Our parser automatically recognizes standard Genshin terms in your spreadsheet's Source column:
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1">
                  {PRIMO_SOURCES.map((src) => (
                    <div
                      key={src.id}
                      className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2"
                    >
                      <span className="text-sm">{src.icon}</span>
                      <div className="truncate">
                        <div className="text-xs font-semibold text-slate-200 truncate">{src.label}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{src.id}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-[#151c32] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            {activeTab === 'import' ? (
              validRows.length > 0 ? (
                <span>
                  Ready to import <strong className="text-white">{validRows.length}</strong> entries (
                  <strong className="text-amber-300">+{totalImportPrimos.toLocaleString()} Primos</strong>)
                </span>
              ) : (
                <span>Upload a file or paste spreadsheet rows to begin</span>
              )
            ) : (
              <span>Your ledger currently contains <strong className="text-white">{entries.length}</strong> entries</span>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
            >
              Close
            </button>

            {activeTab === 'import' && (
              <button
                onClick={handleCommitImport}
                disabled={validRows.length === 0}
                className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
              >
                <span>{importMode === 'replace' ? 'Replace Ledger' : 'Import Entries'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
