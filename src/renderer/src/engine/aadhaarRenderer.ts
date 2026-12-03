import type { AadhaarLanguage, AadhaarParsedData } from '@shared/types'

export interface AadhaarRenderOptions {
  parsed: AadhaarParsedData
  language: AadhaarLanguage
  showMobile: boolean
  isChild?: boolean
}

const CARD_W = 1016 // 86mm at 300 DPI
const CARD_H = 638 // 54mm at 300 DPI

interface LangStrings {
  govtLocal: string
  govtEn: string
  uidaiLocal: string
  uidaiEn: string
  dobLabel: string
  addrLabel: string
  taglinePre: string
  taglineMid: string
  taglinePost: string
  gender: Record<string, string>
}

const LANG_MAP: Record<AadhaarLanguage, LangStrings> = {
  bengali: {
    govtLocal: 'ভারত সরকার',
    govtEn: 'Government of India',
    uidaiLocal: 'ভারতীয় বিশিষ্ট পরিচয় কর্তৃপক্ষ',
    uidaiEn: 'Unique Identification Authority of India',
    dobLabel: 'জন্ম তারিখ / DOB:',
    addrLabel: 'ঠিকানা / Address:',
    taglinePre: 'আমার ',
    taglineMid: 'আধার',
    taglinePost: ', আমার পরিচয়',
    gender: {
      MALE: 'পুরুষ / MALE',
      FEMALE: 'মহিলা / FEMALE',
      TRANSGENDER: 'অন্যান্য / TRANSGENDER'
    }
  },
  hindi: {
    govtLocal: 'भारत सरकार',
    govtEn: 'Government of India',
    uidaiLocal: 'भारतीय विशिष्ट पहचान प्राधिकरण',
    uidaiEn: 'Unique Identification Authority of India',
    dobLabel: 'जन्म तिथि / DOB:',
    addrLabel: 'पता / Address:',
    taglinePre: 'मेरा ',
    taglineMid: 'आधार',
    taglinePost: ', मेरी पहचान',
    gender: {
      MALE: 'पुरुष / MALE',
      FEMALE: 'महिला / FEMALE',
      TRANSGENDER: 'ट्रांसजेंडर / TRANSGENDER'
    }
  },
  english: {
    govtLocal: 'भारत सरकार',
    govtEn: 'Government of India',
    uidaiLocal: 'Unique Identification Authority of India',
    uidaiEn: 'Government of India',
    dobLabel: 'DOB:',
    addrLabel: 'Address:',
    taglinePre: 'My ',
    taglineMid: 'Aadhaar',
    taglinePost: ', My Identity',
    gender: {
      MALE: 'MALE',
      FEMALE: 'FEMALE',
      TRANSGENDER: 'TRANSGENDER'
    }
  }
}

