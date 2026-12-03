import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  BookmarkPlus,
  FlipHorizontal,
  Grid,
  Printer,
  RotateCcw,
  RotateCw,
  Trash2,
  ZoomIn,
  ZoomOut
} from 'lucide-react'
import type {
  PrintCalibrationState,
  PrinterProfile,
  PrintSideMode,
  RelativeBox,
  RotationDeg,
  SavedCalibrationPreset,
  SheetQueueItem,
  SystemPrinterInfo,
  TonalLevels
} from '@shared/types'
import { BUILTIN_PRINTER_PROFILES } from '@renderer/data/builtinPrinters'
import { renderPrintCardToCanvas } from '@renderer/engine/cardProcessor'

interface CalibratedCardCanvasProps {
  src: string
  cardWidthMM: number
  cardHeightMM: number
  bleedMM: number
  globalScale: number
  levels: TonalLevels
  textSharpness: number
  photoZone?: RelativeBox
  showCutGuides: boolean
}

function CalibratedCardCanvas({
  src,
  cardWidthMM,
  cardHeightMM,
  bleedMM,
  globalScale,
  levels,
  textSharpness,
  photoZone,
  showCutGuides
}: CalibratedCardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      imgRef.current = img
      if (canvasRef.current) {
        renderPrintCardToCanvas(
          img,
          canvasRef.current,
          { w: cardWidthMM, h: cardHeightMM },
          levels,
          bleedMM,
          photoZone,
          textSharpness
        )
      }
    }
    img.src = src
  }, [src, cardWidthMM, cardHeightMM, bleedMM, levels, textSharpness, photoZone])

  useEffect(() => {
    if (imgRef.current && canvasRef.current) {
      renderPrintCardToCanvas(
        imgRef.current,
        canvasRef.current,
        { w: cardWidthMM, h: cardHeightMM },
        levels,
        bleedMM,
        photoZone,
        textSharpness
      )
    }
  }, [cardWidthMM, cardHeightMM, bleedMM, levels, textSharpness, photoZone])

  const totalW = cardWidthMM + bleedMM * 2
  const totalH = cardHeightMM + bleedMM * 2

  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: `${totalW}mm`,
        height: `${totalH}mm`,
        transform: globalScale !== 1 ? `scale(${globalScale})` : undefined,
        transformOrigin: 'center center'
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: `${totalW}mm`,
          height: `${totalH}mm`,
          display: 'block'
        }}
      />
      {showCutGuides && (
        <svg
          className="absolute pointer-events-none overflow-visible"
          style={{
            width: `${cardWidthMM + 0.5}mm`,
            height: `${cardHeightMM + 0.4}mm`,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)'
          }}
        >
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="none"
            stroke="#374151"
            strokeWidth="0.8"
            strokeDasharray="2,3"
          />
        </svg>
      )}
    </div>
  )
}

interface PrintPreviewModalProps {
  items: SheetQueueItem[]
  calibration: PrintCalibrationState
  customProfiles: PrinterProfile[]
  calibrationPresets: SavedCalibrationPreset[]
  onSaveCalibrationPreset: (preset: SavedCalibrationPreset) => void
  onDeleteCalibrationPreset: (id: string) => void
  onChangeCalibration: (next: PrintCalibrationState) => void
  onClose: () => void
}

