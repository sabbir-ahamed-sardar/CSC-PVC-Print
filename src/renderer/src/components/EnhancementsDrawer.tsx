import { PanelRightClose, RotateCcw, Sparkles } from 'lucide-react'
import type { ImageAdjustments, TextBoldLevel } from '@shared/types'
import { DEFAULT_IMAGE_ADJUSTMENTS } from '@renderer/engine/cardProcessor'

interface EnhancementsDrawerProps {
  isOpen: boolean
  onClose: () => void
  adjustments: ImageAdjustments
  onChangeAdjustments: (next: ImageAdjustments) => void
}

export function EnhancementsDrawer({
  isOpen,
  onClose,
  adjustments,
  onChangeAdjustments
}: EnhancementsDrawerProps) {
  if (!isOpen) return null

  const updateAdj = <K extends keyof ImageAdjustments>(
    key: K,
    val: ImageAdjustments[K]
  ) => {
    onChangeAdjustments({ ...adjustments, [key]: val })
  }

  const isModified =
    adjustments.brightness !== DEFAULT_IMAGE_ADJUSTMENTS.brightness ||
    adjustments.contrast !== DEFAULT_IMAGE_ADJUSTMENTS.contrast ||
    adjustments.saturation !== DEFAULT_IMAGE_ADJUSTMENTS.saturation ||
    adjustments.temperature !== DEFAULT_IMAGE_ADJUSTMENTS.temperature ||
    adjustments.sharpness !== DEFAULT_IMAGE_ADJUSTMENTS.sharpness ||
    adjustments.textBoldLevel !== DEFAULT_IMAGE_ADJUSTMENTS.textBoldLevel

  return (
    <aside className="w-72 bg-white dark:bg-slate-900/95 border-l border-slate-200 dark:border-slate-800 flex flex-col shrink-0 min-h-0 no-print shadow-sm dark:shadow-none transition-colors">
      <div className="h-12 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <span className="text-[11px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Card Enhancements
        </span>
        <div className="flex items-center gap-1.5">
          {isModified && (
            <button
              onClick={() => onChangeAdjustments(DEFAULT_IMAGE_ADJUSTMENTS)}
              title="Reset all adjustments"
              className="px-2 py-1 rounded-lg text-[9px] font-bold uppercase text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
          <button
            onClick={onClose}
            title="Collapse Inspector"
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 space-y-3.5">
          {(
            [
              { key: 'brightness', label: 'Brightness', min: 50, max: 150, unit: '%' },
              { key: 'contrast', label: 'Contrast', min: 50, max: 150, unit: '%' },
              { key: 'saturation', label: 'Saturation', min: 0, max: 200, unit: '%' },
              { key: 'temperature', label: 'Temperature', min: -100, max: 100, unit: '' },
              {
                key: 'sharpness',
                label: 'Sharpness / Denoise',
                min: -100,
                max: 100,
                unit: ''
              }
            ] as const
          ).map((s) => (
            <div key={s.key} className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                <span>{s.label}</span>
                <span className="text-slate-900 dark:text-white font-mono bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                  {adjustments[s.key]}
                  {s.unit}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                value={adjustments[s.key]}
                onChange={(e) => updateAdj(s.key, parseInt(e.target.value, 10))}
                className="w-full accent-emerald-600 dark:accent-emerald-500 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Text Crispness
            </span>
            <span className="text-[9px] text-slate-500">Preserves photo skin tones</span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(['none', 'normal', 'bold', 'extra'] as TextBoldLevel[]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => updateAdj('textBoldLevel', lvl)}
                className={`py-1.5 rounded-lg text-[9px] font-black uppercase border transition-all ${
                  adjustments.textBoldLevel === lvl
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[10px] leading-relaxed text-slate-500 dark:text-slate-400 px-1">
          Enhancements apply non-destructively in real time at 300 DPI before adding to
          Sheet Manager or Print Studio.
        </p>
      </div>
    </aside>
  )
}