function drawSecurityBackground(ctx: CanvasRenderingContext2D, isChild?: boolean): void {
  // Textured warm cream/ivory security base matching official Color Aadhaar PVC print
  const grad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H)
  if (isChild) {
    grad.addColorStop(0, '#f4f9ff')
    grad.addColorStop(0.5, '#eaf4ff')
    grad.addColorStop(1, '#e0efff')
  } else {
    grad.addColorStop(0, '#fffdf5')
    grad.addColorStop(0.5, '#fef8e4')
    grad.addColorStop(1, '#fdf1cd')
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  // Subtle dual-phase guilloche security wave pattern
  ctx.save()
  ctx.strokeStyle = isChild ? 'rgba(37, 99, 235, 0.065)' : 'rgba(220, 38, 38, 0.055)'
  ctx.lineWidth = 1.1
  for (let y = 104; y < CARD_H - 64; y += 13) {
    ctx.beginPath()
    for (let x = 0; x <= CARD_W; x += 20) {
      const wave =
        Math.sin((x + y * 1.4) * 0.028) * 5.5 + Math.cos((x - y) * 0.015) * 2.5
      if (x === 0) ctx.moveTo(x, y + wave)
      else ctx.lineTo(x, y + wave)
    }
    ctx.stroke()
  }

  // Center watermark rosette
  ctx.strokeStyle = isChild ? 'rgba(37, 99, 235, 0.04)' : 'rgba(217, 119, 6, 0.05)'
  ctx.lineWidth = 1.5
  for (let r = 60; r <= 180; r += 24) {
    ctx.beginPath()
    ctx.arc(CARD_W / 2, CARD_H / 2 + 12, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawAshokaEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = '#92400e'
  ctx.fillStyle = '#92400e'
  ctx.lineWidth = 2.1

  ctx.beginPath()
  ctx.arc(0, -6, 22, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, -6, 5, 0, Math.PI * 2)
  ctx.fill()

  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6
    ctx.beginPath()
    ctx.moveTo(0, -6)
    ctx.lineTo(Math.cos(angle) * 20, -6 + Math.sin(angle) * 20)
    ctx.stroke()
  }

  ctx.fillStyle = '#1e293b'
  ctx.font = 'bold 10px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('सत्यमेव जयते', 0, 28)
  ctx.restore()
}

function drawAadhaarSunLogo(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = '#ea580c'
  ctx.lineWidth = 3.2
  for (let r = 10; r <= 24; r += 7) {
    ctx.beginPath()
    ctx.arc(0, 4, r, Math.PI * 1.05, Math.PI * 1.95)
    ctx.stroke()
  }
  ctx.fillStyle = '#dc2626'
  ctx.beginPath()
  ctx.arc(0, 4, 4.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#dc2626'
  ctx.font = '900 13px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('AADHAAR', 0, 24)
  ctx.restore()
}

function drawTricolorHeader(
  ctx: CanvasRenderingContext2D,
  topText: string,
  subText: string
): void {
  // Saffron band
  ctx.fillStyle = '#ff9933'
  ctx.fillRect(140, 20, CARD_W - 280, 27)
  // White band
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(140, 47, CARD_W - 280, 8)
  // Green band
  ctx.fillStyle = '#138808'
  ctx.fillRect(140, 55, CARD_W - 280, 25)

  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 17px "Segoe UI", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(topText, CARD_W / 2, 33.5)

  ctx.font = 'bold 15px "Segoe UI", sans-serif'
  ctx.fillText(subText, CARD_W / 2, 67.5)

  drawAshokaEmblem(ctx, 82, 54)
  drawAadhaarSunLogo(ctx, CARD_W - 82, 54)
}

function drawTaglineFooter(
  ctx: CanvasRenderingContext2D,
  lang: LangStrings,
  isChild?: boolean
): void {
  ctx.strokeStyle = isChild ? '#2563eb' : '#dc2626'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(24, CARD_H - 64)
  ctx.lineTo(CARD_W - 24, CARD_H - 64)
  ctx.stroke()

  ctx.font = '900 26px "Segoe UI", sans-serif'
  ctx.textBaseline = 'middle'
  const wPre = ctx.measureText(lang.taglinePre).width
  const wMid = ctx.measureText(lang.taglineMid).width
  const wPost = ctx.measureText(lang.taglinePost).width
  const totalW = wPre + wMid + wPost
  let x = (CARD_W - totalW) / 2
  const y = CARD_H - 34

  ctx.textAlign = 'left'
  ctx.fillStyle = '#0f172a'
  ctx.fillText(lang.taglinePre, x, y)
  x += wPre

  ctx.fillStyle = '#dc2626'
  ctx.fillText(lang.taglineMid, x, y)
  x += wMid

  ctx.fillStyle = '#0f172a'
  ctx.fillText(lang.taglinePost, x, y)
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 7
): void {
  const words = text.split(' ')
  let line = ''
  let currY = y
  let count = 0

  for (let i = 0; i < words.length; i++) {
    const testLine = line + (line ? ' ' : '') + words[i]
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY)
      line = words[i]
      currY += lineHeight
      count++
      if (count >= maxLines - 1) break
    } else {
      line = testLine
    }
  }
  if (line) {
    ctx.fillText(line, x, currY)
  }
}

