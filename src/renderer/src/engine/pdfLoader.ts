import * as pdfjsLib from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

let workerInitialized = false

async function ensureOfflinePdfWorker(): Promise<void> {
  if (workerInitialized) return
  try {
    if (window.studioAPI?.readPdfWorker) {
      const code = await window.studioAPI.readPdfWorker()
      const blob = new Blob([code], { type: 'application/javascript' })
      pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(blob)
      workerInitialized = true
      return
    }
  } catch (err) {
    console.warn('IPC worker load failed, falling back to asset URL:', err)
  }
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
  workerInitialized = true
}

export class PdfPasswordRequiredError extends Error {
  public readonly reason: 'need_password' | 'incorrect_password'

  constructor(reason: 'need_password' | 'incorrect_password', message?: string) {
    super(
      message ??
        (reason === 'incorrect_password'
          ? 'Incorrect PDF password. Please try again.'
          : 'This PDF is password-protected.')
    )
    this.name = 'PdfPasswordRequiredError'
    this.reason = reason
  }
}

export interface PdfTextLine {
  text: string
  x: number
  y: number
  pageW: number
  pageH: number
}

export interface LoadedDocumentSource {
  fileName: string
  mimeType: string
  isPdf: boolean
  isAadhaar: boolean
  numPages: number
  renderScale: number
  isHorizontalStitch: boolean
  extractedText: string
  pdfLines: PdfTextLine[]
  masterCanvas: HTMLCanvasElement
  previewDataUrl: string
  width: number
  height: number
}

export interface LoadDocumentOptions {
  password?: string
  stitchDirection?: 'auto' | 'horizontal' | 'vertical'
  dpiScale?: number
}

const BASE_300_DPI_SCALE = 4.166 // 300 / 72

export function isAadhaarText(text: string, fileName = ''): boolean {
  const lower = text.toLowerCase()
  const lowerFile = fileName.toLowerCase()
  return (
    lower.includes('aadhaar') ||
    text.includes('आधार') ||
    lower.includes('unique identification authority of india') ||
    lower.includes('uidai') ||
    lower.includes('your aadhaar no') ||
    lower.includes('enrolment no') ||
    lower.includes('enrollment no') ||
    /aadhaar|adhar|eaadhaar|uidai/i.test(lowerFile)
  )
}

export async function loadImageFileToCanvas(file: File): Promise<LoadedDocumentSource> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.readAsDataURL(file)
  })

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Invalid or unsupported image file.'))
    image.src = dataUrl
  })

  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth || img.width
  canvas.height = img.naturalHeight || img.height
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Could not acquire 2D canvas context.')

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0)

  return {
    fileName: file.name,
    mimeType: file.type || 'image/png',
    isPdf: false,
    isAadhaar: isAadhaarText('', file.name),
    numPages: 1,
    renderScale: 1,
    isHorizontalStitch: canvas.width > canvas.height * 1.35,
    extractedText: '',
    pdfLines: [],
    masterCanvas: canvas,
    previewDataUrl: canvas.toDataURL('image/png'),
    width: canvas.width,
    height: canvas.height
  }
}

