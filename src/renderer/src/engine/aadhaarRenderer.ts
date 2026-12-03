import type { AadhaarLanguage, AadhaarParsedData } from '@shared/types'

export interface AadhaarRenderOptions {
  parsed: AadhaarParsedData
  language: AadhaarLanguage
  showMobile: boolean
  showBorder: boolean
  isChild?: boolean
}

const CARD_W = 1016 // 86mm at 300 DPI
const CARD_H = 638 // 54mm at 300 DPI
const INDIC_FONT =
  '"Nirmala UI", "Roboto", "Inter", "Arimo", "Noto Sans Bengali", "Vrinda", sans-serif'

interface LangStrings {
  govtLocal: string
  govtEn: string
  uidaiLocal: string
  uidaiEn: string
  dobLabel: string
  addrLabel: string
  disclaimer: string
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
    disclaimer: 'আধার পরিচয়পত্রের প্রমাণ, নাগরিকত্ব বা জন্ম তারিখের নয়।',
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
    disclaimer: 'आधार पहचान का प्रमाण है, नागरिकता या जन्म तिथि का नहीं।',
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
    disclaimer: 'Aadhaar is proof of identity, not of citizenship or date of birth.',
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

function drawSecurityBackground(
  ctx: CanvasRenderingContext2D,
  showBorder: boolean,
  isChild?: boolean
): void {
  // Rich textured golden-cream / tri-color security base matching official Color Aadhaar
  const grad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H)
  if (isChild) {
    grad.addColorStop(0, '#f0f7ff')
    grad.addColorStop(0.5, '#e2efff')
    grad.addColorStop(1, '#d6e9ff')
  } else {
    grad.addColorStop(0, '#fff9e6')
    grad.addColorStop(0.5, '#fef3c7')
    grad.addColorStop(1, '#fde68a')
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  // Soft white inner security field for crisp text legibility
  ctx.fillStyle = isChild ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.78)'
  ctx.fillRect(14, 14, CARD_W - 28, CARD_H - 28)

  // Dual-phase guilloche security wave pattern
  ctx.save()
  ctx.strokeStyle = isChild ? 'rgba(37, 99, 235, 0.08)' : 'rgba(217, 119, 6, 0.085)'
  ctx.lineWidth = 1.15
  for (let y = 96; y < CARD_H - 64; y += 11) {
    ctx.beginPath()
    for (let x = 14; x <= CARD_W - 14; x += 18) {
      const wave =
        Math.sin((x + y * 1.4) * 0.03) * 5.5 + Math.cos((x - y) * 0.016) * 2.5
      if (x === 14) ctx.moveTo(x, y + wave)
      else ctx.lineTo(x, y + wave)
    }
    ctx.stroke()
  }

