import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  AadhaarLanguage,
  CardTemplate,
  ImageAdjustments,
  PhotoPreset,
  PrintCalibrationState,
  PrinterProfile,
  RelativeBox,
  RotationDeg,
  SavedCalibrationPreset,
  SheetQueueItem,
  StudioMode,
  StudioPersistedState,
  ThemeMode
} from '@shared/types'
import { BUILTIN_TEMPLATES } from '@renderer/data/builtinTemplates'
import {
  BUILTIN_PRINTER_PROFILES,
  PHOTO_PRESETS
} from '@renderer/data/builtinPrinters'
import {
  DEFAULT_IMAGE_ADJUSTMENTS,
  detectAadhaarFrontBackCrops,
  extractCroppedCardCanvas,
  processCardWithAdjustments,
  rotateCanvas
} from '@renderer/engine/cardProcessor'
import { parseAadhaarText } from '@renderer/engine/aadhaarParser'
import { renderColorAadhaarPair } from '@renderer/engine/aadhaarRenderer'
import {
  loadDocumentFile,
  PdfPasswordRequiredError,
  type LoadedDocumentSource
} from '@renderer/engine/pdfLoader'
import { TopBar } from '@renderer/components/TopBar'
import { LeftSidebar } from '@renderer/components/LeftSidebar'
import { CenterWorkspace } from '@renderer/components/CenterWorkspace'
import { EnhancementsDrawer } from '@renderer/components/EnhancementsDrawer'
import { SheetManagerDrawer } from '@renderer/components/SheetManagerDrawer'
import { PasswordModal } from '@renderer/components/PasswordModal'
import { CropEditorModal } from '@renderer/components/CropEditorModal'
import { PrintPreviewModal } from '@renderer/components/PrintPreviewModal'

const FALLBACK_CALIBRATION: PrintCalibrationState = {
  printerProfileId: 'pvc_a4',
  deviceName: '',
  printSide: 'both',
  offsetXMM: 0,
  offsetYMM: 0,
  cardZoomScale: 1.0,
  extraBleedMM: 1.5,
  topMarginMM: 0,
  gapVMM: 0,
  gapHMM: 0,
  frontRotationOffset: 0,
  backRotationOffset: 0,
  mirrorCard: false,
  showCutGuides: false,
  levels: { blk: 0, wht: 255, gam: 1.0 },
  textSharpness: 0,
  sheetZoom: 1.0
}

