import type {
  CardTemplate,
  PixelBox,
  RelativeBox,
  RotationDeg,
  TemplateCategory
} from '@shared/types'

interface BuiltinTemplateSeed {
  id: string
  name: string
  category: TemplateCategory
  refW: number
  refH: number
  cf: PixelBox
  cb: PixelBox
  relF: RelativeBox
  relB: RelativeBox
  rotF?: RotationDeg
  rotB?: RotationDeg
  stitchHint?: 'auto' | 'horizontal' | 'vertical'
}

function defineBuiltinTemplate(seed: BuiltinTemplateSeed): CardTemplate {
  return {
    id: seed.id,
    name: seed.name,
    category: seed.category,
    isOfficial: true,
    source: 'local-builtin',
    card: { w: 86, h: 54 },
    paper: { w: 101.6, h: 152.4 },
    referenceWidth: seed.refW,
    referenceHeight: seed.refH,
    cropFront: seed.cf,
    cropBack: seed.cb,
    relCropFront: seed.relF,
    relCropBack: seed.relB,
    cropFrontRotation: seed.rotF ?? 0,
    cropBackRotation: seed.rotB ?? 0,
    stitchHint: seed.stitchHint ?? 'auto',
    layout: {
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
      printSettings: {
        contentScale: 1,
        bleedMM: 0,
        showGuides: false
      }
    },
    photoZone: seed.id.startsWith('aadhaar_')
      ? { rel: { rx: 0.055, ry: 0.24, rw: 0.245, rh: 0.5 } }
      : null
  }
}