  // Center watermark rosette
  ctx.strokeStyle = isChild ? 'rgba(37, 99, 235, 0.05)' : 'rgba(220, 38, 38, 0.055)'
  ctx.lineWidth = 1.4
  for (let r = 56; r <= 176; r += 22) {
    ctx.beginPath()
    ctx.arc(CARD_W / 2, CARD_H / 2 + 10, r, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Ornate double guilloche border when BORDER is ON
  if (showBorder) {
    ctx.strokeStyle = isChild ? '#2563eb' : '#d97706'
    ctx.lineWidth = 2.5
    ctx.strokeRect(8, 8, CARD_W - 16, CARD_H - 16)
    ctx.strokeStyle = isChild ? '#60a5fa' : '#f59e0b'
    ctx.lineWidth = 1
    ctx.strokeRect(13, 13, CARD_W - 26, CARD_H - 26)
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
  ctx.font = `bold 17px ${INDIC_FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(topText, CARD_W / 2, 33.5)

  ctx.font = `bold 15px ${INDIC_FONT}`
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

  ctx.font = `900 25px ${INDIC_FONT}`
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
  const { parsed, language, showMobile, showBorder, isChild } = options
  const lang = LANG_MAP[language]

  if (!parsed.hasStructuredText) {
    const fOut = document.createElement('canvas')
    fOut.width = CARD_W
    fOut.height = CARD_H
    const fCtx = fOut.getContext('2d', { alpha: false })
    if (fCtx) {
      fCtx.drawImage(rawFrontCrop, 0, 0, CARD_W, CARD_H)
      if (showBorder) {
        fCtx.strokeStyle = '#cbd5e1'
        fCtx.lineWidth = 2
        fCtx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
      }
    }

    const bOut = document.createElement('canvas')
    bOut.width = CARD_W
    bOut.height = CARD_H
    const bCtx = bOut.getContext('2d', { alpha: false })
    if (bCtx) {
      bCtx.drawImage(rawBackCrop, 0, 0, CARD_W, CARD_H)
      if (showBorder) {
        bCtx.strokeStyle = '#cbd5e1'
        bCtx.lineWidth = 2
        bCtx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
      }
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
    drawSecurityBackground(fCtx, showBorder, isChild)
    drawTricolorHeader(fCtx, lang.govtLocal, lang.govtEn)

    // Vertical Issue/Download Date strip on left edge
    if (parsed.issueDate) {
      fCtx.save()
      fCtx.translate(28, CARD_H / 2 + 8)
      fCtx.rotate(-Math.PI / 2)
      fCtx.fillStyle = '#475569'
      fCtx.font = `bold 12px ${INDIC_FONT}`
      fCtx.textAlign = 'center'
      fCtx.fillText(`Download Date: ${parsed.issueDate}`, 0, 0)
      fCtx.restore()
    }

    // Portrait Photo with crisp white mat
    const photoX = 62
    const photoY = 122
    const photoW = 216
    const photoH = 272
    fCtx.fillStyle = '#ffffff'
    fCtx.fillRect(photoX - 4, photoY - 4, photoW + 8, photoH + 8)
    fCtx.drawImage(photoCanvas, photoX, photoY, photoW, photoH)
    fCtx.strokeStyle = '#94a3b8'
    fCtx.lineWidth = 1.5
    fCtx.strokeRect(photoX - 4, photoY - 4, photoW + 8, photoH + 8)

    // Demographic Text Block
    const textX = 312
    let textY = 132
    fCtx.textAlign = 'left'
    fCtx.textBaseline = 'top'
    fCtx.fillStyle = '#0f172a'

    if (parsed.nameLocal) {
      fCtx.font = `bold 27px ${INDIC_FONT}`
      fCtx.fillText(parsed.nameLocal, textX, textY)
      textY += 38
    }

    if (parsed.nameEnglish) {
      fCtx.font = `bold 25px ${INDIC_FONT}`
      fCtx.fillText(parsed.nameEnglish, textX, textY)
      textY += 38
    }

    if (parsed.dob) {
      fCtx.font = `600 21px ${INDIC_FONT}`
      fCtx.fillStyle = '#1e293b'
      fCtx.fillText(`${lang.dobLabel} ${parsed.dob}`, textX, textY)
      textY += 34
    }

    if (parsed.gender) {
      const genderText = lang.gender[parsed.gender] ?? parsed.gender
      fCtx.font = `600 21px ${INDIC_FONT}`
      fCtx.fillText(genderText, textX, textY)
      textY += 34
    }

    if (showMobile && parsed.mobile) {
      fCtx.font = `bold 20px ${INDIC_FONT}`
      fCtx.fillStyle = '#0f172a'
      fCtx.fillText(`Mobile No.: ${parsed.mobile}`, textX, textY + 2)
    }

    // Official UIDAI Disclaimer Strip
    fCtx.fillStyle = 'rgba(241, 245, 249, 0.9)'
    fCtx.fillRect(58, CARD_H - 188, CARD_W - 116, 26)
    fCtx.strokeStyle = '#cbd5e1'
    fCtx.lineWidth = 1
    fCtx.strokeRect(58, CARD_H - 188, CARD_W - 116, 26)
    fCtx.fillStyle = '#334155'
    fCtx.font = `600 13px ${INDIC_FONT}`
    fCtx.textAlign = 'center'
    fCtx.textBaseline = 'middle'
    fCtx.fillText(lang.disclaimer, CARD_W / 2, CARD_H - 175)

    // Large Aadhaar Number + VID
    fCtx.textAlign = 'center'
    fCtx.fillStyle = '#0f172a'
    fCtx.font = '900 42px "Segoe UI", monospace'
    fCtx.fillText(parsed.aadhaarNumber, CARD_W / 2, CARD_H - 126)

    if (parsed.vid) {
      fCtx.font = '600 15px "Segoe UI", monospace'
      fCtx.fillStyle = '#475569'
      fCtx.fillText(`VID : ${parsed.vid}`, CARD_W / 2, CARD_H - 84)
    }

    drawTaglineFooter(fCtx, lang, isChild)

    if (showBorder) {
      fCtx.strokeStyle = '#cbd5e1'
      fCtx.lineWidth = 2
      fCtx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
    }
  }

  // --- RENDER BACK CARD ---
  const backCanvas = document.createElement('canvas')
  backCanvas.width = CARD_W
  backCanvas.height = CARD_H
  const bCtx = backCanvas.getContext('2d', { alpha: false })
  if (bCtx) {
    drawSecurityBackground(bCtx, showBorder, isChild)
    drawTricolorHeader(bCtx, lang.uidaiLocal, lang.uidaiEn)

    bCtx.textAlign = 'left'
    bCtx.textBaseline = 'top'
    bCtx.fillStyle = '#0f172a'
    bCtx.font = `bold 22px ${INDIC_FONT}`
    bCtx.fillText(lang.addrLabel, 48, 126)

    bCtx.font = `600 19px ${INDIC_FONT}`
    bCtx.fillStyle = '#1e293b'
    const combinedAddr =
      parsed.addressLocal && parsed.address && parsed.addressLocal !== parsed.address
        ? `${parsed.addressLocal}\n${parsed.address}`
        : parsed.address || parsed.addressLocal || 'Address extracted from UIDAI e-Aadhaar'
    const addrBlocks = combinedAddr.split('\n')
    let currAddrY = 160
    for (const block of addrBlocks) {
      wrapText(bCtx, block, 48, currAddrY, 496, 28, 4)
      currAddrY += 116
    }

    // High-Res QR Code with crisp white quiet zone
    const qrSize = 320
    const qrX = CARD_W - qrSize - 46
    const qrY = 120
    bCtx.fillStyle = '#ffffff'
    bCtx.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12)
    bCtx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize)

    // Aadhaar Number + VID
    bCtx.textAlign = 'center'
    bCtx.fillStyle = '#0f172a'
    bCtx.font = '900 40px "Segoe UI", monospace'
    bCtx.fillText(parsed.aadhaarNumber, CARD_W / 2, CARD_H - 126)

    if (parsed.vid) {
      bCtx.font = '600 15px "Segoe UI", monospace'
      bCtx.fillStyle = '#475569'
      bCtx.fillText(`VID : ${parsed.vid}`, CARD_W / 2, CARD_H - 84)
    }

    bCtx.strokeStyle = '#dc2626'
    bCtx.lineWidth = 3
    bCtx.beginPath()
    bCtx.moveTo(24, CARD_H - 64)
    bCtx.lineTo(CARD_W - 24, CARD_H - 64)
    bCtx.stroke()

    bCtx.fillStyle = '#0f172a'
    bCtx.font = `bold 17px ${INDIC_FONT}`
    bCtx.textAlign = 'center'
    bCtx.textBaseline = 'middle'
    bCtx.fillText(
      '1947   |   help@uidai.gov.in   |   www.uidai.gov.in',
      CARD_W / 2,
      CARD_H - 34
    )

    if (showBorder) {
      bCtx.strokeStyle = '#cbd5e1'
      bCtx.lineWidth = 2
      bCtx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
    }
  }

  return { frontCanvas, backCanvas }
}