function extractSubCanvas(
  src: HTMLCanvasElement,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): HTMLCanvasElement {
  const sx = Math.max(0, Math.floor(rx * src.width))
  const sy = Math.max(0, Math.floor(ry * src.height))
  const sw = Math.max(1, Math.min(src.width - sx, Math.floor(rw * src.width)))
  const sh = Math.max(1, Math.min(src.height - sy, Math.floor(rh * src.height)))

  const out = document.createElement('canvas')
  out.width = sw
  out.height = sh
  const ctx = out.getContext('2d', { alpha: false })
  if (ctx) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, sw, sh)
    ctx.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh)
  }
  return out
}

export function renderColorAadhaarPair(
  rawFrontCrop: HTMLCanvasElement,
  rawBackCrop: HTMLCanvasElement,
  options: AadhaarRenderOptions
): { frontCanvas: HTMLCanvasElement; backCanvas: HTMLCanvasElement } {
  const { parsed, language, showMobile, isChild } = options
  const lang = LANG_MAP[language]

  if (!parsed.hasStructuredText) {
    const fOut = document.createElement('canvas')
    fOut.width = CARD_W
    fOut.height = CARD_H
    const fCtx = fOut.getContext('2d', { alpha: false })
    if (fCtx) {
      fCtx.drawImage(rawFrontCrop, 0, 0, CARD_W, CARD_H)
      fCtx.strokeStyle = '#cbd5e1'
      fCtx.lineWidth = 2
      fCtx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
    }

    const bOut = document.createElement('canvas')
    bOut.width = CARD_W
    bOut.height = CARD_H
    const bCtx = bOut.getContext('2d', { alpha: false })
    if (bCtx) {
      bCtx.drawImage(rawBackCrop, 0, 0, CARD_W, CARD_H)
      bCtx.strokeStyle = '#cbd5e1'
      bCtx.lineWidth = 2
      bCtx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
    }
    return { frontCanvas: fOut, backCanvas: bOut }
  }

  const photoCanvas = extractSubCanvas(rawFrontCrop, 0.055, 0.22, 0.245, 0.52)
  const qrCanvas = extractSubCanvas(rawBackCrop, 0.53, 0.18, 0.43, 0.66)

  // --- RENDER FRONT CARD ---
  const frontCanvas = document.createElement('canvas')
  frontCanvas.width = CARD_W
  frontCanvas.height = CARD_H
  const fCtx = frontCanvas.getContext('2d', { alpha: false })
  if (fCtx) {
    drawSecurityBackground(fCtx, isChild)
    drawTricolorHeader(fCtx, lang.govtLocal, lang.govtEn)

    // Vertical Issue/Download Date strip on left edge
    if (parsed.issueDate) {
      fCtx.save()
      fCtx.translate(22, CARD_H / 2 + 10)
      fCtx.rotate(-Math.PI / 2)
      fCtx.fillStyle = '#475569'
      fCtx.font = 'bold 13px "Segoe UI", sans-serif'
      fCtx.textAlign = 'center'
      fCtx.fillText(`Download Date: ${parsed.issueDate}`, 0, 0)
      fCtx.restore()
    }

    // Portrait Photo with crisp white mat
    const photoX = 58
    const photoY = 128
    const photoW = 222
    const photoH = 282
    fCtx.fillStyle = '#ffffff'
    fCtx.fillRect(photoX - 4, photoY - 4, photoW + 8, photoH + 8)
    fCtx.drawImage(photoCanvas, photoX, photoY, photoW, photoH)
    fCtx.strokeStyle = '#94a3b8'
    fCtx.lineWidth = 1.5
    fCtx.strokeRect(photoX - 4, photoY - 4, photoW + 8, photoH + 8)

    // Demographic Text Block
    const textX = 315
    let textY = 144
    fCtx.textAlign = 'left'
    fCtx.textBaseline = 'top'
    fCtx.fillStyle = '#0f172a'

    if (parsed.nameLocal) {
      fCtx.font = 'bold 27px "Segoe UI", sans-serif'
      fCtx.fillText(parsed.nameLocal, textX, textY)
      textY += 39
    }

    if (parsed.nameEnglish) {
      fCtx.font = 'bold 26px "Segoe UI", sans-serif'
      fCtx.fillText(parsed.nameEnglish, textX, textY)
      textY += 40
    }

    if (parsed.dob) {
      fCtx.font = '600 22px "Segoe UI", sans-serif'
      fCtx.fillStyle = '#1e293b'
      fCtx.fillText(`${lang.dobLabel} ${parsed.dob}`, textX, textY)
      textY += 36
    }

    if (parsed.gender) {
      const genderText = lang.gender[parsed.gender] ?? parsed.gender
      fCtx.font = '600 22px "Segoe UI", sans-serif'
      fCtx.fillText(genderText, textX, textY)
      textY += 36
    }

    if (showMobile && parsed.mobile) {
      fCtx.font = 'bold 21px "Segoe UI", sans-serif'
      fCtx.fillStyle = '#0f172a'
      fCtx.fillText(`Mobile No.: ${parsed.mobile}`, textX, textY + 4)
    }

    // Large Aadhaar Number + VID
    fCtx.textAlign = 'center'
    fCtx.fillStyle = '#0f172a'
    fCtx.font = '900 44px "Segoe UI", monospace'
    fCtx.fillText(parsed.aadhaarNumber, CARD_W / 2, CARD_H - 134)

    if (parsed.vid) {
      fCtx.font = '600 16px "Segoe UI", monospace'
      fCtx.fillStyle = '#475569'
      fCtx.fillText(`VID : ${parsed.vid}`, CARD_W / 2, CARD_H - 86)
    }

    drawTaglineFooter(fCtx, lang, isChild)

    fCtx.strokeStyle = '#cbd5e1'
    fCtx.lineWidth = 2
    fCtx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
  }

  // --- RENDER BACK CARD ---
  const backCanvas = document.createElement('canvas')
  backCanvas.width = CARD_W
  backCanvas.height = CARD_H
  const bCtx = backCanvas.getContext('2d', { alpha: false })
  if (bCtx) {
    drawSecurityBackground(bCtx, isChild)
    drawTricolorHeader(bCtx, lang.uidaiLocal, lang.uidaiEn)

    bCtx.textAlign = 'left'
    bCtx.textBaseline = 'top'
    bCtx.fillStyle = '#0f172a'
    bCtx.font = 'bold 22px "Segoe UI", sans-serif'
    bCtx.fillText(lang.addrLabel, 46, 128)

    bCtx.font = '600 21px "Segoe UI", sans-serif'
    bCtx.fillStyle = '#1e293b'
    wrapText(
      bCtx,
      parsed.address || 'Address extracted from UIDAI e-Aadhaar',
      46,
      166,
      500,
      32,
      7
    )

    // High-Res QR Code with crisp white quiet zone
    const qrSize = 326
    const qrX = CARD_W - qrSize - 44
    const qrY = 122
    bCtx.fillStyle = '#ffffff'
    bCtx.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12)
    bCtx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize)

    // Aadhaar Number + VID
    bCtx.textAlign = 'center'
    bCtx.fillStyle = '#0f172a'
    bCtx.font = '900 42px "Segoe UI", monospace'
    bCtx.fillText(parsed.aadhaarNumber, CARD_W / 2, CARD_H - 134)

    if (parsed.vid) {
      bCtx.font = '600 16px "Segoe UI", monospace'
      bCtx.fillStyle = '#475569'
      bCtx.fillText(`VID : ${parsed.vid}`, CARD_W / 2, CARD_H - 86)
    }

    bCtx.strokeStyle = '#dc2626'
    bCtx.lineWidth = 3
    bCtx.beginPath()
    bCtx.moveTo(24, CARD_H - 64)
    bCtx.lineTo(CARD_W - 24, CARD_H - 64)
    bCtx.stroke()

    bCtx.fillStyle = '#0f172a'
    bCtx.font = 'bold 18px "Segoe UI", sans-serif'
    bCtx.textAlign = 'center'
    bCtx.textBaseline = 'middle'
    bCtx.fillText(
      'help@uidai.gov.in   |   www.uidai.gov.in   |   Toll Free: 1947',
      CARD_W / 2,
      CARD_H - 34
    )

    bCtx.strokeStyle = '#cbd5e1'
    bCtx.lineWidth = 2
    bCtx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
  }

  return { frontCanvas, backCanvas }
}
