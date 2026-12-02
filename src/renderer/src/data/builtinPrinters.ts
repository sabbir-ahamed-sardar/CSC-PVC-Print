import type { PhotoPreset, PrinterProfile } from '@shared/types'

export const BUILTIN_PRINTER_PROFILES: PrinterProfile[] = [
  {
    id: 'pvc_a4',
    name: 'PVC A4 NTR SHEET',
    paperWidthMM: 210,
    paperHeightMM: 297,
    pageSizeCss: 'A4 portrait',
    cardWidthMM: 86,
    cardHeightMM: 54,
    itemsPerSheet: 10,
    sheetArrangement: 'separate_front_back_mirrored_cols',
    supportsExtraBleed: true,
    supportsCardGap: true,
    supportsTopMargin: false,
    defaultBleedMM: 1.5,
    defaultRotationFront: 0,
    defaultRotationBack: 0,
    driverRecommendations: {
      paperSize: 'A4',
      paperType: 'PHOTO PAPER',
      orientation: 'PORTRAIT',
      quality: 'HIGH',
      borderless: 'OFF'
    },
    slots: [
      { xMM: 9.5, yMM: 5.2 },
      { xMM: 114.4, yMM: 5.2 },
      { xMM: 9.5, yMM: 63.1 },
      { xMM: 114.4, yMM: 63.1 },
      { xMM: 9.5, yMM: 121.0 },
      { xMM: 114.4, yMM: 121.0 },
      { xMM: 9.5, yMM: 178.9 },
      { xMM: 114.4, yMM: 178.9 },
      { xMM: 9.5, yMM: 236.8 },
      { xMM: 114.4, yMM: 236.8 }
    ]
  },
  {
    id: 'pvc_4x6',
    name: 'PVC 4X6 NTR SHEET',
    paperWidthMM: 101.6,
    paperHeightMM: 152.4,
    pageSizeCss: '4in 6in portrait',
    cardWidthMM: 86,
    cardHeightMM: 54,
    itemsPerSheet: 2,
    sheetArrangement: 'separate_front_back',
    supportsExtraBleed: true,
    supportsCardGap: false,
    supportsTopMargin: false,
    defaultBleedMM: 1.5,
    defaultRotationFront: 0,
    defaultRotationBack: 0,
    driverRecommendations: {
      paperSize: '4X6',
      paperType: 'PHOTO PAPER',
      orientation: 'PORTRAIT',
      quality: 'HIGH',
      borderless: 'OFF'
    },
    slots: [
      { xMM: 7.8, yMM: 5.4 },
      { xMM: 7.8, yMM: 73.1 }
    ]
  },
  {
    id: 'normal_a4',
    name: 'NORMAL PAPER A4',
    paperWidthMM: 210,
    paperHeightMM: 297,
    pageSizeCss: 'A4 portrait',
    cardWidthMM: 86,
    cardHeightMM: 54,
    itemsPerSheet: 5,
    sheetArrangement: 'same_sheet_side_by_side',
    supportsExtraBleed: false,
    supportsCardGap: true,
    supportsTopMargin: true,
    defaultBleedMM: 0,
    defaultRotationFront: 0,
    defaultRotationBack: 0,
    driverRecommendations: {
      paperSize: 'A4',
      paperType: 'PLAIN / MATTE',
      orientation: 'PORTRAIT',
      quality: 'STANDARD / HIGH',
      borderless: 'OFF'
    },
    slots: [
      { xMM: 18.75, yMM: 10, backXMM: 105.25, backYMM: 10 },
      { xMM: 18.75, yMM: 65, backXMM: 105.25, backYMM: 65 },
      { xMM: 18.75, yMM: 120, backXMM: 105.25, backYMM: 120 },
      { xMM: 18.75, yMM: 175, backXMM: 105.25, backYMM: 175 },
      { xMM: 18.75, yMM: 230, backXMM: 105.25, backYMM: 230 }
    ]
  },
  {
    id: 'normal_4x6',
    name: 'NORMAL PAPER 4X6',
    paperWidthMM: 101.6,
    paperHeightMM: 152.4,
    pageSizeCss: '4in 6in portrait',
    cardWidthMM: 86,
    cardHeightMM: 54,
    itemsPerSheet: 1,
    sheetArrangement: 'same_sheet_stacked_back_180',
    supportsExtraBleed: false,
    supportsCardGap: true,
    supportsTopMargin: true,
    defaultBleedMM: 0,
    defaultRotationFront: 0,
    defaultRotationBack: 180,
    driverRecommendations: {
      paperSize: '4X6',
      paperType: 'PLAIN / PHOTO PAPER',
      orientation: 'PORTRAIT',
      quality: 'HIGH',
      borderless: 'OFF'
    },
    slots: [{ xMM: 7.8, yMM: 21.95, backXMM: 7.8, backYMM: 76.45 }]
  },
  {
    id: 'easy_card_canon',
    name: 'Easy Card (Canon)',
    paperWidthMM: 55,
    paperHeightMM: 91,
    pageSizeCss: '55mm 91mm portrait',
    cardWidthMM: 82,
    cardHeightMM: 51,
    itemsPerSheet: 1,
    sheetArrangement: 'separate_front_back',
    supportsExtraBleed: true,
    supportsCardGap: false,
    supportsTopMargin: false,
    defaultBleedMM: 0.5,
    defaultRotationFront: 90,
    defaultRotationBack: 270,
    driverRecommendations: {
      paperSize: 'CARD SIZE (55X91MM)',
      paperType: 'PHOTO PAPER',
      orientation: 'PORTRAIT',
      quality: 'HIGH',
      borderless: 'ON'
    },
    slots: [{ xMM: 1.8, yMM: 2.2, wrapperWidthMM: 51, wrapperHeightMM: 82 }]
  },
  {
    id: 'easy_card_epson',
    name: 'Easy Card (Epson)',
    paperWidthMM: 101.6,
    paperHeightMM: 152.4,
    pageSizeCss: '4in 6in portrait',
    cardWidthMM: 82,
    cardHeightMM: 51,
    itemsPerSheet: 1,
    sheetArrangement: 'separate_front_back',
    supportsExtraBleed: true,
    supportsCardGap: false,
    supportsTopMargin: false,
    defaultBleedMM: 0.5,
    defaultRotationFront: 90,
    defaultRotationBack: 270,
    driverRecommendations: {
      paperSize: '4X6 INCH',
      paperType: 'PHOTO PAPER',
      orientation: 'PORTRAIT',
      quality: 'HIGH',
      borderless: 'ON'
    },
    slots: [{ xMM: 23.6, yMM: 2.2, wrapperWidthMM: 54.4, wrapperHeightMM: 84 }]
  },
  {
    id: 'epson_l8050',
    name: 'EPSON L8050',
    paperWidthMM: 210,
    paperHeightMM: 297,
    pageSizeCss: 'A4 portrait',
    cardWidthMM: 85.8,
    cardHeightMM: 53.8,
    itemsPerSheet: 2,
    sheetArrangement: 'separate_front_back',
    supportsExtraBleed: false,
    supportsCardGap: false,
    supportsTopMargin: false,
    defaultBleedMM: 0,
    defaultRotationFront: 90,
    defaultRotationBack: 90,
    driverRecommendations: {
      paperSize: 'A4 (TRAY)',
      paperSource: 'DISC/ID CARD TRAY',
      paperType: 'PVC ID CARD (BORDERLESS)',
      orientation: 'PORTRAIT',
      quality: 'HIGH',
      borderless: 'ON'
    },
    slots: [
      { xMM: 10.5, yMM: 38.9 },
      { xMM: 85.3, yMM: 38.9 }
    ]
  },
  {
    id: 'epson_l805',
    name: 'EPSON L805',
    paperWidthMM: 210,
    paperHeightMM: 297,
    pageSizeCss: 'A4 portrait',
    cardWidthMM: 86,
    cardHeightMM: 54,
    itemsPerSheet: 2,
    sheetArrangement: 'separate_front_back',
    supportsExtraBleed: false,
    supportsCardGap: false,
    supportsTopMargin: false,
    defaultBleedMM: 0,
    defaultRotationFront: 0,
    defaultRotationBack: 0,
    driverRecommendations: {
      paperSize: 'A4',
      paperSource: 'CD/DVD',
      paperType: 'CD/DVD',
      orientation: 'PORTRAIT',
      quality: 'PHOTO',
      borderless: 'OFF'
    },
    slots: [
      { xMM: 31.3, yMM: 10.1 },
      { xMM: 31.3, yMM: 71.1 }
    ]
  },
  {
    id: 'card_printers',
    name: 'CARD PRINTERS',
    paperWidthMM: 86,
    paperHeightMM: 54,
    pageSizeCss: '86mm 54mm',
    cardWidthMM: 86,
    cardHeightMM: 54,
    itemsPerSheet: 1,
    sheetArrangement: 'separate_front_back',
    supportsExtraBleed: false,
    supportsCardGap: false,
    supportsTopMargin: false,
    defaultBleedMM: 0,
    defaultRotationFront: 0,
    defaultRotationBack: 0,
    driverRecommendations: {
      paperSize: 'CR80 / PVC CARD (86x54mm)',
      paperType: 'PVC CARD',
      orientation: 'PORTRAIT / LANDSCAPE',
      quality: 'HIGH',
      borderless: 'ON'
    },
    slots: [{ xMM: 0, yMM: 0 }]
  }
]

export const PHOTO_PRESETS: PhotoPreset[] = [
  { id: 'passport_35x45', name: 'Passport (35 × 45 mm)', widthMM: 35, heightMM: 45, copies: 8 },
  { id: 'passport_us_2x2', name: 'US / Visa (50.8 × 50.8 mm)', widthMM: 50.8, heightMM: 50.8, copies: 4 },
  { id: 'stamp_20x25', name: 'Stamp Size (20 × 25 mm)', widthMM: 20, heightMM: 25, copies: 16 },
  { id: 'card_86x54', name: 'ID Photo Card (86 × 54 mm)', widthMM: 86, heightMM: 54, copies: 2 },
  { id: 'photo_4x6', name: '4×6 Postcard (101.6 × 152.4 mm)', widthMM: 101.6, heightMM: 152.4, copies: 1 }
]
