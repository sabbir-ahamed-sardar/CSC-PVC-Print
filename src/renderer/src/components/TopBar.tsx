import { ArchiveRestore, Download, Layers, Printer, ShieldCheck } from 'lucide-react'

interface TopBarProps {
  sheetCount: number
  isSheetDrawerOpen: boolean
  onToggleSheetDrawer: () => void
  onBackupExport: () => void
  onBackupImport: () => void
  onOpenPrintPreview: () => void
  canPrint: boolean
}

export function TopBar({
  sheetCount,
  isSheetDrawerOpen,
  onToggleSheetDrawer,
  onBackupExport,
  onBackupImport,
  onOpenPrintPreview,
  canPrint
}: TopBarProps) {
  return (
    <header className="h-14 bg-gray-900 border-b border-gray-800 px-4 flex items-center justify-between shrink-0 no-print">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-950/50 font-black text-white text-sm">
          PVC
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-black tracking-wide uppercase text-white">
              CSC PVC Print Studio
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="w-3 h-3" /> 100% Offline
            </span>
          </div>
          <p className="text-[10px] text-gray-500 font-medium">
            Local Templates • Precision DPI Cropping • Millimeter Calibration
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center bg-gray-950 border border-gray-800 rounded-xl p-1 gap-1">
          <button
            onClick={onBackupExport}
            title="Export local templates, favorites & calibration to .zip / .json"
            className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-gray-300 hover:text-white hover:bg-gray-800 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            Backup Design
          </button>
          <button
            onClick={onBackupImport}
            title="Restore templates & settings from .zip / .json backup"
            className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-gray-300 hover:text-white hover:bg-gray-800 flex items-center gap-1.5 transition-colors"
          >
            <ArchiveRestore className="w-3.5 h-3.5 text-sky-400" />
            Restore
          </button>
        </div>

        <button
          onClick={onToggleSheetDrawer}
          className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
            isSheetDrawerOpen
              ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
              : 'bg-gray-800 border-gray-700 hover:border-gray-600 text-gray-200'
          }`}
        >
          <Layers className="w-4 h-4 text-indigo-400" />
          <span>Sheet Manager</span>
          <span className="px-1.5 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-black">
            {sheetCount}
          </span>
        </button>

        <button
          onClick={onOpenPrintPreview}
          disabled={!canPrint}
          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-950/50 transition-all"
        >
          <Printer className="w-4 h-4" />
          PRINT
        </button>
      </div>
    </header>
  )
}
