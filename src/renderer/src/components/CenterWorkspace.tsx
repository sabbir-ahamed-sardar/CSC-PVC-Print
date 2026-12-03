import { useRef, useState } from 'react'
import {
  CheckCircle2,
  Crop,
  FilePlus2,
  FileText,
  Layers,
  Maximize2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Trash2,
  Upload,
  X
} from 'lucide-react'
import type { AadhaarLanguage, CardTemplate, RotationDeg, StudioMode } from '@shared/types'
import type { LoadedDocumentSource } from '@renderer/engine/pdfLoader'

interface CenterWorkspaceProps {
  mode: StudioMode
  selectedTemplate: CardTemplate | null
  loadedDoc: LoadedDocumentSource | null
  frontDataUrl: string
  backDataUrl: string
  frontRot: RotationDeg
  backRot: RotationDeg
  aadhaarLanguage: AadhaarLanguage
  onChangeAadhaarLanguage: (lang: AadhaarLanguage) => void
  showAadhaarMobile: boolean
  onToggleAadhaarMobile: () => void
  hasAadhaarMobile: boolean
  showAadhaarBorder: boolean
  onToggleAadhaarBorder: () => void
  brightness: number
  onChangeBrightness: (val: number) => void
  previewZoom: number
  onChangePreviewZoom: (val: number) => void
  isLoading: boolean
  errorMsg: string | null
  onSelectFile: (file: File) => void
  onClearFile: () => void
  onRotateSide: (side: 'front' | 'back') => void
  onResetSide: (side: 'front' | 'back') => void
  onOpenReCrop: (side: 'front' | 'back') => void
  onOpenEnhancements: () => void
  onAddToSheet: () => void
  onOpenTemplateBuilderFromCurrent: () => void
}

