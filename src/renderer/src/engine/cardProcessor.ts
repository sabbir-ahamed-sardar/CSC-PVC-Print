import type {
  CardTemplate,
  DimensionsMM,
  ImageAdjustments,
  PixelBox,
  RelativeBox,
  RotationDeg,
  TextBoldLevel,
  TonalLevels
} from '@shared/types'

export const DEFAULT_IMAGE_ADJUSTMENTS: ImageAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  temperature: 0,
  sharpness: 0,
  textBoldLevel: 'none'
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

/**
 * Computes pixel crop coordinates on an arbitrary resolution source canvas,
 * prioritizing resolution-independent relative boxes (`relCrop`) when valid.
 */
export function resolveCropRect(
  sourceW: number,
  sourceH: number,
  pixelBox: PixelBox,
  relBox: RelativeBox | undefined,
  refW: number,
  refH: number
): PixelBox {
  if (relBox && relBox.rw > 0 && relBox.rh > 0) {
    return {
      x: Math.round(relBox.rx * sourceW),
      y: Math.round(relBox.ry * sourceH),
      w: Math.max(1, Math.round(relBox.rw * sourceW)),
      h: Math.max(1, Math.round(relBox.rh * sourceH))
    }
  }

  const scaleX = refW > 0 ? sourceW / refW : 1
  const scaleY = refH > 0 ? sourceH / refH : 1
  return {
    x: Math.round(pixelBox.x * scaleX),
    y: Math.round(pixelBox.y * scaleY),
    w: Math.max(1, Math.round(pixelBox.w * scaleX)),
    h: Math.max(1, Math.round(pixelBox.h * scaleY))
  }
}

export function rotateCanvas(
  source: HTMLCanvasElement,
  rotation: RotationDeg
): HTMLCanvasElement {
  const deg = ((rotation % 360) + 360) % 360
  if (deg === 0) return source

  const swap = deg === 90 || deg === 270
  const out = document.createElement('canvas')
  out.width = swap ? source.height : source.width
  out.height = swap ? source.width : source.height

  const ctx = out.getContext('2d', { alpha: false })
  if (!ctx) return source

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, out.width, out.height)
  ctx.translate(out.width / 2, out.height / 2)
  ctx.rotate((deg * Math.PI) / 180)
  ctx.drawImage(source, -source.width / 2, -source.height / 2)
  return out
}

/**
 * Crops a single side (`front` or `back`) from `masterCanvas` into a 300 DPI card canvas
 * (`Math.round(card.w / 25.4 * 300)` x `Math.round(card.h / 25.4 * 300)`).
 */
export function extractCroppedCardCanvas(
  masterCanvas: HTMLCanvasElement,
  template: CardTemplate,
  side: 'front' | 'back',
  overrideCrop?: RelativeBox | null,
  extraRotation: RotationDeg = 0
): HTMLCanvasElement {
  const outputDpi = 300
  const targetW = Math.round((template.card.w / 25.4) * outputDpi)
  const targetH = Math.round((template.card.h / 25.4) * outputDpi)

  const relBox =
    overrideCrop ??
    (side === 'front' ? template.relCropFront : template.relCropBack)
  const pixelBox = side === 'front' ? template.cropFront : template.cropBack
  const baseRot =
    side === 'front' ? template.cropFrontRotation : template.cropBackRotation
  const totalRot = (((baseRot + extraRotation) % 360) + 360) % 360 as RotationDeg

  const box = resolveCropRect(
    masterCanvas.width,
    masterCanvas.height,
    pixelBox,
    relBox,
    template.referenceWidth,
    template.referenceHeight
  )

  // First extract raw crop at native pixel resolution
  const rawCrop = document.createElement('canvas')
  rawCrop.width = Math.max(1, box.w)
  rawCrop.height = Math.max(1, box.h)
  const rawCtx = rawCrop.getContext('2d', { alpha: false })
  if (rawCtx) {
    rawCtx.fillStyle = '#ffffff'
    rawCtx.fillRect(0, 0, rawCrop.width, rawCrop.height)
    rawCtx.drawImage(
      masterCanvas,
      box.x,
      box.y,
      box.w,
      box.h,
      0,
      0,
      rawCrop.width,
      rawCrop.height
    )
  }

  const rotated = rotateCanvas(rawCrop, totalRot)

  // Resize into exact 300 DPI physical card frame
  const out = document.createElement('canvas')
  out.width = targetW
  out.height = targetH
  const outCtx = out.getContext('2d', { alpha: false })
  if (outCtx) {
    outCtx.fillStyle = '#ffffff'
    outCtx.fillRect(0, 0, targetW, targetH)
    outCtx.imageSmoothingEnabled = true
    outCtx.imageSmoothingQuality = 'high'
    outCtx.drawImage(rotated, 0, 0, rotated.width, rotated.height, 0, 0, targetW, targetH)
  }
  return out
}