export function PrintPreviewModal({
  items,
  calibration,
  customProfiles,
  calibrationPresets,
  onSaveCalibrationPreset,
  onDeleteCalibrationPreset,
  onChangeCalibration,
  onClose
}: PrintPreviewModalProps) {
  const [systemPrinters, setSystemPrinters] = useState<SystemPrinterInfo[]>([])
  const [isPrinting, setIsPrinting] = useState(false)
  const [printFeedback, setPrintFeedback] = useState<string | null>(null)
  const [presetNameInput, setPresetNameInput] = useState('')

  const allProfiles = useMemo(
    () => [...BUILTIN_PRINTER_PROFILES, ...customProfiles],
    [customProfiles]
  )

  const activeProfile = useMemo(
    () =>
      allProfiles.find((p) => p.id === calibration.printerProfileId) ??
      BUILTIN_PRINTER_PROFILES[0],
    [allProfiles, calibration.printerProfileId]
  )

  useEffect(() => {
    window.studioAPI
      ?.getPrinters()
      .then((list) => {
        setSystemPrinters(list)
        if (!calibration.deviceName) {
          const def = list.find((p) => p.isDefault) ?? list[0]
          if (def) {
            onChangeCalibration({ ...calibration, deviceName: def.name })
          }
        }
      })
      .catch(() => undefined)
  }, [])

  const updateCal = (patch: Partial<PrintCalibrationState>) => {
    onChangeCalibration({ ...calibration, ...patch })
  }

  const handleSelectProfile = (profileId: string) => {
    const profile =
      allProfiles.find((p) => p.id === profileId) ?? BUILTIN_PRINTER_PROFILES[0]
    const defaultSide: PrintSideMode =
      profile.sheetArrangement === 'same_sheet_side_by_side' ||
      profile.sheetArrangement === 'same_sheet_stacked_back_180'
        ? 'both'
        : calibration.printSide

    updateCal({
      printerProfileId: profileId,
      extraBleedMM: profile.defaultBleedMM,
      printSide: defaultSide
    })
  }

  const handleResetAll = () => {
    updateCal({
      offsetXMM: 0,
      offsetYMM: 0,
      cardZoomScale: 1.0,
      extraBleedMM: activeProfile.defaultBleedMM,
      topMarginMM: 0,
      gapVMM: 0,
      gapHMM: 0,
      frontRotationOffset: 0,
      backRotationOffset: 0,
      mirrorCard: false,
      showCutGuides: false,
      levels: { blk: 0, wht: 255, gam: 1.0 },
      textSharpness: 0
    })
  }

  const handleSavePreset = () => {
    const trimmed = presetNameInput.trim()
    if (!trimmed) return
    const preset: SavedCalibrationPreset = {
      id: `preset_${Date.now()}`,
      name: trimmed,
      printerProfileId: calibration.printerProfileId,
      offsetXMM: calibration.offsetXMM,
      offsetYMM: calibration.offsetYMM,
      cardZoomScale: calibration.cardZoomScale,
      extraBleedMM: calibration.extraBleedMM,
      topMarginMM: calibration.topMarginMM,
      gapVMM: calibration.gapVMM,
      gapHMM: calibration.gapHMM,
      mirrorCard: calibration.mirrorCard,
      showCutGuides: calibration.showCutGuides,
      levels: { ...calibration.levels },
      textSharpness: calibration.textSharpness ?? 0
    }
    onSaveCalibrationPreset(preset)
    setPresetNameInput('')
  }

  const handleApplyPreset = (preset: SavedCalibrationPreset) => {
    updateCal({
      printerProfileId: preset.printerProfileId,
      offsetXMM: preset.offsetXMM,
      offsetYMM: preset.offsetYMM,
      cardZoomScale: preset.cardZoomScale,
      extraBleedMM: preset.extraBleedMM,
      topMarginMM: preset.topMarginMM,
      gapVMM: preset.gapVMM,
      gapHMM: preset.gapHMM,
      mirrorCard: preset.mirrorCard,
      showCutGuides: preset.showCutGuides,
      levels: { ...preset.levels },
      textSharpness: preset.textSharpness ?? 0
    })
  }

  const effectiveBleedMM =
    activeProfile.id === 'epson_l8050' || !activeProfile.supportsExtraBleed
      ? 0
      : calibration.extraBleedMM

  const chunkedPages = useMemo(() => {
    const perSheet = Math.max(1, activeProfile.itemsPerSheet)
    const chunks: SheetQueueItem[][] = []
    for (let i = 0; i < items.length; i += perSheet) {
      chunks.push(items.slice(i, i + perSheet))
    }
    return chunks
  }, [items, activeProfile.itemsPerSheet])

  const pageCss = `@page { size: ${activeProfile.pageSizeCss}; margin: 0; }`

  const handlePrintNow = async (silent = false) => {
    setIsPrinting(true)
    setPrintFeedback(null)
    try {
      const res = await window.studioAPI.printPage({
        silent,
        deviceName: calibration.deviceName || undefined
      })
      if (!res.success && res.error) {
        setPrintFeedback(res.error)
      }
    } catch (err) {
      setPrintFeedback(err instanceof Error ? err.message : 'Print failed')
    } finally {
      setIsPrinting(false)
    }
  }

  const renderSlotCard = (
    item: SheetQueueItem,
    side: 'front' | 'back',
    slotXMM: number,
    slotYMM: number,
    baseRotation: RotationDeg
  ) => {
    const src = side === 'front' ? item.frontDataUrl : item.backDataUrl
    if (!src) return null

    const cardW = activeProfile.cardWidthMM
    const cardH = activeProfile.cardHeightMM
    const sideOffset =
      side === 'front' ? calibration.frontRotationOffset : calibration.backRotationOffset
    const totalRot = (((baseRotation + sideOffset) % 360) + 360) % 360
    const isQuarterTurn = totalRot % 180 !== 0

    const bleedW = cardW + effectiveBleedMM * 2
    const bleedH = cardH + effectiveBleedMM * 2
    const boxW = isQuarterTurn ? bleedH : bleedW
    const boxH = isQuarterTurn ? bleedW : bleedH

    const leftMM =
      slotXMM +
      calibration.offsetXMM -
      (isQuarterTurn ? (boxH - cardW) / 2 : effectiveBleedMM)
    const topMM =
      slotYMM +
      calibration.offsetYMM -
      (isQuarterTurn ? (boxW - cardH) / 2 : effectiveBleedMM)

    return (
      <div
        key={`${item.id}-${side}-${slotXMM}-${slotYMM}`}
        className="absolute overflow-visible"
        style={{
          width: `${boxW}mm`,
          height: `${boxH}mm`,
          left: `${leftMM}mm`,
          top: `${topMM}mm`,
          zIndex: 10
        }}
      >
        <div
          className="absolute"
          style={{
            width: `${cardW}mm`,
            height: `${cardH}mm`,
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) rotate(${totalRot}deg)${
              calibration.mirrorCard ? ' scaleX(-1)' : ''
            }`,
            backgroundColor: '#ffffff'
          }}
        >
          <CalibratedCardCanvas
            src={src}
            cardWidthMM={cardW}
            cardHeightMM={cardH}
            bleedMM={effectiveBleedMM}
            globalScale={calibration.cardZoomScale}
            levels={calibration.levels}
            textSharpness={calibration.textSharpness ?? 0}
            photoZone={
              side === 'front' ? item.photoZone?.front : item.photoZone?.back
            }
            showCutGuides={calibration.showCutGuides}
          />
        </div>
      </div>
    )
  }

  const renderSheets = () => {
    const showFront =
      calibration.printSide === 'both' || calibration.printSide === 'front_only'
    const showBack =
      calibration.printSide === 'both' || calibration.printSide === 'back_only'

    return chunkedPages.map((batch, pageIdx) => {
      if (activeProfile.sheetArrangement === 'same_sheet_side_by_side') {
        const xFront = 18.75 - calibration.gapHMM / 2
        const xBack = 18.75 + 86 + 0.5 + calibration.gapHMM / 2
        const yStart = 10 + calibration.topMarginMM
        const rowPitch = 55 + calibration.gapVMM

        return (
          <div
            key={`sheet-${pageIdx}`}
            className="print-sheet bg-white relative shrink-0"
            style={{
              width: `${activeProfile.paperWidthMM}mm`,
              height: `${activeProfile.paperHeightMM}mm`
            }}
          >
            {batch.map((item, idx) => {
              const y = yStart + idx * rowPitch
              return (
                <div key={item.id}>
                  {showFront && renderSlotCard(item, 'front', xFront, y, item.rotF)}
                  {showBack && renderSlotCard(item, 'back', xBack, y, item.rotB)}
                </div>
              )
            })}
          </div>
        )
      }

      if (activeProfile.sheetArrangement === 'same_sheet_stacked_back_180') {
        const yFront = 21.95 + calibration.topMarginMM - calibration.gapVMM / 2
        const yBack = 21.95 + 54 + 0.5 + calibration.topMarginMM + calibration.gapVMM / 2
        return (
          <div
            key={`sheet-${pageIdx}`}
            className="print-sheet bg-white relative shrink-0"
            style={{
              width: `${activeProfile.paperWidthMM}mm`,
              height: `${activeProfile.paperHeightMM}mm`
            }}
          >
            {batch.map((item) => (
              <div key={item.id}>
                {showFront && renderSlotCard(item, 'front', 7.8, yFront, item.rotF)}
                {showBack && renderSlotCard(item, 'back', 7.8, yBack, 180)}
              </div>
            ))}
          </div>
        )
      }

      if (activeProfile.sheetArrangement === 'separate_front_back_mirrored_cols') {
        const colsX = [9.5 - calibration.gapHMM / 2, 114.4 + calibration.gapHMM / 2]
        const rowPitch = 57 + 0.9 + calibration.gapVMM

        return (
          <div key={`pair-${pageIdx}`} className="contents">
            {showFront && (
              <div
                className="print-sheet bg-white relative shrink-0"
                style={{
                  width: `${activeProfile.paperWidthMM}mm`,
                  height: `${activeProfile.paperHeightMM}mm`
                }}
              >
                {batch.map((item, idx) => {
                  const col = idx % 2
                  const row = Math.floor(idx / 2)
                  return renderSlotCard(
                    item,
                    'front',
                    colsX[col],
                    5.2 + row * rowPitch,
                    (activeProfile.defaultRotationFront || item.rotF) as RotationDeg
                  )
                })}
              </div>
            )}
            {showBack && (
              <div
                className="print-sheet bg-white relative shrink-0"
                style={{
                  width: `${activeProfile.paperWidthMM}mm`,
                  height: `${activeProfile.paperHeightMM}mm`
                }}
              >
                {batch.map((item, idx) => {
                  const col = idx % 2
                  const mirroredCol = col === 0 ? 1 : 0
                  const row = Math.floor(idx / 2)
                  return renderSlotCard(
                    item,
                    'back',
                    colsX[mirroredCol],
                    5.2 + row * rowPitch,
                    (activeProfile.defaultRotationBack || item.rotB) as RotationDeg
                  )
                })}
              </div>
            )}
          </div>
        )
      }

      // Default: separate_front_back (PVC 4x6, Easy Card Canon/Epson, Epson L805/L8050, Card Printers)
      return (
        <div key={`sep-${pageIdx}`} className="contents">
          {showFront && (
            <div
              className="print-sheet bg-white relative shrink-0"
              style={{
                width: `${activeProfile.paperWidthMM}mm`,
                height: `${activeProfile.paperHeightMM}mm`
              }}
            >
              {batch.map((item, idx) => {
                const slot = activeProfile.slots[idx] ?? activeProfile.slots[0]
                return renderSlotCard(
                  item,
                  'front',
                  slot.xMM,
                  slot.yMM,
                  activeProfile.defaultRotationFront
                )
              })}
            </div>
          )}
          {showBack && (
            <div
              className="print-sheet bg-white relative shrink-0"
              style={{
                width: `${activeProfile.paperWidthMM}mm`,
                height: `${activeProfile.paperHeightMM}mm`
              }}
            >
              {batch.map((item, idx) => {
                const slot = activeProfile.slots[idx] ?? activeProfile.slots[0]
                return renderSlotCard(
                  item,
                  'back',
                  slot.backXMM ?? slot.xMM,
                  slot.backYMM ?? slot.yMM,
                  activeProfile.defaultRotationBack
                )
              })}
            </div>
          )}
        </div>
      )
    })
  }

  const activeTemplateLabel =
    items.length === 1
      ? items[0].templateName
      : `${items.length} Cards (${items[0]?.templateName ?? 'Batch'})`

  const printSideLabel =
    calibration.printSide === 'both'
      ? activeProfile.sheetArrangement.startsWith('same_sheet')
        ? 'Both Sides (Same Sheet)'
        : 'Both Sides (Separate Pages)'
      : calibration.printSide === 'front_only'
        ? 'Front Only'
        : 'Back Only'

  return createPortal(
    <div
      id="print-modal-root"
      className="fixed inset-0 bg-slate-100 dark:bg-slate-950 z-50 flex flex-col text-slate-900 dark:text-slate-100 transition-colors"
    >
      <style>{pageCss}</style>

      {/* Top Calibration Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3 flex flex-wrap items-center justify-between gap-3 no-print shrink-0 shadow-xs dark:shadow-none">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Studio
          </button>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Print Preview &amp; Calibration Studio
            </h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              {items.length} Card(s) • {chunkedPages.length} Batch Page(s) •{' '}
              {activeProfile.paperWidthMM}×{activeProfile.paperHeightMM}mm
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeProfile.id}
            onChange={(e) => handleSelectProfile(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-black uppercase text-emerald-700 dark:text-emerald-400 outline-none"
          >
            {allProfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {systemPrinters.length > 0 && (
            <select
              value={calibration.deviceName}
              onChange={(e) => updateCal({ deviceName: e.target.value })}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 outline-none max-w-[200px]"
            >
              <option value="">System Print Dialog</option>
              {systemPrinters.map((sp) => (
                <option key={sp.name} value={sp.name}>
                  {sp.displayName || sp.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={calibration.printSide}
            onChange={(e) => updateCal({ printSide: e.target.value as PrintSideMode })}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold uppercase text-slate-900 dark:text-white outline-none"
          >
            <option value="both">
              Both Sides (
              {activeProfile.sheetArrangement.startsWith('same_sheet')
                ? 'Same Sheet'
                : 'Separate Pages'}
              )
            </option>
            <option value="front_only">Front Only</option>
            <option value="back_only">Back Only</option>
          </select>

          <button
            onClick={() => updateCal({ showCutGuides: !calibration.showCutGuides })}
            className={`px-3 py-2 rounded-xl border text-[10px] font-black uppercase flex items-center gap-1 ${
              calibration.showCutGuides
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Grid className="w-3.5 h-3.5" /> Guides
          </button>

          <button
            onClick={() => updateCal({ mirrorCard: !calibration.mirrorCard })}
            className={`px-3 py-2 rounded-xl border text-[10px] font-black uppercase flex items-center gap-1 ${
              calibration.mirrorCard
                ? 'bg-amber-600 border-amber-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <FlipHorizontal className="w-3.5 h-3.5" /> Mirror
          </button>

          <button
            onClick={() =>
              updateCal({
                frontRotationOffset: (((calibration.frontRotationOffset + 90) %
                  360) as RotationDeg)
              })
            }
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[10px] font-black uppercase text-slate-700 dark:text-slate-200 flex items-center gap-1"
          >
            <RotateCw className="w-3.5 h-3.5" /> F:{calibration.frontRotationOffset}°
          </button>

          <button
            onClick={() =>
              updateCal({
                backRotationOffset: (((calibration.backRotationOffset + 90) %
                  360) as RotationDeg)
              })
            }
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[10px] font-black uppercase text-slate-700 dark:text-slate-200 flex items-center gap-1"
          >
            <RotateCw className="w-3.5 h-3.5" /> B:{calibration.backRotationOffset}°
          </button>

          <button
            onClick={() => handlePrintNow(false)}
            disabled={isPrinting}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md"
          >
            <Printer className="w-4 h-4" /> {isPrinting ? 'Printing...' : 'Print Now'}
          </button>
        </div>
      </header>

      {/* Live Selection Summary Banner */}
      <div className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 px-5 py-2 flex flex-wrap items-center justify-between gap-3 no-print shrink-0">
        <div className="flex flex-wrap items-center gap-2 text-[10px]">
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-black">
            TEMPLATE: {activeTemplateLabel}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 font-black">
            MEDIA: {activeProfile.name} ({activeProfile.paperWidthMM}×
            {activeProfile.paperHeightMM}mm)
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold">
            300 DPI • {activeProfile.driverRecommendations.orientation}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold">
            SIDE: {printSideLabel}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold">
            COLOR: {calibration.levels.blk}/{calibration.levels.wht}/
            {calibration.levels.gam.toFixed(2)} • BORDERLESS:{' '}
            {activeProfile.driverRecommendations.borderless}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() =>
              updateCal({ sheetZoom: Math.max(0.4, calibration.sheetZoom - 0.1) })
            }
            className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
            title="Zoom Out Sheet"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300 w-10 text-center">
            {Math.round(calibration.sheetZoom * 100)}%
          </span>
          <button
            onClick={() =>
              updateCal({ sheetZoom: Math.min(1.6, calibration.sheetZoom + 0.1) })
            }
            className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
            title="Zoom In Sheet"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {printFeedback && (
        <div className="bg-rose-500/15 border-b border-rose-500/40 px-5 py-2 text-xs text-rose-700 dark:text-rose-300 no-print">
          {printFeedback}
        </div>
      )}

      {/* Main Sheet Preview + Right Calibration Studio */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <div className="print-scroll-container flex-1 overflow-auto p-10 bg-slate-200/70 dark:bg-slate-950 flex flex-col items-center custom-scrollbar">
          <div
            id="print-area"
            className="flex flex-col items-center"
            style={{
              transform: `scale(${calibration.sheetZoom})`,
              transformOrigin: 'top center'
            }}
          >
            {renderSheets()}
          </div>
        </div>

        {/* Alignment & Color Levels Calibration Panel */}
        <aside className="w-72 bg-white dark:bg-slate-900/95 border-l border-slate-200 dark:border-slate-800 p-4 space-y-4 overflow-y-auto custom-scrollbar no-print shrink-0">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              Alignment Engine
            </h3>
            <button
              onClick={handleResetAll}
              className="text-[10px] font-black uppercase text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset All
            </button>
          </div>

          {/* X/Y Nudge D-Pad + Numeric Inputs (0.1mm) */}
          <div className="space-y-2.5">
            <div className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 text-center">
              Nudge Position (0.1mm)
            </div>
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() =>
                  updateCal({ offsetYMM: Number((calibration.offsetYMM - 0.1).toFixed(1)) })
                }
                className="w-8 h-7 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700"
              >
                ▲
              </button>
              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    updateCal({
                      offsetXMM: Number((calibration.offsetXMM - 0.1).toFixed(1))
                    })
                  }
                  className="w-8 h-7 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700"
                >
                  ◀
                </button>
                <div className="w-16 h-8 bg-slate-50 dark:bg-black/50 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-[9px] font-mono">
                  <span>X:{calibration.offsetXMM.toFixed(1)}</span>
                  <span>Y:{calibration.offsetYMM.toFixed(1)}</span>
                </div>
                <button
                  onClick={() =>
                    updateCal({
                      offsetXMM: Number((calibration.offsetXMM + 0.1).toFixed(1))
                    })
                  }
                  className="w-8 h-7 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700"
                >
                  ▶
                </button>
              </div>
              <button
                onClick={() =>
                  updateCal({ offsetYMM: Number((calibration.offsetYMM + 0.1).toFixed(1)) })
                }
                className="w-8 h-7 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700"
              >
                ▼
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <label className="space-y-1">
                <span className="text-[9px] font-bold uppercase text-slate-500 block">
                  X Offset (mm)
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={calibration.offsetXMM}
                  onChange={(e) =>
                    updateCal({ offsetXMM: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 text-xs font-mono text-slate-900 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[9px] font-bold uppercase text-slate-500 block">
                  Y Offset (mm)
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={calibration.offsetYMM}
                  onChange={(e) =>
                    updateCal({ offsetYMM: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 text-xs font-mono text-slate-900 dark:text-white"
                />
              </label>
            </div>
          </div>

          {/* Card Zoom (80% - 120%) */}
          <div className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 text-center">
              Card Zoom (80% – 120%)
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  updateCal({
                    cardZoomScale: Number(
                      Math.max(0.8, calibration.cardZoomScale - 0.01).toFixed(2)
                    )
                  })
                }
                className="flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-rose-600 hover:text-white hover:border-rose-500 text-slate-800 dark:text-slate-100 text-xs font-black transition-colors"
              >
                −
              </button>
              <span className="text-xs font-black font-mono w-14 text-center py-1 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                {(calibration.cardZoomScale * 100).toFixed(0)}%
              </span>
              <button
                onClick={() =>
                  updateCal({
                    cardZoomScale: Number(
                      Math.min(1.2, calibration.cardZoomScale + 0.01).toFixed(2)
                    )
                  })
                }
                className="flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-500 text-slate-800 dark:text-slate-100 text-xs font-black transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Extra Bleed (0.0 - 5.0 mm) */}
          {activeProfile.supportsExtraBleed && activeProfile.id !== 'epson_l8050' && (
            <div className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 text-center">
                Extra Bleed (0 – 5 mm)
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    updateCal({
                      extraBleedMM: Number(
                        Math.max(0, calibration.extraBleedMM - 0.1).toFixed(1)
                      )
                    })
                  }
                  className="flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-rose-600 hover:text-white hover:border-rose-500 text-slate-800 dark:text-slate-100 text-xs font-black transition-colors"
                >
                  −
                </button>
                <span className="text-xs font-black font-mono w-16 text-center py-1 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                  {calibration.extraBleedMM.toFixed(1)}mm
                </span>
                <button
                  onClick={() =>
                    updateCal({
                      extraBleedMM: Number(
                        Math.min(5, calibration.extraBleedMM + 0.1).toFixed(1)
                      )
                    })
                  }
                  className="flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-500 text-slate-800 dark:text-slate-100 text-xs font-black transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Top Margin (for Normal A4/4x6) */}
          {activeProfile.supportsTopMargin && (
            <div className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex justify-between items-center text-[9px] font-black uppercase text-slate-500 dark:text-slate-400">
                <span>Top Margin</span>
                <button
                  onClick={() => updateCal({ topMarginMM: 0 })}
                  className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  ↺
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateCal({ topMarginMM: calibration.topMarginMM - 1 })}
                  className="flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-rose-600 hover:text-white text-slate-800 dark:text-slate-100 text-xs font-black transition-colors"
                >
                  −
                </button>
                <span className="text-xs font-mono font-bold w-14 text-center py-1 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                  {calibration.topMarginMM}mm
                </span>
                <button
                  onClick={() => updateCal({ topMarginMM: calibration.topMarginMM + 1 })}
                  className="flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-600 hover:text-white text-slate-800 dark:text-slate-100 text-xs font-black transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Card Gap (V / H) */}
          {activeProfile.supportsCardGap && (
            <div className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex justify-between items-center text-[9px] font-black uppercase text-slate-500 dark:text-slate-400">
                <span>Card Gap (V / H)</span>
                <button
                  onClick={() => updateCal({ gapVMM: 0, gapHMM: 0 })}
                  className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  ↺
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => updateCal({ gapVMM: calibration.gapVMM - 1 })}
                      className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-rose-600 hover:text-white text-slate-800 dark:text-slate-100 text-xs font-black"
                    >
                      −
                    </button>
                    <span className="text-[10px] font-mono font-bold w-6 text-slate-900 dark:text-white">
                      {calibration.gapVMM}
                    </span>
                    <button
                      onClick={() => updateCal({ gapVMM: calibration.gapVMM + 1 })}
                      className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-600 hover:text-white text-slate-800 dark:text-slate-100 text-xs font-black"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-[8px] uppercase text-slate-500">Vertical</div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => updateCal({ gapHMM: calibration.gapHMM - 1 })}
                      className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-rose-600 hover:text-white text-slate-800 dark:text-slate-100 text-xs font-black"
                    >
                      −
                    </button>
                    <span className="text-[10px] font-mono font-bold w-6 text-slate-900 dark:text-white">
                      {calibration.gapHMM}
                    </span>
                    <button
                      onClick={() => updateCal({ gapHMM: calibration.gapHMM + 1 })}
                      className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-600 hover:text-white text-slate-800 dark:text-slate-100 text-xs font-black"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-[8px] uppercase text-slate-500">Horizontal</div>
                </div>
              </div>
            </div>
          )}

          {/* Color Levels (Shadows / Highlights / Midtones / Text Sharpness) */}
          <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 text-center">
              Color Levels
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[9px] font-bold uppercase text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  Shadows
                  <button
                    onClick={() =>
                      updateCal({ levels: { ...calibration.levels, blk: 0 } })
                    }
                    className="text-slate-400 dark:text-slate-600 hover:text-emerald-600 dark:hover:text-emerald-400"
                    title="Reset Shadows"
                  >
                    ↺
                  </button>
                </span>
                <span className="text-slate-900 dark:text-white font-mono bg-slate-50 dark:bg-slate-950 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                  {calibration.levels.blk}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={127}
                step={1}
                value={calibration.levels.blk}
                onChange={(e) =>
                  updateCal({
                    levels: { ...calibration.levels, blk: parseInt(e.target.value, 10) }
                  })
                }
                className="w-full accent-indigo-600 dark:accent-indigo-400 h-1.5 bg-slate-200 dark:bg-slate-950 rounded-lg cursor-pointer block"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[9px] font-bold uppercase text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  Highlights
                  <button
                    onClick={() =>
                      updateCal({ levels: { ...calibration.levels, wht: 255 } })
                    }
                    className="text-slate-400 dark:text-slate-600 hover:text-emerald-600 dark:hover:text-emerald-400"
                    title="Reset Highlights"
                  >
                    ↺
                  </button>
                </span>
                <span className="text-slate-900 dark:text-white font-mono bg-slate-50 dark:bg-slate-950 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                  {calibration.levels.wht}
                </span>
              </div>
              <input
                type="range"
                min={128}
                max={255}
                step={1}
                value={calibration.levels.wht}
                onChange={(e) =>
                  updateCal({
                    levels: { ...calibration.levels, wht: parseInt(e.target.value, 10) }
                  })
                }
                className="w-full accent-indigo-600 dark:accent-indigo-400 h-1.5 bg-slate-200 dark:bg-slate-950 rounded-lg cursor-pointer block"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[9px] font-bold uppercase text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  Midtones
                  <button
                    onClick={() =>
                      updateCal({ levels: { ...calibration.levels, gam: 1.0 } })
                    }
                    className="text-slate-400 dark:text-slate-600 hover:text-emerald-600 dark:hover:text-emerald-400"
                    title="Reset Midtones"
                  >
                    ↺
                  </button>
                </span>
                <span className="text-slate-900 dark:text-white font-mono bg-slate-50 dark:bg-slate-950 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                  {calibration.levels.gam.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={3.0}
                step={0.05}
                value={calibration.levels.gam}
                onChange={(e) =>
                  updateCal({
                    levels: { ...calibration.levels, gam: parseFloat(e.target.value) }
                  })
                }
                className="w-full accent-indigo-600 dark:accent-indigo-400 h-1.5 bg-slate-200 dark:bg-slate-950 rounded-lg cursor-pointer block"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[9px] font-bold uppercase text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  Text Sharpness
                  <button
                    onClick={() => updateCal({ textSharpness: 0 })}
                    className="text-slate-400 dark:text-slate-600 hover:text-emerald-600 dark:hover:text-emerald-400"
                    title="Reset Text Sharpness"
                  >
                    ↺
                  </button>
                </span>
                <span className="text-slate-900 dark:text-white font-mono bg-slate-50 dark:bg-slate-950 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                  {calibration.textSharpness ?? 0}
                </span>
              </div>
              <input
                type="range"
                min={-100}
                max={100}
                step={5}
                value={calibration.textSharpness ?? 0}
                onChange={(e) =>
                  updateCal({ textSharpness: parseInt(e.target.value, 10) })
                }
                className="w-full accent-emerald-600 dark:accent-emerald-400 h-1.5 bg-slate-200 dark:bg-slate-950 rounded-lg cursor-pointer block"
              />
            </div>
          </div>

          {/* Printer Calibration Preset Manager */}
          <div className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-400 text-center">
              Printer Calibration Presets
            </div>
            <div className="flex gap-1">
              <input
                type="text"
                value={presetNameInput}
                onChange={(e) => setPresetNameInput(e.target.value)}
                placeholder="e.g. Epson 4x6 Tray"
                className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 text-[11px] text-slate-900 dark:text-white outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleSavePreset}
                disabled={!presetNameInput.trim()}
                title="Save current offsets & levels as preset"
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-[10px] font-black uppercase flex items-center gap-1"
              >
                <BookmarkPlus className="w-3.5 h-3.5" /> Save
              </button>
            </div>
            {calibrationPresets.length > 0 && (
              <div className="space-y-1 max-h-36 overflow-y-auto custom-scrollbar">
                {calibrationPresets.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px]"
                  >
                    <button
                      onClick={() => handleApplyPreset(preset)}
                      className="flex-1 text-left font-bold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 truncate"
                      title={`Apply ${preset.name} (X:${preset.offsetXMM}, Y:${preset.offsetYMM})`}
                    >
                      {preset.name}
                    </button>
                    <span className="text-[9px] font-mono text-slate-400 shrink-0">
                      {preset.offsetXMM},{preset.offsetYMM}
                    </span>
                    <button
                      onClick={() => onDeleteCalibrationPreset(preset.id)}
                      className="p-1 text-slate-400 hover:text-rose-500"
                      title="Delete preset"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>,
    document.body
  )
}
