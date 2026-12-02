import {
  ArchiveRestore,
  Download,
  Layers,
  Moon,
  Printer,
  ShieldCheck,
  SlidersHorizontal,
  Sun
} from 'lucide-react'
import type { PrintSideMode, ThemeMode } from '@shared/types'

interface TopBarProps {
  theme: ThemeMode
  onToggleTheme: () => void
  activeTemplateName: string
  activePaperProfileName: string
  activePrintSide: PrintSideMode
  isEnhancementsOpen: boolean
  onToggleEnhancements: () => void
  sheetCount: number
  isSheetDrawerOpen: boolean
  onToggleSheetDrawer: () => void
  onBackupExport: () => void
  onBackupImport: () => void
  onOpenPrintPreview: () => void
  canPrint: boolean
}

const PRINT_SIDE_LABELS: Record<PrintSideMode, string> = {
  both: 'Both Sides',
  front_only: 'Front Only',
  back_only: 'Back Only'
}

export function TopBar({
  theme,
  onToggleTheme,
  activeTemplateName,
  activePaperProfileName,
  activePrintSide,
  isEnhancementsOpen,
  onToggleEnhancements,
  sheetCount,
  isSheetDrawerOpen,
  onToggleSheetDrawer,
  onBackupExport,
  onBackupImport,
  onOpenPrintPreview,
  canPrint
}: TopBarProps) {
  return (
    <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between gap-3 shrink-0 no-print shadow-xs dark:shadow-none transition-colors">
      {/* Brand */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center shadow-md shadow-emerald-950/20 font-black text-white text-xs tracking-tight">
          PVC
        </div>
        <div className="hidden sm:block">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-black tracking-wide uppercase text-slate-900 dark:text-white">
              CSC PVC Print Studio
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="w-3 h-3" /> Offline
            </span>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            300 DPI Precision • Millimeter Calibration
          </p>
        </div>
      </div>

      {/* Active Selection Info Pill */}
      <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] max-w-md truncate">
        <span className="font-bold text-emerald-700 dark:text-emerald-400 truncate max-w-[160px]">
          {activeTemplateName}
        </span>
        <span className="text-slate-300 dark:text-slate-700">•</span>
        <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[140px]">
          {activePaperProfileName}
        </span>
        <span className="text-slate-300 dark:text-slate-700">•</span>
        <span className="font-bold text-cyan-700 dark:text-cyan-400 shrink-0">
          {PRINT_SIDE_LABELS[activePrintSide]}
        </span>
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>

        <button
          onClick={onToggleEnhancements}
          title="Toggle Image Enhancements Drawer"
          className={`px-2.5 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
            isEnhancementsOpen
              ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Enhance</span>
        </button>

        <div className="flex items-center bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-1 gap-1">
          <button
            onClick={onBackupExport}
            title="Export local templates, favorites & calibration to .zip / .json"
            className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden md:inline">Backup</span>
          </button>
          <button
            onClick={onBackupImport}
            title="Restore templates & settings from .zip / .json backup"
            className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
          >
            <ArchiveRestore className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span className="hidden md:inline">Restore</span>
          </button>
        </div>

        <button
          onClick={onToggleSheetDrawer}
          className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
            isSheetDrawerOpen
              ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-300'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="hidden sm:inline">Sheet</span>
          <span className="px-1.5 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-black">
            {sheetCount}
          </span>
        </button>

        <button
          onClick={onOpenPrintPreview}
          disabled={!canPrint}
          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md shadow-emerald-950/20 transition-all"
        >
          <Printer className="w-4 h-4" />
          PRINT
        </button>
      </div>
    </header>
  )
}
