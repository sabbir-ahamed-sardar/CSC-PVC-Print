import { CopyPlus, Layers, Printer, Trash2, X } from 'lucide-react'
import type { SheetQueueItem } from '@shared/types'

interface SheetManagerDrawerProps {
  items: SheetQueueItem[]
  onDuplicate: (id: string) => void
  onRemove: (id: string) => void
  onClear: () => void
  onPrintSheet: () => void
  onClose: () => void
}

export function SheetManagerDrawer({
  items,
  onDuplicate,
  onRemove,
  onClear,
  onPrintSheet,
  onClose
}: SheetManagerDrawerProps) {
  return (
    <aside className="w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shrink-0 no-print shadow-sm dark:shadow-none transition-colors">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Sheet Queue ({items.length})
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Arrange multiple cards onto A4 / 4×6 sheets
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar">
        {items.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center px-4 text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-950/40">
            <Layers className="w-7 h-7 mb-2 opacity-40" />
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Sheet Queue is Empty
            </p>
            <p className="text-[10px] mt-1">
              Click &ldquo;Add to Sheet&rdquo; on any cropped card to batch multiple
              different IDs onto one A4 or 4×6 sheet.
            </p>
          </div>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 truncate">
                  #{idx + 1} • {item.templateName}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => onDuplicate(item.id)}
                    title="Duplicate card on sheet"
                    className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-600/20 text-slate-600 dark:text-slate-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                  >
                    <CopyPlus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onRemove(item.id)}
                    title="Remove from sheet"
                    className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-600/20 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <div className="bg-white rounded overflow-hidden aspect-[86/54] border border-slate-200 dark:border-slate-800">
                  <img
                    src={item.frontDataUrl}
                    alt="Front"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="bg-white rounded overflow-hidden aspect-[86/54] border border-slate-200 dark:border-slate-800">
                  {item.backDataUrl ? (
                    <img
                      src={item.backDataUrl}
                      alt="Back"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[9px] text-slate-500 bg-slate-100">
                      Single Side
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50 dark:bg-slate-950/60">
        <button
          onClick={onPrintSheet}
          disabled={items.length === 0}
          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-xs"
        >
          <Printer className="w-4 h-4" /> Print Batch ({items.length})
        </button>
        {items.length > 0 && (
          <button
            onClick={onClear}
            className="w-full py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-600/20 hover:text-rose-600 dark:hover:text-rose-300 text-slate-600 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider transition-colors"
          >
            Clear All Queued Cards
          </button>
        )}
      </div>
    </aside>
  )
}
