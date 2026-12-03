export type StudioMode = 'layout' | 'photo' | 'manual'

export type ThemeMode = 'dark' | 'light'

export type AadhaarLanguage = 'bengali' | 'english' | 'hindi'

export interface AadhaarParsedData {
  hasStructuredText: boolean
  aadhaarNumber: string
  vid: string
  nameEnglish: string
  nameLocal: string
  dob: string
  gender: string
  mobile: string
  address: string
  addressLocal?: string
  issueDate: string
}

export type TemplateCategory =
  | 'aadhaar'
  | 'health'
  | 'pan'
  | 'voter'
  | 'ration'
  | 'driving_license'
  | 'vehicle_rc'
  | 'labour_agri'
  | 'identity'
  | 'custom'

export type TemplateLibraryTab = 'all' | 'official' | 'favorites' | 'user'

export type RotationDeg = 0 | 90 | 180 | 270

export type TextBoldLevel = 'none' | 'normal' | 'bold' | 'extra'

export type PrintSideMode = 'both' | 'front_only' | 'back_only'

export interface PixelBox {
  x: number
  y: number
  w: number
  h: number
}

export interface RelativeBox {
  rx: number
  ry: number
  rw: number
  rh: number
}

export interface DimensionsMM {
  w: number
  h: number
}

export interface TonalLevels {
  blk: number // Shadows: 0..127 (default 0)
  wht: number // Highlights: 128..255 (default 255)
  gam: number // Midtones: 0.1..3.0 step 0.05 (default 1.0)
}

export interface ImageAdjustments {
  brightness: number // 50..150 (default 100)
  contrast: number // 50..150 (default 100)
  saturation: number // 0..200 (default 100)
  temperature: number // -100..100 (default 0)
  sharpness: number // -100..100 (default 0)
  textBoldLevel: TextBoldLevel // none | normal | bold | extra
}

export interface TemplateAdjustmentRegion {
  type: 'fill' | 'levels'
  side?: 'front' | 'back'
  color?: string
  rel: RelativeBox
  levels?: TonalLevels
}

export interface TemplatePatchRegion {
  id: string
  label?: string
  side?: 'front' | 'back'
  rel: RelativeBox
  relTarget: RelativeBox
  abs?: PixelBox
}

export interface TemplateLayoutConfig {
  fx: number
  fy: number
  bx: number
  by: number
  rotF: RotationDeg
  rotB: RotationDeg
  bleed: number
  innerBleed: number
  contrast: number
  brightness: number
  saturation: number
  multiply: boolean
  featherF: number
  featherB: number
  fImgOffX: number
  fImgOffY: number
  fImgScale: number
  bImgOffX: number
  bImgOffY: number
  bImgScale: number
  printSettings?: {
    contentScale: number
    bleedMM: number
    showGuides: boolean
  }
}

export interface CardTemplate {
  id: string
  name: string
  category: TemplateCategory
  isOfficial: boolean
  source: 'local-builtin' | 'user' | 'manual' | 'imported'
  card: DimensionsMM
  paper: DimensionsMM
  referenceWidth: number
  referenceHeight: number
  cropFront: PixelBox
  cropBack: PixelBox
  relCropFront: RelativeBox
  relCropBack: RelativeBox
  cropFrontRotation: RotationDeg
  cropBackRotation: RotationDeg
  stitchHint?: 'auto' | 'horizontal' | 'vertical'
  layout: TemplateLayoutConfig
  adjustments?: TemplateAdjustmentRegion[]
  patches?: TemplatePatchRegion[]
  photoZone?: {
    rel: RelativeBox
    relTarget?: RelativeBox
  } | null
  notes?: string
}

export interface PrinterSlotMM {
  xMM: number
  yMM: number
  backXMM?: number
  backYMM?: number
  wrapperWidthMM?: number
  wrapperHeightMM?: number
}

export type SheetArrangement =
  | 'separate_front_back_mirrored_cols'
  | 'separate_front_back'
  | 'same_sheet_side_by_side'
  | 'same_sheet_stacked_back_180'

export interface PrinterProfile {
  id: string
  name: string
  paperWidthMM: number
  paperHeightMM: number
  pageSizeCss: string
  cardWidthMM: number
  cardHeightMM: number
  itemsPerSheet: number
  sheetArrangement: SheetArrangement
  supportsExtraBleed: boolean
  supportsCardGap: boolean
  supportsTopMargin: boolean
  defaultBleedMM: number
  defaultRotationFront: RotationDeg
  defaultRotationBack: RotationDeg
  driverRecommendations: {
    paperSize: string
    paperSource?: string
    paperType: string
    orientation: string
    quality: string
    borderless: string
  }
  slots: PrinterSlotMM[]
}

export interface PrintCalibrationState {
  printerProfileId: string
  deviceName: string
  printSide: PrintSideMode
  offsetXMM: number // step 0.1
  offsetYMM: number // step 0.1
  cardZoomScale: number // 0.80..1.20 step 0.01
  extraBleedMM: number // 0.0..5.0 step 0.1
  topMarginMM: number // step 1
  gapVMM: number // step 1
  gapHMM: number // step 1
  frontRotationOffset: RotationDeg
  backRotationOffset: RotationDeg
  mirrorCard: boolean
  showCutGuides: boolean
  levels: TonalLevels
  textSharpness: number // -100..100 (default 0)
  sheetZoom: number
}

export interface SavedCalibrationPreset {
  id: string
  name: string
  printerProfileId: string
  offsetXMM: number
  offsetYMM: number
  cardZoomScale: number
  extraBleedMM: number
  topMarginMM: number
  gapVMM: number
  gapHMM: number
  mirrorCard: boolean
  showCutGuides: boolean
  levels: TonalLevels
  textSharpness: number
}

export interface SheetQueueItem {
  id: string
  templateId: string
  templateName: string
  cardSize: DimensionsMM
  frontDataUrl: string
  backDataUrl: string
  rotF: RotationDeg
  rotB: RotationDeg
  photoZone?: {
    front?: RelativeBox
    back?: RelativeBox
  }
  createdAt: number
}

export interface PhotoPreset {
  id: string
  name: string
  widthMM: number
  heightMM: number
  copies: number
}

export interface StudioPersistedState {
  version: number
  theme?: ThemeMode
  userTemplates: CardTemplate[]
  favoriteIds: string[]
  customPrinterProfiles: PrinterProfile[]
  calibration: PrintCalibrationState
  calibrationPresets?: SavedCalibrationPreset[]
  lastTemplateId: string
  lastMode: StudioMode
}

export interface StudioBackupBundle {
  app: 'csc-pvc-print'
  schemaVersion: number
  exportedAt: string
  userTemplates: CardTemplate[]
  favoriteIds: string[]
  customPrinterProfiles: PrinterProfile[]
  calibration: PrintCalibrationState
  calibrationPresets?: SavedCalibrationPreset[]
}

export interface SystemPrinterInfo {
  name: string
  displayName: string
  description: string
  status: number
  isDefault: boolean
}

export interface PrintExecuteOptions {
  silent?: boolean
  deviceName?: string
  landscape?: boolean
}
