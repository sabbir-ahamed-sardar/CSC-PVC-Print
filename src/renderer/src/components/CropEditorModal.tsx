import { useEffect, useRef, useState } from 'react'
import { Check, Crop, RotateCw, Save, X } from 'lucide-react'
import type { CardTemplate, RelativeBox, RotationDeg, TemplateCategory } from '@shared/types'

interface CropEditorModalProps {
  mode: 'recrop-single' | 'template-builder'
  title: string
  previewDataUrl: string
  sourceWidth: number
  sourceHeight: number
  initialSide?: 'front' | 'back'
  initialFrontCrop?: RelativeBox
  initialBackCrop?: RelativeBox
  initialTemplate?: CardTemplate | null
  onApplySingle?: (side: 'front' | 'back', crop: RelativeBox) => void
  onSaveTemplate?: (template: CardTemplate) => void
  onClose: () => void
}

type DragHandle = 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'draw'

const DEFAULT_FRONT: RelativeBox = { rx: 0.08, ry: 0.7, rw: 0.42, rh: 0.22 }
const DEFAULT_BACK: RelativeBox = { rx: 0.51, ry: 0.7, rw: 0.42, rh: 0.22 }

function clampBox(b: RelativeBox): RelativeBox {
  const rw = Math.max(0.02, Math.min(1, b.rw))
  const rh = Math.max(0.02, Math.min(1, b.rh))
  const rx = Math.max(0, Math.min(1 - rw, b.rx))
  const ry = Math.max(0, Math.min(1 - rh, b.ry))
  return { rx, ry, rw, rh }
}

