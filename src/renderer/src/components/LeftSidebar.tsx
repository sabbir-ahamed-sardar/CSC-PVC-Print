import { useMemo, useState } from 'react'
import {
  Camera,
  CreditCard,
  Edit3,
  FolderHeart,
  Library,
  Plus,
  RotateCcw,
  Scissors,
  Search,
  Sparkles,
  Star,
  Trash2,
  UserCheck
} from 'lucide-react'
import type {
  CardTemplate,
  ImageAdjustments,
  PhotoPreset,
  StudioMode,
  TemplateLibraryTab,
  TextBoldLevel
} from '@shared/types'
import { DEFAULT_IMAGE_ADJUSTMENTS } from '@renderer/engine/cardProcessor'
import { PHOTO_PRESETS } from '@renderer/data/builtinPrinters'

interface LeftSidebarProps {
  mode: StudioMode
  onChangeMode: (mode: StudioMode) => void
  templates: CardTemplate[]
  favoriteIds: string[]
  selectedTemplateId: string
  onSelectTemplate: (id: string) => void
  onToggleFavorite: (id: string) => void
  onOpenTemplateBuilder: (templateToEdit?: CardTemplate | null) => void
  onDeleteUserTemplate: (id: string) => void
  adjustments: ImageAdjustments
  onChangeAdjustments: (next: ImageAdjustments) => void
  selectedPhotoPreset: PhotoPreset
  photoWidthMM: number
  photoHeightMM: number
  photoCopies: number
  onSelectPhotoPreset: (preset: PhotoPreset) => void
  onChangePhotoDims: (w: number, h: number) => void
  onChangePhotoCopies: (copies: number) => void
}