const SEEDS: BuiltinTemplateSeed[] = [
  {
    "id": "abha_card",
    "name": "ABHA CARD",
    "category": "health",
    "refW": 3720,
    "refH": 4608,
    "cf": {
      "x": 103,
      "y": 98,
      "w": 3523,
      "h": 2133
    },
    "cb": {
      "x": 100,
      "y": 2372,
      "w": 3528,
      "h": 2137
    },
    "relF": {
      "rx": 0.027688,
      "ry": 0.021267,
      "rw": 0.947043,
      "rh": 0.462891
    },
    "relB": {
      "rx": 0.026882,
      "ry": 0.514757,
      "rw": 0.948387,
      "rh": 0.463759
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1786254674401",
    "name": "AGRI CARD ( ASSAM )",
    "category": "labour_agri",
    "refW": 2480,
    "refH": 3508,
    "cf": {
      "x": 334,
      "y": 351,
      "w": 862,
      "h": 532
    },
    "cb": {
      "x": 1240,
      "y": 348,
      "w": 853,
      "h": 532
    },
    "relF": {
      "rx": 0.134677,
      "ry": 0.100057,
      "rw": 0.347581,
      "rh": 0.151653
    },
    "relB": {
      "rx": 0.5,
      "ry": 0.099202,
      "rw": 0.343952,
      "rh": 0.151653
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1782968281395",
    "name": "AGRI CARD (UP)",
    "category": "labour_agri",
    "refW": 4763,
    "refH": 6736,
    "cf": {
      "x": 337,
      "y": 75,
      "w": 2027,
      "h": 1297
    },
    "cb": {
      "x": 2441,
      "y": 54,
      "w": 2045,
      "h": 1305
    },
    "relF": {
      "rx": 0.070754,
      "ry": 0.011134,
      "rw": 0.425572,
      "rh": 0.192548
    },
    "relB": {
      "rx": 0.512492,
      "ry": 0.008017,
      "rw": 0.429351,
      "rh": 0.193735
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1793022152724",
    "name": "AGRI CARD (WB)",
    "category": "labour_agri",
    "refW": 4763,
    "refH": 6736,
    "cf": {
      "x": 422,
      "y": 217,
      "w": 1904,
      "h": 1239
    },
    "cb": {
      "x": 2418,
      "y": 214,
      "w": 1909,
      "h": 1229
    },
    "relF": {
      "rx": 0.0886,
      "ry": 0.032215,
      "rw": 0.399748,
      "rh": 0.183937
    },
    "relB": {
      "rx": 0.507663,
      "ry": 0.03177,
      "rw": 0.400798,
      "rh": 0.182452
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "apaar_card",
    "name": "APAAR CARD",
    "category": "identity",
    "refW": 2479,
    "refH": 3508,
    "cf": {
      "x": 601,
      "y": 34,
      "w": 1262,
      "h": 765
    },
    "cb": {
      "x": 1984,
      "y": 567,
      "w": 81,
      "h": 38
    },
    "relF": {
      "rx": 0.242436,
      "ry": 0.009692,
      "rw": 0.509076,
      "rh": 0.218073
    },
    "relB": {
      "rx": 0.800323,
      "ry": 0.161631,
      "rw": 0.032674,
      "rh": 0.010832
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "ayushman_capf",
    "name": "AYUSHMAN CAPF",
    "category": "health",
    "refW": 2479,
    "refH": 3508,
    "cf": {
      "x": 141,
      "y": 275,
      "w": 991,
      "h": 644
    },
    "cb": {
      "x": 1375,
      "y": 279,
      "w": 983,
      "h": 642
    },
    "relF": {
      "rx": 0.056878,
      "ry": 0.078392,
      "rw": 0.399758,
      "rh": 0.18358
    },
    "relB": {
      "rx": 0.554659,
      "ry": 0.079532,
      "rw": 0.396531,
      "rh": 0.18301
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "ayushman_1p",
    "name": "AYUSHMAN CARD 1 PAGE",
    "category": "health",
    "refW": 6800,
    "refH": 2400,
    "cf": {
      "x": 851,
      "y": 772,
      "w": 2429,
      "h": 1213
    },
    "cb": {
      "x": 3574,
      "y": 773,
      "w": 2429,
      "h": 1208
    },
    "relF": {
      "rx": 0.125147,
      "ry": 0.321667,
      "rw": 0.357206,
      "rh": 0.505417
    },
    "relB": {
      "rx": 0.525588,
      "ry": 0.322083,
      "rw": 0.357206,
      "rh": 0.503333
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "ayushman_2p",
    "name": "AYUSHMAN CARD 2 PAGES",
    "category": "health",
    "refW": 2550,
    "refH": 642,
    "cf": {
      "x": 8,
      "y": 9,
      "w": 1261,
      "h": 623
    },
    "cb": {
      "x": 1291,
      "y": 14,
      "w": 1250,
      "h": 620
    },
    "relF": {
      "rx": 0.003137,
      "ry": 0.014019,
      "rw": 0.49451,
      "rh": 0.970405
    },
    "relB": {
      "rx": 0.506275,
      "ry": 0.021807,
      "rw": 0.490196,
      "rh": 0.965732
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1773467016064",
    "name": "BANDHKAM KAMGAR CARD (MAHARASHTRA)",
    "category": "labour_agri",
    "refW": 4759,
    "refH": 6735,
    "cf": {
      "x": 209,
      "y": 287,
      "w": 1986,
      "h": 1194
    },
    "cb": {
      "x": 2219,
      "y": 275,
      "w": 1711,
      "h": 1204
    },
    "relF": {
      "rx": 0.043917,
      "ry": 0.042613,
      "rw": 0.417315,
      "rh": 0.177283
    },
    "relB": {
      "rx": 0.466274,
      "ry": 0.040831,
      "rw": 0.359529,
      "rh": 0.178768
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784029442175",
    "name": "BIHAR DRIVER MAHASANGH",
    "category": "labour_agri",
    "refW": 2500,
    "refH": 1768,
    "cf": {
      "x": 759,
      "y": 535,
      "w": 440,
      "h": 697
    },
    "cb": {
      "x": 1299,
      "y": 535,
      "w": 438,
      "h": 695
    },
    "relF": {
      "rx": 0.3036,
      "ry": 0.302602,
      "rw": 0.176,
      "rh": 0.394231
    },
    "relB": {
      "rx": 0.5196,
      "ry": 0.302602,
      "rw": 0.1752,
      "rh": 0.3931
    },
    "rotF": 270,
    "rotB": 90,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1789817590613",
    "name": "C KYC REGISTRY ( WB )",
    "category": "identity",
    "refW": 3500,
    "refH": 4725,
    "cf": {
      "x": 180,
      "y": 245,
      "w": 1457,
      "h": 917
    },
    "cb": {
      "x": 1847,
      "y": 248,
      "w": 1452,
      "h": 912
    },
    "relF": {
      "rx": 0.051429,
      "ry": 0.051852,
      "rw": 0.416286,
      "rh": 0.194074
    },
    "relB": {
      "rx": 0.527714,
      "ry": 0.052487,
      "rw": 0.414857,
      "rh": 0.193016
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784351662817",
    "name": "CASHLESS CHIKITSA CARD (UP)",
    "category": "health",
    "refW": 2550,
    "refH": 642,
    "cf": {
      "x": 7,
      "y": 7,
      "w": 1263,
      "h": 629
    },
    "cb": {
      "x": 1292,
      "y": 8,
      "w": 1251,
      "h": 628
    },
    "relF": {
      "rx": 0.002745,
      "ry": 0.010903,
      "rw": 0.495294,
      "rh": 0.979751
    },
    "relB": {
      "rx": 0.506667,
      "ry": 0.012461,
      "rw": 0.490588,
      "rh": 0.978193
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1785413631621",
    "name": "CGHS CARD",
    "category": "health",
    "refW": 2550,
    "refH": 3300,
    "cf": {
      "x": 441,
      "y": 169,
      "w": 1618,
      "h": 986
    },
    "cb": {
      "x": 439,
      "y": 1129,
      "w": 1623,
      "h": 1008
    },
    "relF": {
      "rx": 0.172941,
      "ry": 0.051212,
      "rw": 0.63451,
      "rh": 0.298788
    },
    "relB": {
      "rx": 0.172157,
      "ry": 0.342121,
      "rw": 0.636471,
      "rh": 0.305455
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "aadhaar_child_color",
    "name": "CHILD COLOR AADHAAR CARD",
    "category": "aadhaar",
    "refW": 4896,
    "refH": 6336,
    "cf": {
      "x": 439,
      "y": 4547,
      "w": 2001,
      "h": 1349
    },
    "cb": {
      "x": 2410,
      "y": 4543,
      "w": 2114,
      "h": 1349
    },
    "relF": {
      "rx": 0.089665,
      "ry": 0.717645,
      "rw": 0.408701,
      "rh": 0.21291
    },
    "relB": {
      "rx": 0.492239,
      "ry": 0.717014,
      "rw": 0.431781,
      "rh": 0.21291
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "aadhaar_child_white",
    "name": "CHILD WHITE AADHAAR CARD",
    "category": "aadhaar",
    "refW": 4896,
    "refH": 6336,
    "cf": {
      "x": 439,
      "y": 4547,
      "w": 2001,
      "h": 1349
    },
    "cb": {
      "x": 2410,
      "y": 4543,
      "w": 2114,
      "h": 1349
    },
    "relF": {
      "rx": 0.089665,
      "ry": 0.717645,
      "rw": 0.408701,
      "rh": 0.21291
    },
    "relB": {
      "rx": 0.492239,
      "ry": 0.717014,
      "rw": 0.431781,
      "rh": 0.21291
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "aadhaar_color",
    "name": "COLOR AADHAAR CARD",
    "category": "aadhaar",
    "refW": 4896,
    "refH": 6336,
    "cf": {
      "x": 400,
      "y": 4552,
      "w": 2057,
      "h": 1413
    },
    "cb": {
      "x": 2446,
      "y": 4571,
      "w": 2062,
      "h": 1301
    },
    "relF": {
      "rx": 0.081699,
      "ry": 0.718434,
      "rw": 0.420139,
      "rh": 0.223011
    },
    "relB": {
      "rx": 0.499592,
      "ry": 0.721433,
      "rw": 0.42116,
      "rh": 0.205335
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784294758567",
    "name": "DL ( MP)",
    "category": "driving_license",
    "refW": 1446,
    "refH": 453,
    "cf": {
      "x": 5,
      "y": 2,
      "w": 709,
      "h": 445
    },
    "cb": {
      "x": 723,
      "y": 10,
      "w": 722,
      "h": 437
    },
    "relF": {
      "rx": 0.003458,
      "ry": 0.004415,
      "rw": 0.490318,
      "rh": 0.98234
    },
    "relB": {
      "rx": 0.5,
      "ry": 0.022075,
      "rw": 0.499308,
      "rh": 0.96468
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1777026171051",
    "name": "DL ( ODISHA )",
    "category": "driving_license",
    "refW": 4760,
    "refH": 6736,
    "cf": {
      "x": 192,
      "y": 144,
      "w": 2017,
      "h": 1238
    },
    "cb": {
      "x": 2201,
      "y": 144,
      "w": 2064,
      "h": 1257
    },
    "relF": {
      "rx": 0.040336,
      "ry": 0.021378,
      "rw": 0.423739,
      "rh": 0.183789
    },
    "relB": {
      "rx": 0.462395,
      "ry": 0.021378,
      "rw": 0.433613,
      "rh": 0.186609
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1785311727126",
    "name": "DL (ASSAM)",
    "category": "driving_license",
    "refW": 2017,
    "refH": 638,
    "cf": {
      "x": 6,
      "y": 7,
      "w": 1006,
      "h": 617
    },
    "cb": {
      "x": 994,
      "y": 5,
      "w": 1019,
      "h": 626
    },
    "relF": {
      "rx": 0.002975,
      "ry": 0.010972,
      "rw": 0.498761,
      "rh": 0.967085
    },
    "relB": {
      "rx": 0.492811,
      "ry": 0.007837,
      "rw": 0.505206,
      "rh": 0.981191
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1770813001185",
    "name": "DL (RAJASTHAN)",
    "category": "driving_license",
    "refW": 1928,
    "refH": 604,
    "cf": {
      "x": 2,
      "y": 2,
      "w": 964,
      "h": 593
    },
    "cb": {
      "x": 966,
      "y": 1,
      "w": 962,
      "h": 603
    },
    "relF": {
      "rx": 0.001037,
      "ry": 0.003311,
      "rw": 0.5,
      "rh": 0.981788
    },
    "relB": {
      "rx": 0.501037,
      "ry": 0.001656,
      "rw": 0.498963,
      "rh": 0.998344
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1784984749829",
    "name": "DL COLOR ( J&K )",
    "category": "driving_license",
    "refW": 2550,
    "refH": 3300,
    "cf": {
      "x": 179,
      "y": 149,
      "w": 1054,
      "h": 616
    },
    "cb": {
      "x": 1318,
      "y": 145,
      "w": 1068,
      "h": 623
    },
    "relF": {
      "rx": 0.070196,
      "ry": 0.045152,
      "rw": 0.413333,
      "rh": 0.186667
    },
    "relB": {
      "rx": 0.516863,
      "ry": 0.043939,
      "rw": 0.418824,
      "rh": 0.188788
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784984624628",
    "name": "DL LMV (J&K)",
    "category": "driving_license",
    "refW": 2480,
    "refH": 3508,
    "cf": {
      "x": 158,
      "y": 132,
      "w": 1085,
      "h": 715
    },
    "cb": {
      "x": 1270,
      "y": 130,
      "w": 1072,
      "h": 720
    },
    "relF": {
      "rx": 0.06371,
      "ry": 0.037628,
      "rw": 0.4375,
      "rh": 0.20382
    },
    "relB": {
      "rx": 0.512097,
      "ry": 0.037058,
      "rw": 0.432258,
      "rh": 0.205245
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "eshram_std",
    "name": "E SHRAM CARD",
    "category": "labour_agri",
    "refW": 2500,
    "refH": 3333,
    "cf": {
      "x": 633,
      "y": 254,
      "w": 1170,
      "h": 739
    },
    "cb": {
      "x": 634,
      "y": 1056,
      "w": 1169,
      "h": 742
    },
    "relF": {
      "rx": 0.2532,
      "ry": 0.076208,
      "rw": 0.468,
      "rh": 0.221722
    },
    "relB": {
      "rx": 0.2536,
      "ry": 0.316832,
      "rw": 0.4676,
      "rh": 0.222622
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1785301930907",
    "name": "E SHRAM CARD ( WB )",
    "category": "labour_agri",
    "refW": 2500,
    "refH": 3333,
    "cf": {
      "x": 602,
      "y": 246,
      "w": 932,
      "h": 587
    },
    "cb": {
      "x": 602,
      "y": 864,
      "w": 941,
      "h": 597
    },
    "relF": {
      "rx": 0.2408,
      "ry": 0.073807,
      "rw": 0.3728,
      "rh": 0.176118
    },
    "relB": {
      "rx": 0.2408,
      "ry": 0.259226,
      "rw": 0.3764,
      "rh": 0.179118
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1790063792641",
    "name": "FARMER CARD ( RAJASTHAN)",
    "category": "labour_agri",
    "refW": 5359,
    "refH": 7572,
    "cf": {
      "x": 404,
      "y": 291,
      "w": 2134,
      "h": 1320
    },
    "cb": {
      "x": 2677,
      "y": 275,
      "w": 2126,
      "h": 1334
    },
    "relF": {
      "rx": 0.075387,
      "ry": 0.038431,
      "rw": 0.398209,
      "rh": 0.174326
    },
    "relB": {
      "rx": 0.499533,
      "ry": 0.036318,
      "rw": 0.396716,
      "rh": 0.176175
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784014648756",
    "name": "HEALTH CARD (PUNJAB)",
    "category": "health",
    "refW": 1836,
    "refH": 462,
    "cf": {
      "x": 5,
      "y": 5,
      "w": 903,
      "h": 455
    },
    "cb": {
      "x": 928,
      "y": 6,
      "w": 905,
      "h": 454
    },
    "relF": {
      "rx": 0.002723,
      "ry": 0.010823,
      "rw": 0.49183,
      "rh": 0.984848
    },
    "relB": {
      "rx": 0.505447,
      "ry": 0.012987,
      "rw": 0.492919,
      "rh": 0.982684
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1770815569565",
    "name": "JAN ADHAR (RAJASTHAN)",
    "category": "aadhaar",
    "refW": 2380,
    "refH": 3368,
    "cf": {
      "x": 128,
      "y": 1826,
      "w": 1038,
      "h": 636
    },
    "cb": {
      "x": 1188,
      "y": 1833,
      "w": 1100,
      "h": 620
    },
    "relF": {
      "rx": 0.053782,
      "ry": 0.542162,
      "rw": 0.436134,
      "rh": 0.188836
    },
    "relB": {
      "rx": 0.49916,
      "ry": 0.54424,
      "rw": 0.462185,
      "rh": 0.184086
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1785413091818",
    "name": "KPKB CARD (HR)",
    "category": "identity",
    "refW": 2022,
    "refH": 638,
    "cf": {
      "x": 10,
      "y": 10,
      "w": 1008,
      "h": 621
    },
    "cb": {
      "x": 1003,
      "y": 8,
      "w": 1006,
      "h": 622
    },
    "relF": {
      "rx": 0.004946,
      "ry": 0.015674,
      "rw": 0.498516,
      "rh": 0.973354
    },
    "relB": {
      "rx": 0.496044,
      "ry": 0.012539,
      "rw": 0.497527,
      "rh": 0.974922
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1785564164275",
    "name": "LEARNER'S DL ( GJ )",
    "category": "driving_license",
    "refW": 2479,
    "refH": 3508,
    "cf": {
      "x": 78,
      "y": 68,
      "w": 2398,
      "h": 1828
    },
    "cb": {
      "x": 70,
      "y": 1939,
      "w": 2372,
      "h": 1465
    },
    "relF": {
      "rx": 0.031464,
      "ry": 0.019384,
      "rw": 0.967326,
      "rh": 0.521095
    },
    "relB": {
      "rx": 0.028237,
      "ry": 0.552737,
      "rw": 0.956837,
      "rh": 0.417617
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784899295874",
    "name": "MAHASARTHI CARD ( MH )",
    "category": "labour_agri",
    "refW": 2479,
    "refH": 3508,
    "cf": {
      "x": 136,
      "y": 89,
      "w": 1336,
      "h": 838
    },
    "cb": {
      "x": 148,
      "y": 1081,
      "w": 1315,
      "h": 876
    },
    "relF": {
      "rx": 0.054861,
      "ry": 0.025371,
      "rw": 0.538927,
      "rh": 0.238883
    },
    "relB": {
      "rx": 0.059701,
      "ry": 0.308153,
      "rw": 0.530456,
      "rh": 0.249715
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1786972188945",
    "name": "MAHASARTHI CARD 2 ( MH )",
    "category": "labour_agri",
    "refW": 2480,
    "refH": 3508,
    "cf": {
      "x": 576,
      "y": 131,
      "w": 1323,
      "h": 921
    },
    "cb": {
      "x": 574,
      "y": 1137,
      "w": 1331,
      "h": 953
    },
    "relF": {
      "rx": 0.232258,
      "ry": 0.037343,
      "rw": 0.533468,
      "rh": 0.262543
    },
    "relB": {
      "rx": 0.231452,
      "ry": 0.324116,
      "rw": 0.536694,
      "rh": 0.271665
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1792050000574",
    "name": "MMSBY WB",
    "category": "health",
    "refW": 2550,
    "refH": 642,
    "cf": {
      "x": 9,
      "y": 3,
      "w": 1264,
      "h": 635
    },
    "cb": {
      "x": 1294,
      "y": 13,
      "w": 1242,
      "h": 612
    },
    "relF": {
      "rx": 0.003529,
      "ry": 0.004673,
      "rw": 0.495686,
      "rh": 0.989097
    },
    "relB": {
      "rx": 0.507451,
      "ry": 0.020249,
      "rw": 0.487059,
      "rh": 0.953271
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1785565299378",
    "name": "MMSY CARD ( PUNJAB )",
    "category": "health",
    "refW": 3162,
    "refH": 4062,
    "cf": {
      "x": 17,
      "y": 19,
      "w": 3121,
      "h": 1965
    },
    "cb": {
      "x": 26,
      "y": 2051,
      "w": 3117,
      "h": 1969
    },
    "relF": {
      "rx": 0.005376,
      "ry": 0.004677,
      "rw": 0.987034,
      "rh": 0.483752
    },
    "relB": {
      "rx": 0.008223,
      "ry": 0.504924,
      "rw": 0.985769,
      "rh": 0.484737
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "pan_instant",
    "name": "PAN CARD (INSTANT)",
    "category": "pan",
    "refW": 4760,
    "refH": 6736,
    "cf": {
      "x": 325,
      "y": 5045,
      "w": 1950,
      "h": 1231
    },
    "cb": {
      "x": 2458,
      "y": 5042,
      "w": 1938,
      "h": 1234
    },
    "relF": {
      "rx": 0.068277,
      "ry": 0.748961,
      "rw": 0.409664,
      "rh": 0.182749
    },
    "relB": {
      "rx": 0.516387,
      "ry": 0.748515,
      "rw": 0.407143,
      "rh": 0.183195
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "pan_nsdl",
    "name": "PAN CARD (NSDL)",
    "category": "pan",
    "refW": 4760,
    "refH": 6736,
    "cf": {
      "x": 572,
      "y": 5246,
      "w": 1812,
      "h": 1115
    },
    "cb": {
      "x": 2506,
      "y": 5241,
      "w": 1800,
      "h": 1115
    },
    "relF": {
      "rx": 0.120168,
      "ry": 0.7788,
      "rw": 0.380672,
      "rh": 0.165529
    },
    "relB": {
      "rx": 0.526471,
      "ry": 0.778058,
      "rw": 0.378151,
      "rh": 0.165529
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "pan_uti",
    "name": "PAN CARD (UTI)",
    "category": "pan",
    "refW": 4760,
    "refH": 6736,
    "cf": {
      "x": 304,
      "y": 5283,
      "w": 1924,
      "h": 1202
    },
    "cb": {
      "x": 2530,
      "y": 5284,
      "w": 1932,
      "h": 1200
    },
    "relF": {
      "rx": 0.063866,
      "ry": 0.784293,
      "rw": 0.404202,
      "rh": 0.178444
    },
    "relB": {
      "rx": 0.531513,
      "ry": 0.784442,
      "rw": 0.405882,
      "rh": 0.178147
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1785560506244",
    "name": "RATION CARD ( UK )",
    "category": "ration",
    "refW": 2022,
    "refH": 638,
    "cf": {
      "x": 5,
      "y": 6,
      "w": 1016,
      "h": 622
    },
    "cb": {
      "x": 1009,
      "y": 5,
      "w": 1011,
      "h": 627
    },
    "relF": {
      "rx": 0.002473,
      "ry": 0.009404,
      "rw": 0.502473,
      "rh": 0.974922
    },
    "relB": {
      "rx": 0.499011,
      "ry": 0.007837,
      "rw": 0.5,
      "rh": 0.982759
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1776433331988",
    "name": "RATION CARD (UP)",
    "category": "ration",
    "refW": 9792,
    "refH": 6336,
    "cf": {
      "x": 399,
      "y": 1828,
      "w": 4074,
      "h": 2912
    },
    "cb": {
      "x": 5297,
      "y": 555,
      "w": 4093,
      "h": 2542
    },
    "relF": {
      "rx": 0.040748,
      "ry": 0.28851,
      "rw": 0.416054,
      "rh": 0.459596
    },
    "relB": {
      "rx": 0.540952,
      "ry": 0.087595,
      "rw": 0.417994,
      "rh": 0.401199
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1784462922070",
    "name": "RATION CARD (WB) AAY",
    "category": "ration",
    "refW": 1785,
    "refH": 2526,
    "cf": {
      "x": 150,
      "y": 1996,
      "w": 715,
      "h": 446
    },
    "cb": {
      "x": 923,
      "y": 2000,
      "w": 706,
      "h": 442
    },
    "relF": {
      "rx": 0.084034,
      "ry": 0.790182,
      "rw": 0.40056,
      "rh": 0.176564
    },
    "relB": {
      "rx": 0.517087,
      "ry": 0.791766,
      "rw": 0.395518,
      "rh": 0.17498
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784526057584",
    "name": "RATION CARD (WB) PHH",
    "category": "ration",
    "refW": 1785,
    "refH": 2526,
    "cf": {
      "x": 141,
      "y": 1986,
      "w": 746,
      "h": 451
    },
    "cb": {
      "x": 908,
      "y": 1987,
      "w": 747,
      "h": 449
    },
    "relF": {
      "rx": 0.078992,
      "ry": 0.786223,
      "rw": 0.417927,
      "rh": 0.178543
    },
    "relB": {
      "rx": 0.508683,
      "ry": 0.786619,
      "rw": 0.418487,
      "rh": 0.177751
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784793653554",
    "name": "RATION CARD (WB) RKSY I",
    "category": "ration",
    "refW": 2479,
    "refH": 3508,
    "cf": {
      "x": 197,
      "y": 2750,
      "w": 1030,
      "h": 634
    },
    "cb": {
      "x": 1252,
      "y": 2754,
      "w": 1004,
      "h": 647
    },
    "relF": {
      "rx": 0.079468,
      "ry": 0.783922,
      "rw": 0.41549,
      "rh": 0.18073
    },
    "relB": {
      "rx": 0.505042,
      "ry": 0.785063,
      "rw": 0.405002,
      "rh": 0.184436
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1785566438378",
    "name": "RATION CARD (WB) RKSY II",
    "category": "ration",
    "refW": 2479,
    "refH": 3508,
    "cf": {
      "x": 210,
      "y": 2760,
      "w": 995,
      "h": 618
    },
    "cb": {
      "x": 1280,
      "y": 2759,
      "w": 955,
      "h": 624
    },
    "relF": {
      "rx": 0.084712,
      "ry": 0.786773,
      "rw": 0.401372,
      "rh": 0.176169
    },
    "relB": {
      "rx": 0.516337,
      "ry": 0.786488,
      "rw": 0.385236,
      "rh": 0.177879
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784462841284",
    "name": "RATION CARD (WB) SPHH",
    "category": "ration",
    "refW": 1785,
    "refH": 2526,
    "cf": {
      "x": 164,
      "y": 2002,
      "w": 702,
      "h": 422
    },
    "cb": {
      "x": 930,
      "y": 2006,
      "w": 698,
      "h": 415
    },
    "relF": {
      "rx": 0.091877,
      "ry": 0.792557,
      "rw": 0.393277,
      "rh": 0.167063
    },
    "relB": {
      "rx": 0.521008,
      "ry": 0.794141,
      "rw": 0.391036,
      "rh": 0.164291
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1785654018755",
    "name": "RC -2WN (RAJASTHAN)",
    "category": "vehicle_rc",
    "refW": 2480,
    "refH": 3508,
    "cf": {
      "x": 191,
      "y": 115,
      "w": 1074,
      "h": 673
    },
    "cb": {
      "x": 1314,
      "y": 117,
      "w": 1070,
      "h": 658
    },
    "relF": {
      "rx": 0.077016,
      "ry": 0.032782,
      "rw": 0.433065,
      "rh": 0.191847
    },
    "relB": {
      "rx": 0.529839,
      "ry": 0.033352,
      "rw": 0.431452,
      "rh": 0.187571
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1785311475072",
    "name": "RC ( ASSAM)",
    "category": "vehicle_rc",
    "refW": 7000,
    "refH": 2474,
    "cf": {
      "x": 11,
      "y": 8,
      "w": 1298,
      "h": 809
    },
    "cb": {
      "x": 3509,
      "y": 10,
      "w": 1320,
      "h": 797
    },
    "relF": {
      "rx": 0.001571,
      "ry": 0.003234,
      "rw": 0.185429,
      "rh": 0.327001
    },
    "relB": {
      "rx": 0.501286,
      "ry": 0.004042,
      "rw": 0.188571,
      "rh": 0.32215
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1770812754968",
    "name": "RC ( RAJASTHAN)",
    "category": "vehicle_rc",
    "refW": 9520,
    "refH": 6736,
    "cf": {
      "x": 13,
      "y": 13,
      "w": 2000,
      "h": 1248
    },
    "cb": {
      "x": 4769,
      "y": 21,
      "w": 2007,
      "h": 1233
    },
    "relF": {
      "rx": 0.001366,
      "ry": 0.00193,
      "rw": 0.210084,
      "rh": 0.185273
    },
    "relB": {
      "rx": 0.500945,
      "ry": 0.003118,
      "rw": 0.210819,
      "rh": 0.183046
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "horizontal"
  },
  {
    "id": "tpl_1792479908255",
    "name": "RC (2WN RC) -GUJRAT",
    "category": "vehicle_rc",
    "refW": 2480,
    "refH": 3508,
    "cf": {
      "x": 184,
      "y": 228,
      "w": 1000,
      "h": 650
    },
    "cb": {
      "x": 1305,
      "y": 245,
      "w": 997,
      "h": 621
    },
    "relF": {
      "rx": 0.074194,
      "ry": 0.064994,
      "rw": 0.403226,
      "rh": 0.185291
    },
    "relB": {
      "rx": 0.52621,
      "ry": 0.06984,
      "rw": 0.402016,
      "rh": 0.177024
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1788263254068",
    "name": "RC (2WN) -PUNJAB",
    "category": "vehicle_rc",
    "refW": 2480,
    "refH": 3508,
    "cf": {
      "x": 107,
      "y": 150,
      "w": 1124,
      "h": 772
    },
    "cb": {
      "x": 1248,
      "y": 156,
      "w": 1146,
      "h": 776
    },
    "relF": {
      "rx": 0.043145,
      "ry": 0.042759,
      "rw": 0.453226,
      "rh": 0.220068
    },
    "relB": {
      "rx": 0.503226,
      "ry": 0.04447,
      "rw": 0.462097,
      "rh": 0.221209
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1775195166509",
    "name": "RC (2WN) ODISHA",
    "category": "vehicle_rc",
    "refW": 4759,
    "refH": 6735,
    "cf": {
      "x": 61,
      "y": 90,
      "w": 2216,
      "h": 1384
    },
    "cb": {
      "x": 2397,
      "y": 95,
      "w": 2227,
      "h": 1379
    },
    "relF": {
      "rx": 0.012818,
      "ry": 0.013363,
      "rw": 0.465644,
      "rh": 0.205494
    },
    "relB": {
      "rx": 0.503677,
      "ry": 0.014105,
      "rw": 0.467955,
      "rh": 0.204751
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1775195447549",
    "name": "RC (LMV) ODISHA",
    "category": "vehicle_rc",
    "refW": 4759,
    "refH": 6735,
    "cf": {
      "x": 50,
      "y": 74,
      "w": 1779,
      "h": 1102
    },
    "cb": {
      "x": 1925,
      "y": 75,
      "w": 1773,
      "h": 1102
    },
    "relF": {
      "rx": 0.010506,
      "ry": 0.010987,
      "rw": 0.373818,
      "rh": 0.163623
    },
    "relB": {
      "rx": 0.404497,
      "ry": 0.011136,
      "rw": 0.372557,
      "rh": 0.163623
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784294084767",
    "name": "RC-LMV ( MP)",
    "category": "vehicle_rc",
    "refW": 1785,
    "refH": 2526,
    "cf": {
      "x": 31,
      "y": 23,
      "w": 643,
      "h": 432
    },
    "cb": {
      "x": 731,
      "y": 32,
      "w": 647,
      "h": 408
    },
    "relF": {
      "rx": 0.017367,
      "ry": 0.009105,
      "rw": 0.360224,
      "rh": 0.171021
    },
    "relB": {
      "rx": 0.409524,
      "ry": 0.012668,
      "rw": 0.362465,
      "rh": 0.16152
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1784881056799",
    "name": "RICE CARD (AP)",
    "category": "ration",
    "refW": 2480,
    "refH": 3508,
    "cf": {
      "x": 134,
      "y": 571,
      "w": 1097,
      "h": 687
    },
    "cb": {
      "x": 1301,
      "y": 586,
      "w": 1022,
      "h": 669
    },
    "relF": {
      "rx": 0.054032,
      "ry": 0.162771,
      "rw": 0.442339,
      "rh": 0.195838
    },
    "relB": {
      "rx": 0.524597,
      "ry": 0.167047,
      "rw": 0.412097,
      "rh": 0.190707
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "voter_epic",
    "name": "VOTER CARD",
    "category": "voter",
    "refW": 3500,
    "refH": 4955,
    "cf": {
      "x": 208,
      "y": 576,
      "w": 1409,
      "h": 901
    },
    "cb": {
      "x": 1915,
      "y": 569,
      "w": 1435,
      "h": 919
    },
    "relF": {
      "rx": 0.059429,
      "ry": 0.116246,
      "rw": 0.402571,
      "rh": 0.181837
    },
    "relB": {
      "rx": 0.547143,
      "ry": 0.114834,
      "rw": 0.41,
      "rh": 0.185469
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "aadhaar_white",
    "name": "WHITE AADHAAR CARD",
    "category": "aadhaar",
    "refW": 4896,
    "refH": 6336,
    "cf": {
      "x": 400,
      "y": 4552,
      "w": 2057,
      "h": 1413
    },
    "cb": {
      "x": 2446,
      "y": 4571,
      "w": 2062,
      "h": 1301
    },
    "relF": {
      "rx": 0.081699,
      "ry": 0.718434,
      "rw": 0.420139,
      "rh": 0.223011
    },
    "relB": {
      "rx": 0.499592,
      "ry": 0.721433,
      "rw": 0.42116,
      "rh": 0.205335
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  },
  {
    "id": "tpl_1777292486847",
    "name": "YESHASVINI (KARNATAKA)",
    "category": "health",
    "refW": 2032,
    "refH": 2698,
    "cf": {
      "x": 19,
      "y": 16,
      "w": 1988,
      "h": 1271
    },
    "cb": {
      "x": 21,
      "y": 1406,
      "w": 1992,
      "h": 1269
    },
    "relF": {
      "rx": 0.00935,
      "ry": 0.00593,
      "rw": 0.978346,
      "rh": 0.47109
    },
    "relB": {
      "rx": 0.010335,
      "ry": 0.521127,
      "rw": 0.980315,
      "rh": 0.470348
    },
    "rotF": 0,
    "rotB": 0,
    "stitchHint": "auto"
  }
]

export const BUILTIN_TEMPLATES: CardTemplate[] = SEEDS.map(defineBuiltinTemplate)