export function CropEditorModal({
  mode,
  title,
  previewDataUrl,
  sourceWidth,
  sourceHeight,
  initialSide = 'front',
  initialFrontCrop,
  initialBackCrop,
  initialTemplate,
  onApplySingle,
  onSaveTemplate,
  onClose
}: CropEditorModalProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeSide, setActiveSide] = useState<'front' | 'back'>(initialSide)
  const [frontBox, setFrontBox] = useState<RelativeBox>(
    initialFrontCrop ?? initialTemplate?.relCropFront ?? DEFAULT_FRONT
  )
  const [backBox, setBackBox] = useState<RelativeBox>(
    initialBackCrop ?? initialTemplate?.relCropBack ?? DEFAULT_BACK
  )

  const [tplName, setTplName] = useState(
    initialTemplate && !initialTemplate.isOfficial
      ? initialTemplate.name
      : initialTemplate
        ? `${initialTemplate.name} (CUSTOM)`
        : 'CUSTOM ID CARD'
  )
  const [tplCategory, setTplCategory] = useState<TemplateCategory>(
    initialTemplate?.category ?? 'custom'
  )
  const [cardW, setCardW] = useState(initialTemplate?.card.w ?? 86)
  const [cardH, setCardH] = useState(initialTemplate?.card.h ?? 54)
  const [rotF, setRotF] = useState<RotationDeg>(initialTemplate?.cropFrontRotation ?? 0)
  const [rotB, setRotB] = useState<RotationDeg>(initialTemplate?.cropBackRotation ?? 0)

  const dragRef = useRef<{
    handle: DragHandle
    startX: number
    startY: number
    orig: RelativeBox
  } | null>(null)

  const currentBox = activeSide === 'front' ? frontBox : backBox
  const setCurrentBox = (next: RelativeBox) => {
    const clamped = clampBox(next)
    if (activeSide === 'front') setFrontBox(clamped)
    else setBackBox(clamped)
  }

  const getRelPoint = (clientX: number, clientY: number) => {
    const el = containerRef.current
    if (!el) return { x: 0, y: 0 }
    const rect = el.getBoundingClientRect()
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    }
  }

  const startDrag = (e: React.MouseEvent, handle: DragHandle) => {
    e.preventDefault()
    e.stopPropagation()
    const pt = getRelPoint(e.clientX, e.clientY)
    dragRef.current = {
      handle,
      startX: pt.x,
      startY: pt.y,
      orig: { ...currentBox }
    }
  }

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const drag = dragRef.current
      if (!drag) return
      const pt = getRelPoint(e.clientX, e.clientY)
      const dx = pt.x - drag.startX
      const dy = pt.y - drag.startY
      const o = drag.orig

      if (drag.handle === 'move') {
        setCurrentBox({ rx: o.rx + dx, ry: o.ry + dy, rw: o.rw, rh: o.rh })
      } else if (drag.handle === 'draw') {
        const x1 = Math.min(drag.startX, pt.x)
        const y1 = Math.min(drag.startY, pt.y)
        const rw = Math.max(0.02, Math.abs(pt.x - drag.startX))
        const rh = Math.max(0.02, Math.abs(pt.y - drag.startY))
        setCurrentBox({ rx: x1, ry: y1, rw, rh })
      } else if (drag.handle === 'se') {
        setCurrentBox({ rx: o.rx, ry: o.ry, rw: o.rw + dx, rh: o.rh + dy })
      } else if (drag.handle === 'nw') {
        const nextRw = Math.max(0.02, o.rw - dx)
        const nextRh = Math.max(0.02, o.rh - dy)
        setCurrentBox({
          rx: o.rx + (o.rw - nextRw),
          ry: o.ry + (o.rh - nextRh),
          rw: nextRw,
          rh: nextRh
        })
      } else if (drag.handle === 'ne') {
        const nextRh = Math.max(0.02, o.rh - dy)
        setCurrentBox({
          rx: o.rx,
          ry: o.ry + (o.rh - nextRh),
          rw: o.rw + dx,
          rh: nextRh
        })
      } else if (drag.handle === 'sw') {
        const nextRw = Math.max(0.02, o.rw - dx)
        setCurrentBox({
          rx: o.rx + (o.rw - nextRw),
          ry: o.ry,
          rw: nextRw,
          rh: o.rh + dy
        })
      }
    }

    const onUp = () => {
      dragRef.current = null
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  })

  const handleConfirm = () => {
    if (mode === 'recrop-single' && onApplySingle) {
      onApplySingle(activeSide, currentBox)
      onClose()
      return
    }

    if (mode === 'template-builder' && onSaveTemplate) {
      const toPixel = (b: RelativeBox) => ({
        x: Math.round(b.rx * sourceWidth),
        y: Math.round(b.ry * sourceHeight),
        w: Math.max(1, Math.round(b.rw * sourceWidth)),
        h: Math.max(1, Math.round(b.rh * sourceHeight))
      })

      const id =
        initialTemplate && !initialTemplate.isOfficial
          ? initialTemplate.id
          : `user_${Date.now()}`

      const newTemplate: CardTemplate = {
        id,
        name: (tplName.trim() || 'CUSTOM DESIGN').toUpperCase(),
        category: tplCategory,
        isOfficial: false,
        source: 'user',
        card: { w: cardW || 86, h: cardH || 54 },
        paper: { w: 101.6, h: 152.4 },
        referenceWidth: sourceWidth,
        referenceHeight: sourceHeight,
        cropFront: toPixel(frontBox),
        cropBack: toPixel(backBox),
        relCropFront: frontBox,
        relCropBack: backBox,
        cropFrontRotation: rotF,
        cropBackRotation: rotB,
        stitchHint: sourceWidth > sourceHeight * 1.35 ? 'horizontal' : 'auto',
        layout: initialTemplate?.layout ?? {
          fx: 10,
          fy: 10,
          bx: 10,
          by: 70,
          rotF: 0,
          rotB: 0,
          bleed: 0,
          innerBleed: 0,
          contrast: 0,
          brightness: 100,
          saturation: 100,
          multiply: false,
          featherF: 0,
          featherB: 0,
          fImgOffX: 0,
          fImgOffY: 0,
          fImgScale: 1,
          bImgOffX: 0,
          bImgOffY: 0,
          bImgScale: 1,
          printSettings: { contentScale: 1, bleedMM: 0, showGuides: false }
        }
      }
      onSaveTemplate(newTemplate)
      onClose()
    }
  }

  const renderOverlayBox = (box: RelativeBox, side: 'front' | 'back') => {
    const isActive = activeSide === side
    const borderClass =
      side === 'front'
        ? isActive
          ? 'border-emerald-400 bg-emerald-500/15'
          : 'border-emerald-500/40 bg-emerald-500/5'
        : isActive
          ? 'border-sky-400 bg-sky-500/15'
          : 'border-sky-500/40 bg-sky-500/5'

    return (
      <div
        key={side}
        onMouseDown={(e) => {
          setActiveSide(side)
          startDrag(e, 'move')
        }}
        style={{
          left: `${box.rx * 100}%`,
          top: `${box.ry * 100}%`,
          width: `${box.rw * 100}%`,
          height: `${box.rh * 100}%`
        }}
        className={`absolute border-2 ${borderClass} cursor-move select-none transition-colors`}
      >
        <span
          className={`absolute -top-5 left-0 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
            side === 'front' ? 'bg-emerald-600 text-white' : 'bg-sky-600 text-white'
          }`}
        >
          {side === 'front' ? 'Front' : 'Back'}
        </span>

        {isActive &&
          (['nw', 'ne', 'sw', 'se'] as const).map((corner) => {
            const pos =
              corner === 'nw'
                ? '-top-1.5 -left-1.5 cursor-nwse-resize'
                : corner === 'ne'
                  ? '-top-1.5 -right-1.5 cursor-nesw-resize'
                  : corner === 'sw'
                    ? '-bottom-1.5 -left-1.5 cursor-nesw-resize'
                    : '-bottom-1.5 -right-1.5 cursor-nwse-resize'
            return (
              <div
                key={corner}
                onMouseDown={(e) => startDrag(e, corner)}
                className={`absolute w-3 h-3 rounded-sm bg-white border border-gray-900 shadow ${pos}`}
              />
            )
          })}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/85 backdrop-blur-sm flex flex-col">
      <header className="h-14 px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <Crop className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Drag box or corners to adjust • Click &amp; drag anywhere on sheet to redraw{' '}
              {activeSide.toUpperCase()} region ({sourceWidth}×{sourceHeight}px)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
          >
            <X className="w-3.5 h-3.5" /> Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5"
          >
            {mode === 'template-builder' ? (
              <>
                <Save className="w-3.5 h-3.5" /> Save Custom Template
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" /> Apply Crop
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 flex">
        {mode === 'template-builder' && (
          <aside className="w-72 bg-white dark:bg-slate-900/95 border-r border-slate-200 dark:border-slate-800 p-4 space-y-4 overflow-y-auto custom-scrollbar">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Template Name
              </label>
              <input
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Category
              </label>
              <select
                value={tplCategory}
                onChange={(e) => setTplCategory(e.target.value as TemplateCategory)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
              >
                <option value="custom">Custom Design</option>
                <option value="aadhaar">Aadhaar</option>
                <option value="health">Health / Ayushman</option>
                <option value="pan">PAN Card</option>
                <option value="voter">Voter EPIC</option>
                <option value="ration">Ration Card</option>
                <option value="driving_license">Driving License</option>
                <option value="vehicle_rc">Vehicle RC</option>
                <option value="labour_agri">Labour / Agri</option>
                <option value="identity">Identity / Other</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Card W (mm)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={cardW}
                  onChange={(e) => setCardW(parseFloat(e.target.value) || 86)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Card H (mm)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={cardH}
                  onChange={(e) => setCardH(parseFloat(e.target.value) || 54)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 block">
                Active Crop Region
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSide('front')}
                  className={`py-2 rounded-xl text-xs font-black uppercase border transition-all ${
                    activeSide === 'front'
                      ? 'bg-emerald-50 dark:bg-emerald-600/20 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Edit Front
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSide('back')}
                  className={`py-2 rounded-xl text-xs font-black uppercase border transition-all ${
                    activeSide === 'back'
                      ? 'bg-cyan-50 dark:bg-cyan-600/20 border-cyan-500 text-cyan-700 dark:text-cyan-300'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Edit Back
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Side Rotation
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (activeSide === 'front') {
                      setRotF((((rotF + 90) % 360) as RotationDeg))
                    } else {
                      setRotB((((rotB + 90) % 360) as RotationDeg))
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[10px] font-bold text-slate-800 dark:text-white flex items-center gap-1"
                >
                  <RotateCw className="w-3 h-3" />{' '}
                  {activeSide === 'front' ? rotF : rotB}°
                </button>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-1 text-[10px] font-mono text-slate-600 dark:text-slate-400">
              <div className="text-slate-800 dark:text-slate-300 font-bold uppercase mb-1">
                {activeSide.toUpperCase()} Normalized Box
              </div>
              <div>rx: {currentBox.rx.toFixed(4)}</div>
              <div>ry: {currentBox.ry.toFixed(4)}</div>
              <div>rw: {currentBox.rw.toFixed(4)}</div>
              <div>rh: {currentBox.rh.toFixed(4)}</div>
            </div>
          </aside>
        )}

        <div className="flex-1 overflow-auto p-6 flex items-center justify-center bg-slate-200/80 dark:bg-slate-950 custom-scrollbar">
          <div
            ref={containerRef}
            onMouseDown={(e) => startDrag(e, 'draw')}
            className="relative inline-block shadow-2xl border border-slate-300 dark:border-slate-800 select-none max-w-full bg-white"
          >
            <img
              src={previewDataUrl}
              alt="Source Sheet"
              draggable={false}
              className="max-h-[78vh] w-auto block pointer-events-none"
            />
            {mode === 'template-builder' ? (
              <>
                {renderOverlayBox(frontBox, 'front')}
                {renderOverlayBox(backBox, 'back')}
              </>
            ) : (
              renderOverlayBox(currentBox, activeSide)
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