function applyConvolutionSharpen(
  imageData: ImageData,
  sharpness: number
): ImageData {
  if (sharpness === 0) return imageData
  const { width, height, data } = imageData
  const out = new Uint8ClampedArray(data)

  // Normalized kernel intensity k in [-0.25..0.5]
  const k = sharpness > 0 ? (sharpness / 100) * 0.45 : (sharpness / 100) * 0.12
  const center = 1 + 8 * k
  const side = -k

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4
      for (let c = 0; c < 3; c++) {
        const sum =
          data[((y - 1) * width + (x - 1)) * 4 + c] * side +
          data[((y - 1) * width + x) * 4 + c] * side +
          data[((y - 1) * width + (x + 1)) * 4 + c] * side +
          data[(y * width + (x - 1)) * 4 + c] * side +
          data[idx + c] * center +
          data[(y * width + (x + 1)) * 4 + c] * side +
          data[((y + 1) * width + (x - 1)) * 4 + c] * side +
          data[((y + 1) * width + x) * 4 + c] * side +
          data[((y + 1) * width + (x + 1)) * 4 + c] * side
        out[idx + c] = clamp(Math.round(sum), 0, 255)
      }
    }
  }
  return new ImageData(out, width, height)
}

function applyTextCrispness(
  data: Uint8ClampedArray,
  level: TextBoldLevel
): void {
  if (level === 'none') return
  const factor = level === 'normal' ? 0.85 : level === 'bold' ? 0.68 : 0.52
  const threshold = level === 'extra' ? 140 : 120

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const lum = 0.299 * r + 0.587 * g + 0.114 * b
    const maxCh = Math.max(r, g, b)
    const minCh = Math.min(r, g, b)
    // Only darken neutral dark text/linework, leaving colored photos intact
    if (lum < threshold && maxCh - minCh < 35) {
      data[i] = Math.round(r * factor)
      data[i + 1] = Math.round(g * factor)
      data[i + 2] = Math.round(b * factor)
    }
  }
}

/**
 * Applies Brightness, Contrast, Saturation, Temperature, Sharpness, and Text Crispness
 * to an extracted card canvas and returns a lossless PNG Data URL.
 */
export function processCardWithAdjustments(
  sourceCanvas: HTMLCanvasElement,
  adj: ImageAdjustments
): string {
  const w = sourceCanvas.width
  const h = sourceCanvas.height
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
  if (!ctx) return sourceCanvas.toDataURL('image/png')

  ctx.filter = `brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturation}%)`
  ctx.drawImage(sourceCanvas, 0, 0)
  ctx.filter = 'none'

  if (
    adj.temperature !== 0 ||
    adj.sharpness !== 0 ||
    adj.textBoldLevel !== 'none'
  ) {
    let imgData = ctx.getImageData(0, 0, w, h)
    if (adj.temperature !== 0) {
      const shift = adj.temperature * 0.45
      const d = imgData.data
      for (let i = 0; i < d.length; i += 4) {
        d[i] = clamp(Math.round(d[i] + shift), 0, 255)
        d[i + 2] = clamp(Math.round(d[i + 2] - shift), 0, 255)
      }
    }
    if (adj.sharpness !== 0) {
      imgData = applyConvolutionSharpen(imgData, adj.sharpness)
    }
    if (adj.textBoldLevel !== 'none') {
      applyTextCrispness(imgData.data, adj.textBoldLevel)
    }
    ctx.putImageData(imgData, 0, 0)
  }

  return canvas.toDataURL('image/png')
}

/**
 * Renders a print-ready card canvas with:
 * - 256-entry RGB Levels LUT (Shadows blk: 0..127, Highlights wht: 128..255, Midtones gam: 0.1..3.0)
 * - Optional photoZone portrait exclusion
 * - Edge-extension extra bleed border (`0.0..5.0 mm`)
 */