export function CenterWorkspace({
  mode,
  selectedTemplate,
  loadedDoc,
  frontDataUrl,
  backDataUrl,
  frontRot,
  backRot,
  aadhaarLanguage,
  onChangeAadhaarLanguage,
  showAadhaarMobile,
  onToggleAadhaarMobile,
  hasAadhaarMobile,
  showAadhaarBorder,
  onToggleAadhaarBorder,
  brightness,
  onChangeBrightness,
  previewZoom,
  onChangePreviewZoom,
  isLoading,
  errorMsg,
  onSelectFile,
  onClearFile,
  onRotateSide,
  onResetSide,
  onOpenReCrop,
  onOpenEnhancements,
  onAddToSheet,
  onOpenTemplateBuilderFromCurrent
}: CenterWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [zoomImg, setZoomImg] = useState<{ label: string; src: string } | null>(null)

  const handleFiles = (files: FileList | null) => {
    if (files && files.length > 0) {
      onSelectFile(files[0])
    }
  }

  return (
    <main className="flex-1 min-w-0 min-h-0 flex flex-col bg-slate-100 dark:bg-slate-950 no-print transition-colors">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf,image/jpeg,image/png,image/webp,image/bmp"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = ''
        }}
      />

      {/* Workspace Status Bar */}
      <div className="h-12 px-5 bg-white/80 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              frontDataUrl
                ? 'bg-emerald-500 animate-pulse'
                : 'bg-slate-300 dark:bg-slate-600'
            }`}
          />
          <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white shrink-0">
            {frontDataUrl ? 'Ready for Output' : 'Awaiting Document'}
          </span>
          {selectedTemplate && mode !== 'photo' && (
            <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 truncate">
              {mode === 'manual' ? 'MANUAL CROP MODE' : selectedTemplate.name}
            </span>
          )}
          {loadedDoc && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden md:inline">
              • {loadedDoc.fileName} ({loadedDoc.width}×{loadedDoc.height}px
              {loadedDoc.isPdf ? ` • ${loadedDoc.numPages}p` : ''})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {loadedDoc && (
            <>
              <button
                onClick={onOpenTemplateBuilderFromCurrent}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5 shadow-xs dark:shadow-none"
              >
                <Crop className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> Save as
                Template
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5 shadow-xs dark:shadow-none"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />{' '}
                Replace File
              </button>
              <button
                onClick={onClearFile}
                title="Clear Document"
                className="p-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-600/20 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6 custom-scrollbar flex flex-col">
        {errorMsg && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 dark:bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {!loadedDoc ? (
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setIsDragging(false)
              handleFiles(e.dataTransfer.files)
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex-1 min-h-[380px] rounded-3xl border-2 border-dashed flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-slate-300 dark:border-slate-800 hover:border-emerald-500/60 bg-white/70 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-900/50 shadow-xs dark:shadow-none'
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
              {isLoading ? (
                <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Upload className="w-8 h-8" />
              )}
            </div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-wide">
              {isLoading ? 'Rendering High-DPI Document...' : 'Drop PDF or Image Here'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-md">
              Supports encrypted &amp; standard PDFs (e-Aadhaar, Ayushman, PAN, Voter,
              Ration, DL, RC) as well as JPG, PNG, and WEBP at 300+ DPI locally.
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                fileInputRef.current?.click()
              }}
              className="mt-5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md shadow-emerald-950/20"
            >
              <FileText className="w-4 h-4" /> Select Card File
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between gap-5">
            {/* Color Aadhaar Interactive Controls (BRIGHTNESS, BORDER, SHOW MOBILE, LANGUAGE, ZOOM) */}
            {mode === 'layout' &&
              (selectedTemplate?.id === 'aadhaar_color' ||
                selectedTemplate?.id === 'aadhaar_child_color') && (
                <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs dark:shadow-none">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400">
                      Color Aadhaar
                    </span>

                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <span>Brightness</span>
                      <input
                        type="range"
                        min={50}
                        max={150}
                        value={brightness}
                        onChange={(e) => onChangeBrightness(parseInt(e.target.value, 10))}
                        className="w-20 accent-emerald-600 dark:accent-emerald-400 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                      />
                      <span className="font-mono text-[10px] text-slate-800 dark:text-white w-8">
                        {brightness}%
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={onToggleAadhaarBorder}
                      className={`px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-all ${
                        showAadhaarBorder
                          ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      BORDER: {showAadhaarBorder ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 cursor-pointer select-none px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <input
                        type="checkbox"
                        checked={showAadhaarMobile}
                        onChange={onToggleAadhaarMobile}
                        className="accent-emerald-600 rounded"
                      />
                      <span
                        title={
                          hasAadhaarMobile
                            ? 'Show/hide extracted mobile number'
                            : 'No mobile number found in PDF text layer'
                        }
                      >
                        SHOW MOBILE
                      </span>
                    </label>

                    <select
                      value={aadhaarLanguage}
                      onChange={(e) =>
                        onChangeAadhaarLanguage(e.target.value as AadhaarLanguage)
                      }
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:border-emerald-500 rounded-lg px-2.5 py-1 text-[11px] font-bold text-slate-900 dark:text-white outline-none uppercase"
                    >
                      <option value="bengali">Bengali (বাংলা)</option>
                      <option value="english">English</option>
                      <option value="hindi">Hindi (हिन्दी)</option>
                    </select>

                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          onChangePreviewZoom(Math.max(80, previewZoom - 5))
                        }
                        className="px-1.5 text-xs font-black text-slate-700 dark:text-slate-200 hover:text-emerald-600"
                      >
                        −
                      </button>
                      <span className="text-[10px] font-mono font-bold text-slate-900 dark:text-white w-9 text-center">
                        {previewZoom}%
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onChangePreviewZoom(Math.min(120, previewZoom + 5))
                        }
                        className="px-1.5 text-xs font-black text-slate-700 dark:text-slate-200 hover:text-emerald-600"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
              {/* Front Side Card */}
              <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-sm dark:shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-300">
                      Front Side
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {frontRot}°
                    </span>
                    {selectedTemplate && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        • {selectedTemplate.card.w}×{selectedTemplate.card.h}mm
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onRotateSide('front')}
                      title="Rotate 90°"
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <RotateCw className="w-3 h-3" /> Rotate
                    </button>
                    <button
                      onClick={() => onOpenReCrop('front')}
                      title="Manual Re-Crop"
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:text-emerald-300 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <Crop className="w-3 h-3" /> Re-Crop
                    </button>
                    <button
                      onClick={() => onResetSide('front')}
                      title="Reset Front Rotation & Crop"
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-300 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                    <button
                      onClick={onOpenEnhancements}
                      title="Open Image Enhancements"
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500/15 hover:text-cyan-700 dark:hover:text-cyan-300 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <SlidersHorizontal className="w-3 h-3" /> Enhance
                    </button>
                    {frontDataUrl && (
                      <button
                        onClick={() =>
                          setZoomImg({ label: 'Front Side', src: frontDataUrl })
                        }
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                        title="Zoom Inspect"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-white rounded-xl overflow-hidden aspect-[86/54] flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-inner">
                  {frontDataUrl ? (
                    <img
                      src={frontDataUrl}
                      alt="Front Card Preview"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">Processing...</span>
                  )}
                </div>
              </div>

              {/* Back Side Card */}
              <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-sm dark:shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/10 dark:bg-cyan-500/20 border border-cyan-500/30 text-[10px] font-black uppercase text-cyan-700 dark:text-cyan-300">
                      Back Side
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {backRot}°
                    </span>
                    {selectedTemplate && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        • {selectedTemplate.card.w}×{selectedTemplate.card.h}mm
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onRotateSide('back')}
                      title="Rotate 90°"
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <RotateCw className="w-3 h-3" /> Rotate
                    </button>
                    <button
                      onClick={() => onOpenReCrop('back')}
                      title="Manual Re-Crop"
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500/15 hover:text-cyan-700 dark:hover:text-cyan-300 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <Crop className="w-3 h-3" /> Re-Crop
                    </button>
                    <button
                      onClick={() => onResetSide('back')}
                      title="Reset Back Rotation & Crop"
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-300 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                    <button
                      onClick={onOpenEnhancements}
                      title="Open Image Enhancements"
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500/15 hover:text-cyan-700 dark:hover:text-cyan-300 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <SlidersHorizontal className="w-3 h-3" /> Enhance
                    </button>
                    {backDataUrl && (
                      <button
                        onClick={() =>
                          setZoomImg({ label: 'Back Side', src: backDataUrl })
                        }
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                        title="Zoom Inspect"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-white rounded-xl overflow-hidden aspect-[86/54] flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-inner">
                  {mode === 'photo' ? (
                    <div className="text-center p-4 text-slate-500 text-xs">
                      Photo Print Mode uses Front image across sheet slots.
                    </div>
                  ) : backDataUrl ? (
                    <img
                      src={backDataUrl}
                      alt="Back Card Preview"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">No Back Crop</span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-xs dark:shadow-none">
              <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  Output locked to <strong>300 DPI</strong> precision scaling. Add to
                  Sheet to batch multiple cards, or click <strong>PRINT</strong> in the
                  top bar.
                </span>
              </div>

              <button
                onClick={onAddToSheet}
                disabled={!frontDataUrl}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md shadow-indigo-950/20 transition-all"
              >
                <Layers className="w-4 h-4" /> Add to Sheet
              </button>
            </div>
          </div>
        )}
      </div>

      {zoomImg && (
        <div
          onClick={() => setZoomImg(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-8 cursor-zoom-out"
        >
          <div className="relative max-w-4xl w-full flex flex-col items-center gap-3">
            <div className="flex items-center justify-between w-full text-white text-xs font-black uppercase">
              <span>{zoomImg.label} — 300 DPI Inspection</span>
              <button
                onClick={() => setZoomImg(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomImg.src}
              alt={zoomImg.label}
              className="max-h-[80vh] w-auto rounded-xl bg-white shadow-2xl border border-slate-700"
            />
          </div>
        </div>
      )}
    </main>
  )
}
