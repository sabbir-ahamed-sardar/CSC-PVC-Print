import { useRef, useState } from 'react'
import {
  CheckCircle2,
  Crop,
  FilePlus2,
  FileText,
  Layers,
  Maximize2,
  RotateCw,
  Trash2,
  Upload,
  X
} from 'lucide-react'
import type { CardTemplate, RotationDeg, StudioMode } from '@shared/types'
import type { LoadedDocumentSource } from '@renderer/engine/pdfLoader'

interface CenterWorkspaceProps {
  mode: StudioMode
  selectedTemplate: CardTemplate | null
  loadedDoc: LoadedDocumentSource | null
  frontDataUrl: string
  backDataUrl: string
  frontRot: RotationDeg
  backRot: RotationDeg
  isLoading: boolean
  errorMsg: string | null
  onSelectFile: (file: File) => void
  onClearFile: () => void
  onRotateSide: (side: 'front' | 'back') => void
  onOpenReCrop: (side: 'front' | 'back') => void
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
  isLoading,
  errorMsg,
  onSelectFile,
  onClearFile,
  onRotateSide,
  onOpenReCrop,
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
    <main className="flex-1 min-w-0 min-h-0 flex flex-col bg-gray-950 no-print">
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
      <div className="h-12 px-5 bg-gray-900/50 border-b border-gray-800/80 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              frontDataUrl ? 'bg-emerald-500 animate-pulse' : 'bg-gray-600'
            }`}
          />
          <span className="text-xs font-black uppercase tracking-wider text-white">
            {frontDataUrl ? 'Ready for Output' : 'Awaiting Document'}
          </span>
          {selectedTemplate && mode !== 'photo' && (
            <span className="px-2.5 py-0.5 rounded-lg bg-gray-800 border border-gray-700 text-[10px] font-bold text-emerald-400 truncate">
              {mode === 'manual' ? 'MANUAL CROP MODE' : selectedTemplate.name}
            </span>
          )}
          {loadedDoc && (
            <span className="text-[11px] text-gray-400 truncate hidden md:inline">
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
                className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-[10px] font-bold uppercase tracking-wider text-gray-200 flex items-center gap-1.5"
              >
                <Crop className="w-3.5 h-3.5 text-sky-400" /> Save as Template
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-[10px] font-bold uppercase tracking-wider text-gray-200 flex items-center gap-1.5"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-emerald-400" /> Replace File
              </button>
              <button
                onClick={onClearFile}
                title="Clear Document"
                className="p-1.5 rounded-xl bg-gray-800 hover:bg-rose-600/20 border border-gray-700 text-gray-400 hover:text-rose-400"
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
          <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-medium">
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
                ? 'border-emerald-400 bg-emerald-500/10'
                : 'border-gray-800 hover:border-emerald-500/60 bg-gray-900/30 hover:bg-gray-900/50'
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
              {isLoading ? (
                <div className="w-7 h-7 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Upload className="w-8 h-8" />
              )}
            </div>
            <h2 className="text-lg font-black text-white tracking-wide">
              {isLoading ? 'Rendering High-DPI Document...' : 'Drop PDF or Image Here'}
            </h2>
            <p className="text-xs text-gray-400 mt-1.5 max-w-md">
              Supports encrypted &amp; standard PDFs (e-Aadhaar, Ayushman, PAN, Voter,
              Ration, DL, RC) as well as JPG, PNG, and WEBP at 300+ DPI locally.
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                fileInputRef.current?.click()
              }}
              className="mt-5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-950/60"
            >
              <FileText className="w-4 h-4" /> Select Card File
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between gap-6">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
              {/* Front Preview Pane */}
              <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-4 space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-black uppercase text-emerald-300">
                      Front Preview
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {frontRot}°
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onRotateSide('front')}
                      className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-[10px] font-bold text-gray-200 flex items-center gap-1"
                    >
                      <RotateCw className="w-3 h-3" /> Rotate
                    </button>
                    <button
                      onClick={() => onOpenReCrop('front')}
                      className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-emerald-600/20 hover:text-emerald-300 text-[10px] font-bold text-gray-200 flex items-center gap-1"
                    >
                      <Crop className="w-3 h-3" /> Re-Crop
                    </button>
                    {frontDataUrl && (
                      <button
                        onClick={() =>
                          setZoomImg({ label: 'Front Preview', src: frontDataUrl })
                        }
                        className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300"
                        title="Zoom Inspect"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl overflow-hidden aspect-[86/54] flex items-center justify-center border border-gray-700 shadow-inner">
                  {frontDataUrl ? (
                    <img
                      src={frontDataUrl}
                      alt="Front Card Preview"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-gray-400">Processing...</span>
                  )}
                </div>
              </div>

              {/* Back Preview Pane */}
              <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-4 space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-500/40 text-[10px] font-black uppercase text-sky-300">
                      Back Preview
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {backRot}°
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onRotateSide('back')}
                      className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-[10px] font-bold text-gray-200 flex items-center gap-1"
                    >
                      <RotateCw className="w-3 h-3" /> Rotate
                    </button>
                    <button
                      onClick={() => onOpenReCrop('back')}
                      className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-sky-600/20 hover:text-sky-300 text-[10px] font-bold text-gray-200 flex items-center gap-1"
                    >
                      <Crop className="w-3 h-3" /> Re-Crop
                    </button>
                    {backDataUrl && (
                      <button
                        onClick={() =>
                          setZoomImg({ label: 'Back Preview', src: backDataUrl })
                        }
                        className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300"
                        title="Zoom Inspect"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl overflow-hidden aspect-[86/54] flex items-center justify-center border border-gray-700 shadow-inner">
                  {mode === 'photo' ? (
                    <div className="text-center p-4 text-gray-500 text-xs">
                      Photo Print Mode uses Front image across sheet slots.
                    </div>
                  ) : backDataUrl ? (
                    <img
                      src={backDataUrl}
                      alt="Back Card Preview"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-gray-400">No Back Crop</span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-gray-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Output locked to <strong>300 DPI</strong> precision scaling. Add to Sheet
                  to combine multiple cards, or click <strong>PRINT</strong> in the top bar.
                </span>
              </div>

              <button
                onClick={onAddToSheet}
                disabled={!frontDataUrl}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-950/50 transition-all"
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
                className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomImg.src}
              alt={zoomImg.label}
              className="max-h-[80vh] w-auto rounded-xl bg-white shadow-2xl border border-gray-700"
            />
          </div>
        </div>
      )}
    </main>
  )
}