export async function loadPdfFileToCanvas(
  file: File,
  options: LoadDocumentOptions = {}
): Promise<LoadedDocumentSource> {
  await ensureOfflinePdfWorker()
  const buffer = await file.arrayBuffer()
  const loadingTask = pdfjsLib.getDocument({
    data: buffer,
    password: options.password || undefined,
    verbosity: 0
  })

  let pdfDoc: pdfjsLib.PDFDocumentProxy | null = null
  try {
    pdfDoc = await loadingTask.promise
  } catch (err: unknown) {
    const code = (err as { code?: number; name?: string })?.code
    const name = (err as { name?: string })?.name
    if (name === 'PasswordException' || code === 1 || code === 2) {
      const reason =
        code === pdfjsLib.PasswordResponses.INCORRECT_PASSWORD || code === 2
          ? 'incorrect_password'
          : 'need_password'
      await loadingTask.destroy().catch(() => undefined)
      throw new PdfPasswordRequiredError(reason)
    }
    await loadingTask.destroy().catch(() => undefined)
    throw err
  }

  try {
    const numPages = pdfDoc.numPages
    const page1 = await pdfDoc.getPage(1)
    const text1 = await page1.getTextContent()
    const textStr1 = text1.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')

    const isAadhaar = isAadhaarText(textStr1, file.name)
    const requestedScale = options.dpiScale ?? BASE_300_DPI_SCALE
    let renderScale = requestedScale

    if (!isAadhaar && requestedScale === BASE_300_DPI_SCALE) {
      const baseViewport = page1.getViewport({ scale: 1 })
      renderScale = Math.min(BASE_300_DPI_SCALE, 3500 / baseViewport.width)
      if (renderScale < 1) {
        renderScale = Math.max(1, renderScale)
      }
    }

    const stitchMode = options.stitchDirection ?? 'auto'
    // UIDAI e-Aadhaar PDFs contain both Front (bottom-left) and Back (bottom-right) on Page 1;
    // rendering only Page 1 in 'auto' mode prevents a Page 2 instruction sheet from shifting relF/relB.
    const pagesToRender =
      isAadhaar && stitchMode === 'auto' ? 1 : Math.min(numPages, 2)
    const isHorizontal =
      stitchMode === 'horizontal'
        ? true
        : stitchMode === 'vertical'
          ? false
          : pagesToRender === 2

    const renderedPages = await Promise.all(
      Array.from({ length: pagesToRender }, (_, i) => i + 1).map(async (pageNum) => {
        const page = pageNum === 1 ? page1 : await pdfDoc!.getPage(pageNum)
        const viewport = page.getViewport({ scale: renderScale })
        const tc = pageNum === 1 ? text1 : await page.getTextContent()
        return { page, viewport, tc }
      })
    )

    let totalW = 0
    let totalH = 0
    let maxW = 0
    let maxH = 0
    for (const p of renderedPages) {
      totalW += p.viewport.width
      totalH += p.viewport.height
      maxW = Math.max(maxW, p.viewport.width)
      maxH = Math.max(maxH, p.viewport.height)
    }

    const masterCanvas = document.createElement('canvas')
    masterCanvas.width = Math.ceil(isHorizontal ? totalW : maxW)
    masterCanvas.height = Math.ceil(isHorizontal ? maxH : totalH)

    const ctx = masterCanvas.getContext('2d', { alpha: false })
    if (!ctx) throw new Error('Could not acquire 2D canvas context.')

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, masterCanvas.width, masterCanvas.height)

    let offsetX = 0
    let offsetY = 0
    for (const p of renderedPages) {
      ctx.save()
      ctx.translate(offsetX, offsetY)
      await p.page.render({
        canvasContext: ctx,
        viewport: p.viewport,
        canvas: masterCanvas,
        annotationMode: 1
      }).promise
      ctx.restore()

      if (isHorizontal) {
        offsetX += p.viewport.width
      } else {
        offsetY += p.viewport.height
      }
    }

    const extractedText = renderedPages
      .map((p) => p.tc.items.map((it) => ('str' in it ? it.str : '')).join(' '))
      .join(' ')
      .trim()

    // Build Y-grouped, top-to-bottom sorted lines from Page 1 using horizontal glyph-gap detection
    // so Indic/Bengali/Hindi conjuncts and matras are never split with stray spaces.
    const baseVp = page1.getViewport({ scale: 1 })
    const rawItems: { str: string; x: number; y: number; w: number }[] = []
    for (const item of text1.items) {
      if ('str' in item && item.str.length > 0) {
        const tx = item.transform
        rawItems.push({
          str: item.str,
          x: tx[4],
          y: tx[5],
          w: typeof item.width === 'number' ? item.width : 0
        })
      }
    }
    rawItems.sort((a, b) => b.y - a.y || a.x - b.x)

    const lineBuckets: {
      text: string
      x: number
      y: number
      lastEndX: number
      pageW: number
      pageH: number
    }[] = []

    for (const it of rawItems) {
      const existing = lineBuckets.find(
        (line) => Math.abs(line.y - it.y) <= 3.5 && Math.abs(it.x - line.lastEndX) < 160
      )
      if (existing) {
        const gap = it.x - existing.lastEndX
        const needsSpace =
          gap > 2.2 &&
          !existing.text.endsWith(' ') &&
          !it.str.startsWith(' ')
        existing.text = (existing.text + (needsSpace ? ' ' : '') + it.str).normalize('NFC')
        existing.lastEndX = Math.max(existing.lastEndX, it.x + it.w)
      } else {
        const trimmed = it.str.trim()
        if (trimmed) {
          lineBuckets.push({
            text: trimmed.normalize('NFC'),
            x: it.x,
            y: it.y,
            lastEndX: it.x + it.w,
            pageW: baseVp.width,
            pageH: baseVp.height
          })
        }
      }
    }

    const pdfLines: PdfTextLine[] = lineBuckets.map((b) => ({
      text: b.text.replace(/\s+/g, ' ').trim(),
      x: b.x,
      y: b.y,
      pageW: b.pageW,
      pageH: b.pageH
    }))

    return {
      fileName: file.name,
      mimeType: 'application/pdf',
      isPdf: true,
      isAadhaar,
      numPages,
      renderScale,
      isHorizontalStitch: isHorizontal,
      extractedText,
      pdfLines,
      masterCanvas,
      previewDataUrl: masterCanvas.toDataURL('image/png'),
      width: masterCanvas.width,
      height: masterCanvas.height
    }
  } finally {
    await loadingTask.destroy().catch(() => undefined)
  }
}

export async function loadDocumentFile(
  file: File,
  options: LoadDocumentOptions = {}
): Promise<LoadedDocumentSource> {
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (isPdf) {
    return await loadPdfFileToCanvas(file, options)
  }
  return await loadImageFileToCanvas(file)
}