export function App() {
  const [hydrated, setHydrated] = useState(false)
  const [theme, setTheme] = useState<ThemeMode>('dark')
  const [mode, setMode] = useState<StudioMode>('layout')
  const [userTemplates, setUserTemplates] = useState<CardTemplate[]>([])
  const [favoriteIds, setFavoriteIds] = useState<string[]>([
    'aadhaar_color',
    'ayushman_1p',
    'pan_nsdl',
    'voter_epic'
  ])
  const [customProfiles, setCustomProfiles] = useState<PrinterProfile[]>([])
  const [calibration, setCalibration] =
    useState<PrintCalibrationState>(FALLBACK_CALIBRATION)
  const [calibrationPresets, setCalibrationPresets] = useState<
    SavedCalibrationPreset[]
  >([])
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('aadhaar_color')
  const [isEnhancementsOpen, setIsEnhancementsOpen] = useState(false)

  const [adjustments, setAdjustments] = useState<ImageAdjustments>(
    DEFAULT_IMAGE_ADJUSTMENTS
  )
  const [selectedPhotoPreset, setSelectedPhotoPreset] = useState<PhotoPreset>(
    PHOTO_PRESETS[0]
  )
  const [photoWidthMM, setPhotoWidthMM] = useState<number>(PHOTO_PRESETS[0].widthMM)
  const [photoHeightMM, setPhotoHeightMM] = useState<number>(PHOTO_PRESETS[0].heightMM)
  const [photoCopies, setPhotoCopies] = useState<number>(PHOTO_PRESETS[0].copies)

  const [loadedDoc, setLoadedDoc] = useState<LoadedDocumentSource | null>(null)
  const [rawFile, setRawFile] = useState<File | null>(null)
  const [isLoadingDoc, setIsLoadingDoc] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [passwordPrompt, setPasswordPrompt] = useState<{
    file: File
    isIncorrect: boolean
  } | null>(null)

  const [frontOverrideCrop, setFrontOverrideCrop] = useState<RelativeBox | null>(null)
  const [backOverrideCrop, setBackOverrideCrop] = useState<RelativeBox | null>(null)
  const [frontRot, setFrontRot] = useState<RotationDeg>(0)
  const [backRot, setBackRot] = useState<RotationDeg>(0)
  const [aadhaarLanguage, setAadhaarLanguage] = useState<AadhaarLanguage>('bengali')
  const [showAadhaarMobile, setShowAadhaarMobile] = useState(true)
  const [showAadhaarBorder, setShowAadhaarBorder] = useState(true)
  const [fontsReady, setFontsReady] = useState(false)

  useEffect(() => {
    document.fonts?.ready.then(() => setFontsReady(true)).catch(() => setFontsReady(true))
  }, [])

  const [frontDataUrl, setFrontDataUrl] = useState('')
  const [backDataUrl, setBackDataUrl] = useState('')

  const [sheetQueue, setSheetQueue] = useState<SheetQueueItem[]>([])
  const [isSheetDrawerOpen, setIsSheetDrawerOpen] = useState(false)
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false)
  const [printTargets, setPrintTargets] = useState<SheetQueueItem[]>([])

  const [cropModal, setCropModal] = useState<
    | { kind: 'recrop'; side: 'front' | 'back' }
    | { kind: 'builder'; templateToEdit: CardTemplate | null }
    | null
  >(null)

  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null)
  const builderFileInputRef = useRef<HTMLInputElement>(null)
  const pendingBuilderEditRef = useRef<CardTemplate | null>(null)

  const showToast = useCallback((text: string, isError = false) => {
    setToast({ text, isError })
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev))
    }, 3500)
  }, [])

  // Sync dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  // Hydrate offline state from Electron userData
  useEffect(() => {
    window.studioAPI
      ?.loadState()
      .then((persisted) => {
        setTheme(persisted.theme === 'light' ? 'light' : 'dark')
        setUserTemplates(persisted.userTemplates)
        setFavoriteIds(persisted.favoriteIds)
        setCustomProfiles(persisted.customPrinterProfiles)
        setCalibration({
          ...FALLBACK_CALIBRATION,
          ...persisted.calibration,
          textSharpness: persisted.calibration?.textSharpness ?? 0
        })
        setCalibrationPresets(persisted.calibrationPresets ?? [])
        setSelectedTemplateId(persisted.lastTemplateId || 'aadhaar_color')
        setMode(persisted.lastMode || 'layout')
        setHydrated(true)
      })
      .catch(() => {
        setHydrated(true)
      })
  }, [])

  // Persist changes locally whenever state updates after hydration
  useEffect(() => {
    if (!hydrated) return
    const nextState: StudioPersistedState = {
      version: 1,
      theme,
      userTemplates,
      favoriteIds,
      customPrinterProfiles: customProfiles,
      calibration,
      calibrationPresets,
      lastTemplateId: selectedTemplateId,
      lastMode: mode
    }
    window.studioAPI?.saveState(nextState).catch(() => undefined)
  }, [
    hydrated,
    theme,
    userTemplates,
    favoriteIds,
    customProfiles,
    calibration,
    calibrationPresets,
    selectedTemplateId,
    mode
  ])

  const allTemplates = useMemo(
    () => [...userTemplates, ...BUILTIN_TEMPLATES],
    [userTemplates]
  )

  const selectedTemplate = useMemo(
    () =>
      allTemplates.find((t) => t.id === selectedTemplateId) ??
      BUILTIN_TEMPLATES[0],
    [allTemplates, selectedTemplateId]
  )

  const loadFileWithTemplate = useCallback(
    async (file: File, password?: string, stitchHint?: 'auto' | 'horizontal' | 'vertical') => {
      setIsLoadingDoc(true)
      setErrorMsg(null)
      try {
        const doc = await loadDocumentFile(file, {
          password,
          stitchDirection: stitchHint ?? selectedTemplate?.stitchHint ?? 'auto'
        })
        setRawFile(file)
        setLoadedDoc(doc)
        setPasswordPrompt(null)
        if (
          doc.isAadhaar &&
          mode === 'layout' &&
          !selectedTemplate.id.startsWith('aadhaar_')
        ) {
          setSelectedTemplateId('aadhaar_color')
          showToast('Auto-detected Aadhaar document → COLOR AADHAAR CARD')
        }
      } catch (err) {
        if (err instanceof PdfPasswordRequiredError) {
          setPasswordPrompt({
            file,
            isIncorrect: err.reason === 'incorrect_password'
          })
        } else {
          setErrorMsg(err instanceof Error ? err.message : 'Failed to load document.')
        }
      } finally {
        setIsLoadingDoc(false)
      }
    },
    [selectedTemplate, mode, showToast]
  )

  // Re-stitch PDF if user switches to a template with a different stitchHint
  const prevStitchRef = useRef<string | undefined>(selectedTemplate?.stitchHint)
  useEffect(() => {
    const nextHint = selectedTemplate?.stitchHint
    if (
      rawFile &&
      loadedDoc?.isPdf &&
      nextHint &&
      prevStitchRef.current !== nextHint
    ) {
      prevStitchRef.current = nextHint
      loadFileWithTemplate(rawFile, undefined, nextHint)
    } else {
      prevStitchRef.current = nextHint
    }
  }, [selectedTemplate, rawFile, loadedDoc?.isPdf, loadFileWithTemplate])

  const parsedAadhaar = useMemo(
    () =>
      loadedDoc
        ? parseAadhaarText(loadedDoc.extractedText, loadedDoc.pdfLines)
        : null,
    [loadedDoc]
  )

  // Auto-crop and apply image/sharpness adjustments whenever inputs change
  useEffect(() => {
    if (!loadedDoc) {
      setFrontDataUrl('')
      setBackDataUrl('')
      return
    }

    if (mode === 'photo') {
      const photoTemplate: CardTemplate = {
        ...selectedTemplate,
        card: { w: photoWidthMM, h: photoHeightMM },
        cropFrontRotation: 0,
        cropBackRotation: 0,
        relCropFront: frontOverrideCrop ?? { rx: 0, ry: 0, rw: 1, rh: 1 },
        relCropBack: { rx: 0, ry: 0, rw: 1, rh: 1 }
      }
      const rawFront = extractCroppedCardCanvas(
        loadedDoc.masterCanvas,
        photoTemplate,
        'front',
        frontOverrideCrop ?? { rx: 0, ry: 0, rw: 1, rh: 1 },
        frontRot
      )
      setFrontDataUrl(processCardWithAdjustments(rawFront, adjustments))
      setBackDataUrl('')
      return
    }

    const activeTpl = selectedTemplate
    const isAadhaarTpl = activeTpl.id.startsWith('aadhaar_')
    const autoAadhaarCrops =
      isAadhaarTpl &&
      mode === 'layout' &&
      (!frontOverrideCrop || !backOverrideCrop)
        ? detectAadhaarFrontBackCrops(
            loadedDoc.masterCanvas,
            activeTpl.relCropFront,
            activeTpl.relCropBack
          )
        : null

    const effectiveFrontRel =
      frontOverrideCrop ??
      (mode === 'manual'
        ? { rx: 0.05, ry: 0.05, rw: 0.44, rh: 0.44 }
        : autoAadhaarCrops?.front ?? activeTpl.relCropFront)
    const effectiveBackRel =
      backOverrideCrop ??
      (mode === 'manual'
        ? { rx: 0.51, ry: 0.05, rw: 0.44, rh: 0.44 }
        : autoAadhaarCrops?.back ?? activeTpl.relCropBack)

    const isColorAadhaarTpl =
      activeTpl.id === 'aadhaar_color' || activeTpl.id === 'aadhaar_child_color'

    let rawFront = extractCroppedCardCanvas(
      loadedDoc.masterCanvas,
      activeTpl,
      'front',
      effectiveFrontRel,
      isColorAadhaarTpl && parsedAadhaar?.hasStructuredText ? 0 : frontRot
    )
    let rawBack = extractCroppedCardCanvas(
      loadedDoc.masterCanvas,
      activeTpl,
      'back',
      effectiveBackRel,
      isColorAadhaarTpl && parsedAadhaar?.hasStructuredText ? 0 : backRot
    )

    if (
      mode === 'layout' &&
      isColorAadhaarTpl &&
      parsedAadhaar?.hasStructuredText &&
      !frontOverrideCrop &&
      !backOverrideCrop
    ) {
      const rendered = renderColorAadhaarPair(rawFront, rawBack, {
        parsed: parsedAadhaar,
        language: aadhaarLanguage,
        showMobile: showAadhaarMobile,
        showBorder: showAadhaarBorder,
        isChild: activeTpl.id === 'aadhaar_child_color'
      })
      rawFront = frontRot !== 0 ? rotateCanvas(rendered.frontCanvas, frontRot) : rendered.frontCanvas
      rawBack = backRot !== 0 ? rotateCanvas(rendered.backCanvas, backRot) : rendered.backCanvas
    }

    setFrontDataUrl(processCardWithAdjustments(rawFront, adjustments))
    setBackDataUrl(processCardWithAdjustments(rawBack, adjustments))
  }, [
    loadedDoc,
    parsedAadhaar,
    aadhaarLanguage,
    showAadhaarMobile,
    showAadhaarBorder,
    fontsReady,
    mode,
    selectedTemplate,
    frontOverrideCrop,
    backOverrideCrop,
    frontRot,
    backRot,
    adjustments,
    photoWidthMM,
    photoHeightMM
  ])

  const handleSelectTemplate = (id: string) => {
    setSelectedTemplateId(id)
    setFrontOverrideCrop(null)
    setBackOverrideCrop(null)
    setFrontRot(0)
    setBackRot(0)
  }

  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleDeleteUserTemplate = (id: string) => {
    setUserTemplates((prev) => prev.filter((t) => t.id !== id))
    setFavoriteIds((prev) => prev.filter((x) => x !== id))
    if (selectedTemplateId === id) {
      setSelectedTemplateId(BUILTIN_TEMPLATES[0].id)
    }
    showToast('Deleted custom template')
  }

  const handleSaveCustomTemplate = (tpl: CardTemplate) => {
    setUserTemplates((prev) => {
      const idx = prev.findIndex((t) => t.id === tpl.id)
      if (idx >= 0) {
        const copy = [...prev]
        copy[idx] = tpl
        return copy
      }
      return [tpl, ...prev]
    })
    setSelectedTemplateId(tpl.id)
    setFrontOverrideCrop(null)
    setBackOverrideCrop(null)
    showToast(`Saved custom template "${tpl.name}"`)
  }

  const buildCurrentCardItems = (): SheetQueueItem[] => {
    if (!frontDataUrl) return []
    if (mode === 'photo') {
      return Array.from({ length: photoCopies }, (_, i) => ({
        id: `photo_${Date.now()}_${i}`,
        templateId: selectedPhotoPreset.id,
        templateName: selectedPhotoPreset.name,
        cardSize: { w: photoWidthMM, h: photoHeightMM },
        frontDataUrl,
        backDataUrl: '',
        rotF: 0,
        rotB: 0,
        createdAt: Date.now()
      }))
    }

    return [
      {
        id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        templateId: selectedTemplate.id,
        templateName: mode === 'manual' ? 'MANUAL CROP' : selectedTemplate.name,
        cardSize: selectedTemplate.card,
        frontDataUrl,
        backDataUrl,
        rotF: 0,
        rotB: 0,
        photoZone: selectedTemplate.photoZone
          ? { front: selectedTemplate.photoZone.rel }
          : undefined,
        createdAt: Date.now()
      }
    ]
  }

  const handleAddToSheet = () => {
    const newItems = buildCurrentCardItems()
    if (newItems.length === 0) return
    setSheetQueue((prev) => [...prev, ...newItems])
    setIsSheetDrawerOpen(true)
    showToast(`Added ${newItems.length} item(s) to Sheet Queue`)
  }

  const handleOpenPrintForCurrentOrQueue = () => {
    if (sheetQueue.length > 0) {
      setPrintTargets(sheetQueue)
      setIsPrintModalOpen(true)
      return
    }
    const current = buildCurrentCardItems()
    if (current.length > 0) {
      setPrintTargets(current)
      setIsPrintModalOpen(true)
    }
  }

  const handleBackupExport = async () => {
    const state: StudioPersistedState = {
      version: 1,
      userTemplates,
      favoriteIds,
      customPrinterProfiles: customProfiles,
      calibration,
      lastTemplateId: selectedTemplateId,
      lastMode: mode
    }
    const res = await window.studioAPI.exportBackup(state)
    if (!res.canceled && res.filePath) {
      showToast(`Backup saved to ${res.filePath}`)
    }
  }

  const handleBackupImport = async () => {
    const res = await window.studioAPI.importBackup()
    if (res.canceled) return
    if (res.error || !res.bundle) {
      showToast(res.error || 'Backup restore failed', true)
      return
    }

    const b = res.bundle
    setUserTemplates((prev) => {
      const map = new Map(prev.map((t) => [t.id, t]))
      b.userTemplates.forEach((t) => map.set(t.id, t))
      return Array.from(map.values())
    })
    setFavoriteIds((prev) => Array.from(new Set([...prev, ...b.favoriteIds])))
    setCustomProfiles((prev) => {
      const map = new Map(prev.map((p) => [p.id, p]))
      b.customPrinterProfiles.forEach((p) => map.set(p.id, p))
      return Array.from(map.values())
    })
    if (b.calibration) {
      setCalibration({
        ...FALLBACK_CALIBRATION,
        ...b.calibration,
        textSharpness: b.calibration.textSharpness ?? 0
      })
    }
    if (Array.isArray(b.calibrationPresets) && b.calibrationPresets.length > 0) {
      setCalibrationPresets((prev) => {
        const map = new Map(prev.map((p) => [p.id, p]))
        b.calibrationPresets?.forEach((p) => map.set(p.id, p))
        return Array.from(map.values())
      })
    }
    showToast(
      `Restored ${b.userTemplates.length} custom template(s) & calibration settings`
    )
  }

  const activePaperProfileName = useMemo(() => {
    const all = [...BUILTIN_PRINTER_PROFILES, ...customProfiles]
    return (
      all.find((p) => p.id === calibration.printerProfileId)?.name ??
      BUILTIN_PRINTER_PROFILES[0].name
    )
  }, [customProfiles, calibration.printerProfileId])

  const activeTemplateLabel =
    mode === 'photo'
      ? selectedPhotoPreset.name
      : mode === 'manual'
        ? 'Manual Crop'
        : selectedTemplate.name

  const handleOpenTemplateBuilder = (templateToEdit?: CardTemplate | null) => {
    if (loadedDoc) {
      setCropModal({ kind: 'builder', templateToEdit: templateToEdit ?? null })
      return
    }
    pendingBuilderEditRef.current = templateToEdit ?? null
    builderFileInputRef.current?.click()
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 select-none transition-colors">
      <input
        ref={builderFileInputRef}
        type="file"
        accept=".pdf,application/pdf,image/jpeg,image/png,image/webp,image/bmp"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          await loadFileWithTemplate(file)
          setCropModal({
            kind: 'builder',
            templateToEdit: pendingBuilderEditRef.current
          })
        }}
      />

      <TopBar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        activeTemplateName={activeTemplateLabel}
        activePaperProfileName={activePaperProfileName}
        activePrintSide={calibration.printSide}
        isEnhancementsOpen={isEnhancementsOpen}
        onToggleEnhancements={() => setIsEnhancementsOpen((v) => !v)}
        sheetCount={sheetQueue.length}
        isSheetDrawerOpen={isSheetDrawerOpen}
        onToggleSheetDrawer={() => setIsSheetDrawerOpen((v) => !v)}
        onBackupExport={handleBackupExport}
        onBackupImport={handleBackupImport}
        onOpenPrintPreview={handleOpenPrintForCurrentOrQueue}
        canPrint={Boolean(frontDataUrl) || sheetQueue.length > 0}
      />

      <div className="flex-1 min-h-0 flex overflow-hidden">
        <LeftSidebar
          mode={mode}
          onChangeMode={setMode}
          templates={allTemplates}
          favoriteIds={favoriteIds}
          selectedTemplateId={selectedTemplateId}
          onSelectTemplate={handleSelectTemplate}
          onToggleFavorite={handleToggleFavorite}
          onOpenTemplateBuilder={handleOpenTemplateBuilder}
          onDeleteUserTemplate={handleDeleteUserTemplate}
          selectedPhotoPreset={selectedPhotoPreset}
          photoWidthMM={photoWidthMM}
          photoHeightMM={photoHeightMM}
          photoCopies={photoCopies}
          onSelectPhotoPreset={(preset) => {
            setSelectedPhotoPreset(preset)
            setPhotoWidthMM(preset.widthMM)
            setPhotoHeightMM(preset.heightMM)
            setPhotoCopies(preset.copies)
          }}
          onChangePhotoDims={(w, h) => {
            setPhotoWidthMM(w)
            setPhotoHeightMM(h)
          }}
          onChangePhotoCopies={setPhotoCopies}
        />

        <CenterWorkspace
          mode={mode}
          selectedTemplate={selectedTemplate}
          loadedDoc={loadedDoc}
          frontDataUrl={frontDataUrl}
          backDataUrl={backDataUrl}
          frontRot={frontRot}
          backRot={backRot}
          aadhaarLanguage={aadhaarLanguage}
          onChangeAadhaarLanguage={setAadhaarLanguage}
          showAadhaarMobile={showAadhaarMobile}
          onToggleAadhaarMobile={() => setShowAadhaarMobile((v) => !v)}
          hasAadhaarMobile={Boolean(parsedAadhaar?.mobile)}
          showAadhaarBorder={showAadhaarBorder}
          onToggleAadhaarBorder={() => setShowAadhaarBorder((v) => !v)}
          brightness={adjustments.brightness}
          onChangeBrightness={(val) =>
            setAdjustments((prev) => ({ ...prev, brightness: val }))
          }
          previewZoom={Math.round(calibration.cardZoomScale * 100)}
          onChangePreviewZoom={(val) =>
            setCalibration((prev) => ({
              ...prev,
              cardZoomScale: Number((val / 100).toFixed(2))
            }))
          }
          isLoading={isLoadingDoc}
          errorMsg={errorMsg}
          onSelectFile={(file) => {
            setFrontOverrideCrop(null)
            setBackOverrideCrop(null)
            setFrontRot(0)
            setBackRot(0)
            loadFileWithTemplate(file)
          }}
          onClearFile={() => {
            setLoadedDoc(null)
            setRawFile(null)
            setFrontDataUrl('')
            setBackDataUrl('')
            setFrontOverrideCrop(null)
            setBackOverrideCrop(null)
            setErrorMsg(null)
          }}
          onRotateSide={(side) => {
            if (side === 'front') {
              setFrontRot((r) => (((r + 90) % 360) as RotationDeg))
            } else {
              setBackRot((r) => (((r + 90) % 360) as RotationDeg))
            }
          }}
          onResetSide={(side) => {
            if (side === 'front') {
              setFrontRot(0)
              setFrontOverrideCrop(null)
            } else {
              setBackRot(0)
              setBackOverrideCrop(null)
            }
          }}
          onOpenReCrop={(side) => {
            if (!loadedDoc) return
            setCropModal({ kind: 'recrop', side })
          }}
          onOpenEnhancements={() => setIsEnhancementsOpen(true)}
          onAddToSheet={handleAddToSheet}
          onOpenTemplateBuilderFromCurrent={() => handleOpenTemplateBuilder(null)}
        />

        <EnhancementsDrawer
          isOpen={isEnhancementsOpen}
          onClose={() => setIsEnhancementsOpen(false)}
          adjustments={adjustments}
          onChangeAdjustments={setAdjustments}
        />

        {isSheetDrawerOpen && (
          <SheetManagerDrawer
            items={sheetQueue}
            onDuplicate={(id) => {
              const target = sheetQueue.find((x) => x.id === id)
              if (!target) return
              setSheetQueue((prev) => [
                ...prev,
                {
                  ...target,
                  id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
                }
              ])
            }}
            onRemove={(id) =>
              setSheetQueue((prev) => prev.filter((x) => x.id !== id))
            }
            onClear={() => setSheetQueue([])}
            onPrintSheet={() => {
              if (sheetQueue.length === 0) return
              setPrintTargets(sheetQueue)
              setIsPrintModalOpen(true)
            }}
            onClose={() => setIsSheetDrawerOpen(false)}
          />
        )}
      </div>

      {passwordPrompt && (
        <PasswordModal
          fileName={passwordPrompt.file.name}
          isIncorrect={passwordPrompt.isIncorrect}
          onConfirm={(pwd) => loadFileWithTemplate(passwordPrompt.file, pwd)}
          onCancel={() => setPasswordPrompt(null)}
        />
      )}

      {cropModal && loadedDoc && (
        <CropEditorModal
          mode={cropModal.kind === 'recrop' ? 'recrop-single' : 'template-builder'}
          title={
            cropModal.kind === 'recrop'
              ? `Re-Crop ${cropModal.side.toUpperCase()} Bounding Box`
              : cropModal.templateToEdit
                ? `Edit Template: ${cropModal.templateToEdit.name}`
                : 'Custom Template Builder'
          }
          previewDataUrl={loadedDoc.previewDataUrl}
          sourceWidth={loadedDoc.width}
          sourceHeight={loadedDoc.height}
          initialSide={cropModal.kind === 'recrop' ? cropModal.side : 'front'}
          initialFrontCrop={frontOverrideCrop ?? selectedTemplate.relCropFront}
          initialBackCrop={backOverrideCrop ?? selectedTemplate.relCropBack}
          initialTemplate={
            cropModal.kind === 'builder' ? cropModal.templateToEdit : null
          }
          onApplySingle={(side, crop) => {
            if (side === 'front') setFrontOverrideCrop(crop)
            else setBackOverrideCrop(crop)
          }}
          onSaveTemplate={handleSaveCustomTemplate}
          onClose={() => setCropModal(null)}
        />
      )}

      {isPrintModalOpen && printTargets.length > 0 && (
        <PrintPreviewModal
          items={printTargets}
          calibration={calibration}
          customProfiles={customProfiles}
          calibrationPresets={calibrationPresets}
          onSaveCalibrationPreset={(preset) => {
            setCalibrationPresets((prev) => [preset, ...prev])
            showToast(`Saved calibration preset "${preset.name}"`)
          }}
          onDeleteCalibrationPreset={(id) => {
            setCalibrationPresets((prev) => prev.filter((p) => p.id !== id))
          }}
          onChangeCalibration={setCalibration}
          onClose={() => setIsPrintModalOpen(false)}
        />
      )}

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border text-xs font-bold shadow-2xl no-print ${
            toast.isError
              ? 'bg-rose-950/95 border-rose-500/50 text-rose-200'
              : 'bg-gray-900/95 border-emerald-500/50 text-emerald-300'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}