export function LeftSidebar({
  mode,
  onChangeMode,
  templates,
  favoriteIds,
  selectedTemplateId,
  onSelectTemplate,
  onToggleFavorite,
  onOpenTemplateBuilder,
  onDeleteUserTemplate,
  adjustments,
  onChangeAdjustments,
  selectedPhotoPreset,
  photoWidthMM,
  photoHeightMM,
  photoCopies,
  onSelectPhotoPreset,
  onChangePhotoDims,
  onChangePhotoCopies
}: LeftSidebarProps) {
  const [libraryTab, setLibraryTab] = useState<TemplateLibraryTab>('official')
  const [searchQuery, setSearchQuery] = useState('')

  const favSet = useMemo(() => new Set(favoriteIds), [favoriteIds])

  const counts = useMemo(() => {
    const official = templates.filter((t) => t.isOfficial).length
    const favorites = templates.filter((t) => favSet.has(t.id)).length
    const user = templates.filter((t) => !t.isOfficial).length
    return { official, favorites, user }
  }, [templates, favSet])

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return templates.filter((t) => {
      if (libraryTab === 'official' && !t.isOfficial) return false
      if (libraryTab === 'favorites' && !favSet.has(t.id)) return false
      if (libraryTab === 'user' && t.isOfficial) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      )
    })
  }, [templates, libraryTab, favSet, searchQuery])

  const updateAdj = <K extends keyof ImageAdjustments>(
    key: K,
    val: ImageAdjustments[K]
  ) => {
    onChangeAdjustments({ ...adjustments, [key]: val })
  }

  return (
    <aside className="w-80 bg-gray-900/95 border-r border-gray-800 flex flex-col shrink-0 min-h-0 no-print">
      {/* Format Profile Selector */}
      <div className="p-3 border-b border-gray-800 space-y-2">
        <div className="text-[10px] font-black uppercase tracking-widest text-gray-500">
          Format Profile
        </div>
        <div className="grid grid-cols-3 gap-1 bg-gray-950 p-1 rounded-xl border border-gray-800">
          <button
            onClick={() => onChangeMode('layout')}
            className={`py-2 px-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition-all ${
              mode === 'layout'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Layout
          </button>
          <button
            onClick={() => onChangeMode('photo')}
            className={`py-2 px-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition-all ${
              mode === 'photo'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Photo Print
          </button>
          <button
            onClick={() => onChangeMode('manual')}
            className={`py-2 px-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition-all ${
              mode === 'manual'
                ? 'bg-amber-600 text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            Manual
          </button>
        </div>
      </div>

      {/* Mode-Specific Library / Settings */}
      {mode === 'photo' ? (
        <div className="p-3 border-b border-gray-800 space-y-3 overflow-y-auto max-h-80 custom-scrollbar">
          <div className="text-[10px] font-black uppercase tracking-widest text-indigo-400">
            Passport &amp; Photo Presets
          </div>
          <div className="space-y-1.5">
            {PHOTO_PRESETS.map((preset) => {
              const active = selectedPhotoPreset.id === preset.id
              return (
                <button
                  key={preset.id}
                  onClick={() => onSelectPhotoPreset(preset)}
                  className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between transition-all ${
                    active
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-gray-950/70 border-gray-800 text-gray-300 hover:border-gray-700'
                  }`}
                >
                  <span className="font-bold">{preset.name}</span>
                  <span className="text-[10px] text-indigo-300 font-mono">
                    {preset.copies}×
                  </span>
                </button>
              )
            })}
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <label className="space-y-1">
              <span className="text-[9px] font-bold uppercase text-gray-500 block">
                W (mm)
              </span>
              <input
                type="number"
                step="0.5"
                min="10"
                max="200"
                value={photoWidthMM}
                onChange={(e) =>
                  onChangePhotoDims(parseFloat(e.target.value) || 35, photoHeightMM)
                }
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1 text-xs text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[9px] font-bold uppercase text-gray-500 block">
                H (mm)
              </span>
              <input
                type="number"
                step="0.5"
                min="10"
                max="280"
                value={photoHeightMM}
                onChange={(e) =>
                  onChangePhotoDims(photoWidthMM, parseFloat(e.target.value) || 45)
                }
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1 text-xs text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[9px] font-bold uppercase text-gray-500 block">
                Copies
              </span>
              <input
                type="number"
                min="1"
                max="24"
                value={photoCopies}
                onChange={(e) =>
                  onChangePhotoCopies(Math.max(1, Math.min(24, parseInt(e.target.value) || 1)))
                }
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1 text-xs text-white"
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col border-b border-gray-800">
          <div className="p-3 pb-2 space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                Choose Template
              </span>
              <button
                onClick={() => onOpenTemplateBuilder(null)}
                className="px-2 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3 h-3" /> New Design
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 55+ card templates or ID..."
                className="w-full bg-gray-950 border border-gray-800 focus:border-emerald-500 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white outline-none transition-colors"
              />
            </div>

            <div className="grid grid-cols-3 gap-1 text-[9px] font-black uppercase">
              <button
                onClick={() => setLibraryTab('official')}
                className={`py-1.5 px-1 rounded-lg border flex items-center justify-center gap-1 transition-all ${
                  libraryTab === 'official'
                    ? 'bg-emerald-600/20 border-emerald-500/60 text-emerald-300'
                    : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <Library className="w-3 h-3" />
                Official ({counts.official})
              </button>
              <button
                onClick={() => setLibraryTab('favorites')}
                className={`py-1.5 px-1 rounded-lg border flex items-center justify-center gap-1 transition-all ${
                  libraryTab === 'favorites'
                    ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                    : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <FolderHeart className="w-3 h-3" />
                Favs ({counts.favorites})
              </button>
              <button
                onClick={() => setLibraryTab('user')}
                className={`py-1.5 px-1 rounded-lg border flex items-center justify-center gap-1 transition-all ${
                  libraryTab === 'user'
                    ? 'bg-sky-500/20 border-sky-500/60 text-sky-300'
                    : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <UserCheck className="w-3 h-3" />
                User ({counts.user})
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-3 space-y-1.5 custom-scrollbar">
            {filteredTemplates.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-500">
                No matching templates in this tab.
              </div>
            ) : (
              filteredTemplates.map((tpl) => {
                const isSelected = tpl.id === selectedTemplateId
                const isFav = favSet.has(tpl.id)
                return (
                  <div
                    key={tpl.id}
                    onClick={() => onSelectTemplate(tpl.id)}
                    className={`group px-2.5 py-2 rounded-xl border cursor-pointer flex items-center justify-between gap-2 transition-all ${
                      isSelected
                        ? 'bg-emerald-600/15 border-emerald-500 text-white shadow-sm'
                        : 'bg-gray-950/70 border-gray-800/80 hover:border-gray-700 text-gray-300'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold truncate">{tpl.name}</div>
                      <div className="text-[9px] text-gray-500 font-mono truncate">
                        ID: {tpl.id} • {tpl.card.w}×{tpl.card.h}mm
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!tpl.isOfficial && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onOpenTemplateBuilder(tpl)
                            }}
                            title="Edit Custom Template"
                            className="p-1 rounded-md text-gray-500 hover:text-sky-400 hover:bg-gray-800"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onDeleteUserTemplate(tpl.id)
                            }}
                            title="Delete Custom Template"
                            className="p-1 rounded-md text-gray-500 hover:text-rose-400 hover:bg-gray-800"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onToggleFavorite(tpl.id)
                        }}
                        title={isFav ? 'Remove from Favorites' : 'Pin to Favorites'}
                        className={`p-1 rounded-md transition-colors ${
                          isFav
                            ? 'text-amber-400'
                            : 'text-gray-600 hover:text-amber-300'
                        }`}
                      >
                        <Star
                          className="w-3.5 h-3.5"
                          fill={isFav ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* Pre-Print Image & Sharpness Adjustments */}
      <div className="p-3 space-y-2.5 shrink-0 bg-gray-900">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Card Enhancements
          </span>
          <button
            onClick={() => onChangeAdjustments(DEFAULT_IMAGE_ADJUSTMENTS)}
            className="text-[9px] font-bold uppercase text-gray-500 hover:text-emerald-400 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>

        {(
          [
            { key: 'brightness', label: 'Brightness', min: 50, max: 150, unit: '%' },
            { key: 'contrast', label: 'Contrast', min: 50, max: 150, unit: '%' },
            { key: 'saturation', label: 'Saturation', min: 0, max: 200, unit: '%' },
            { key: 'temperature', label: 'Temperature', min: -100, max: 100, unit: '' },
            { key: 'sharpness', label: 'Text Sharpness', min: -100, max: 100, unit: '' }
          ] as const
        ).map((s) => (
          <div key={s.key} className="space-y-1">
            <div className="flex justify-between text-[9px] font-bold uppercase text-gray-400">
              <span>{s.label}</span>
              <span className="text-white font-mono">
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
              className="w-full accent-emerald-500 h-1 bg-gray-950 rounded-lg cursor-pointer"
            />
          </div>
        ))}

        <div className="flex items-center justify-between pt-1">
          <span className="text-[9px] font-bold uppercase text-gray-400">
            Text Crispness
          </span>
          <div className="flex gap-1">
            {(['none', 'normal', 'bold', 'extra'] as TextBoldLevel[]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => updateAdj('textBoldLevel', lvl)}
                className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${
                  adjustments.textBoldLevel === lvl
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
