import { useMemo, useState } from 'react'
import {
  Camera,
  CreditCard,
  Edit3,
  Plus,
  Scissors,
  Search,
  Star,
  Trash2
} from 'lucide-react'
import type {
  CardTemplate,
  PhotoPreset,
  StudioMode,
  TemplateLibraryTab
} from '@shared/types'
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
  selectedPhotoPreset,
  photoWidthMM,
  photoHeightMM,
  photoCopies,
  onSelectPhotoPreset,
  onChangePhotoDims,
  onChangePhotoCopies
}: LeftSidebarProps) {
  const [libraryTab, setLibraryTab] = useState<TemplateLibraryTab>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const favSet = useMemo(() => new Set(favoriteIds), [favoriteIds])

  const counts = useMemo(() => {
    const all = templates.length
    const official = templates.filter((t) => t.isOfficial).length
    const favorites = templates.filter((t) => favSet.has(t.id)).length
    const user = templates.filter((t) => !t.isOfficial).length
    return { all, official, favorites, user }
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

  return (
    <aside className="w-76 bg-white dark:bg-slate-900/95 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0 min-h-0 no-print transition-colors">
      {/* Segmented Mode Tabs */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
        <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Studio Mode
        </div>
        <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => onChangeMode('layout')}
            className={`py-2 px-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition-all ${
              mode === 'layout'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Layout
          </button>
          <button
            onClick={() => onChangeMode('photo')}
            className={`py-2 px-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition-all ${
              mode === 'photo'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Photo Print
          </button>
          <button
            onClick={() => onChangeMode('manual')}
            className={`py-2 px-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition-all ${
              mode === 'manual'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            Manual Crop
          </button>
        </div>
      </div>

      {/* Mode-Specific Library / Settings */}
      {mode === 'photo' ? (
        <div className="flex-1 min-h-0 p-3 space-y-3 overflow-y-auto custom-scrollbar">
          <div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Passport &amp; Photo Presets
          </div>
          <div className="space-y-1.5">
            {PHOTO_PRESETS.map((preset) => {
              const active = selectedPhotoPreset.id === preset.id
              return (
                <button
                  key={preset.id}
                  onClick={() => onSelectPhotoPreset(preset)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                    active
                      ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-950 dark:text-white shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="font-bold">{preset.name}</span>
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-300 font-mono font-bold">
                    {preset.copies}×
                  </span>
                </button>
              )
            })}
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="space-y-1">
              <span className="text-[9px] font-bold uppercase text-slate-500 block">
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
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[9px] font-bold uppercase text-slate-500 block">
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
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[9px] font-bold uppercase text-slate-500 block">
                Copies
              </span>
              <input
                type="number"
                min="1"
                max="24"
                value={photoCopies}
                onChange={(e) =>
                  onChangePhotoCopies(
                    Math.max(1, Math.min(24, parseInt(e.target.value) || 1))
                  )
                }
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="p-3 pb-2.5 space-y-2.5 shrink-0 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Card Templates
              </span>
              <button
                onClick={() => onOpenTemplateBuilder(null)}
                className="px-2.5 py-1 rounded-lg bg-emerald-600/10 dark:bg-emerald-600/20 hover:bg-emerald-600/20 dark:hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3 h-3" /> New Template
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 55+ card templates..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-colors"
              />
            </div>

            {/* Pill Filters: All | Official | Favorites | Custom */}
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: `All (${counts.all})` },
                  { id: 'official', label: `Official (${counts.official})` },
                  { id: 'favorites', label: `Favs (${counts.favorites})` },
                  { id: 'user', label: `Custom (${counts.user})` }
                ] as const
              ).map((tab) => {
                const active = libraryTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setLibraryTab(tab.id)}
                    className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wide border transition-all ${
                      active
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
            {filteredTemplates.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                No matching templates in this filter.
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
                        ? 'bg-emerald-50 dark:bg-emerald-600/15 border-emerald-500 text-emerald-950 dark:text-white shadow-xs'
                        : 'bg-slate-50/80 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold truncate">{tpl.name}</div>
                      <div className="text-[9px] text-slate-500 font-mono truncate">
                        {tpl.id} • {tpl.card.w}×{tpl.card.h}mm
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
                            className="p-1 rounded-md text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-200 dark:hover:bg-slate-800"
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
                            className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200 dark:hover:bg-slate-800"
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
                            ? 'text-amber-500 dark:text-amber-400'
                            : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'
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
    </aside>
  )
}