export function renderPrintCardToCanvas(
  sourceImg: HTMLImageElement,
  targetCanvas: HTMLCanvasElement,
  cardSizeMM: DimensionsMM,
  levels: TonalLevels,
  bleedMM: number,
  photoZone?: RelativeBox,
  textSharpness = 0
): void {
  const srcW = sourceImg.naturalWidth || sourceImg.width
  const srcH = sourceImg.naturalHeight || sourceImg.height
  if (!srcW || !srcH) return

  const pxPerMM = srcW / cardSizeMM.w
  const bleedPx = bleedMM > 0 ? Math.round(bleedMM * pxPerMM) : 0
  const outW = srcW + bleedPx * 2
  const outH = srcH + bleedPx * 2

  if (targetCanvas.width !== outW) targetCanvas.width = outW
  if (targetCanvas.height !== outH) targetCanvas.height = outH

  const ctx = targetCanvas.getContext('2d', { alpha: false, willReadFrequently: true })
  if (!ctx) return

  const tmp = document.createElement('canvas')
  tmp.width = srcW
  tmp.height = srcH
  const tmpCtx = tmp.getContext('2d', { alpha: false, willReadFrequently: true })
  if (!tmpCtx) return
  tmpCtx.drawImage(sourceImg, 0, 0, srcW, srcH)

  const needsLevels =
    levels.blk !== 0 || levels.wht !== 255 || Math.abs(levels.gam - 1.0) > 0.001
  const needsSharpness = textSharpness !== 0

  if (needsLevels || needsSharpness) {
    let imgData = tmpCtx.getImageData(0, 0, srcW, srcH)

    if (needsLevels) {
      const lut = new Uint8Array(256)
      const invGam = 1 / levels.gam
      const denom = levels.wht - levels.blk || 1
      for (let v = 0; v < 256; v++) {
        let norm = ((v - levels.blk) / denom) * 255
        if (levels.gam !== 1) {
          norm = 255 * Math.pow(Math.max(0, norm) / 255, invGam)
        }
        lut[v] = clamp(Math.round(norm), 0, 255)
      }

      const d = imgData.data
      const pzX1 = photoZone ? photoZone.rx * srcW : -1
      const pzY1 = photoZone ? photoZone.ry * srcH : -1
      const pzX2 = photoZone ? (photoZone.rx + photoZone.rw) * srcW : -1
      const pzY2 = photoZone ? (photoZone.ry + photoZone.rh) * srcH : -1

      for (let i = 0; i < d.length; i += 4) {
        if (photoZone) {
          const pxIdx = i / 4
          const px = pxIdx % srcW
          const py = Math.floor(pxIdx / srcW)
          if (px >= pzX1 && px < pzX2 && py >= pzY1 && py < pzY2) {
            continue
          }
        }
        d[i] = lut[d[i]]
        d[i + 1] = lut[d[i + 1]]
        d[i + 2] = lut[d[i + 2]]
      }
    }

    if (needsSharpness) {
      imgData = applyConvolutionSharpen(imgData, textSharpness)
    }

    tmpCtx.putImageData(imgData, 0, 0)
  }

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, outW, outH)
  ctx.drawImage(tmp, bleedPx, bleedPx)

  // Edge-extension bleed strips (2px border stretched outward by bleedPx)
  if (bleedPx > 0) {
    // Top, Bottom, Left, Right strips
    ctx.drawImage(targetCanvas, bleedPx, bleedPx, srcW, 2, bleedPx, 0, srcW, bleedPx)
    ctx.drawImage(
      targetCanvas,
      bleedPx,
      bleedPx + srcH - 2,
      srcW,
      2,
      bleedPx,
      bleedPx + srcH,
      srcW,
      bleedPx
    )
    ctx.drawImage(targetCanvas, bleedPx, bleedPx, 2, srcH, 0, bleedPx, bleedPx, srcH)
    ctx.drawImage(
      targetCanvas,
      bleedPx + srcW - 2,
      bleedPx,
      2,
      srcH,
      bleedPx + srcW,
      bleedPx,
      bleedPx,
      srcH
    )
    // 4 Corner patches
    ctx.drawImage(targetCanvas, bleedPx, bleedPx, 2, 2, 0, 0, bleedPx, bleedPx)
    ctx.drawImage(
      targetCanvas,
      bleedPx + srcW - 2,
      bleedPx,
      2,
      2,
      bleedPx + srcW,
      0,
      bleedPx,
      bleedPx
    )
    ctx.drawImage(
      targetCanvas,
      bleedPx,
      bleedPx + srcH - 2,
      2,
      2,
      0,
      bleedPx + srcH,
      bleedPx,
      bleedPx
    )
    ctx.drawImage(
      targetCanvas,
      bleedPx + srcW - 2,
      bleedPx + srcH - 2,
      2,
      2,
      bleedPx + srcW,
      bleedPx + srcH,
      bleedPx,
      bleedPx
    )
  }
}
