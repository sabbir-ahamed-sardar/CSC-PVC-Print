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
  aadhaarWord: string
  dobLabel: string
  addrLocalLabel: string
  addrEnLabel: string
  disclaimerLocal: string[]
  disclaimerEn: string[]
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
    aadhaarWord: 'আধার',
    dobLabel: 'জন্মতারিখ/DOB:',
    addrLocalLabel: 'ঠিকানা:',
    addrEnLabel: 'Address:',
    disclaimerLocal: [
      'আধার পরিচয়ের প্রমাণ, নাগরিকত্ব বা জন্মতিথির নয়। এটি',
      'শুধুমাত্র যাচাইকরণের (অনলাইন প্রমাণীকরণ বা কিউআর কোড/',
      'অফলাইন এক্সএমএল স্ক্যানিং) সঙ্গে ব্যবহার করা উচিত।'
    ],
    disclaimerEn: [
      'Aadhaar is proof of identity, not of citizenship',
      'or date of birth. It should be used with verification (online',
      'authentication, or scanning of QR code / offline XML).'
    ],
    taglinePre: 'আমার ',
    taglineMid: 'আধার',
    taglinePost: ', আমার পরিচয়',
    gender: {
      MALE: 'পুরুষ/ MALE',
      FEMALE: 'মহিলা/ FEMALE',
      TRANSGENDER: 'অন্যান্য/ TRANSGENDER'
    }
  },
  hindi: {
    govtLocal: 'भारत सरकार',
    govtEn: 'Government of India',
    uidaiLocal: 'भारतीय विशिष्ट पहचान प्राधिकरण',
    uidaiEn: 'Unique Identification Authority of India',
    aadhaarWord: 'आधार',
    dobLabel: 'जन्म तिथि/DOB:',
    addrLocalLabel: 'पता:',
    addrEnLabel: 'Address:',
    disclaimerLocal: [
      'आधार पहचान का प्रमाण है, नागरिकता या जन्मतिथि का नहीं।',
      'इसका उपयोग सत्यापन (ऑनलाइन प्रमाणीकरण या क्यूआर कोड /',
      'ऑफ़लाइन एक्सएमएल स्कैनिंग) के साथ किया जाना चाहिए।'
    ],
    disclaimerEn: [
      'Aadhaar is proof of identity, not of citizenship',
      'or date of birth. It should be used with verification (online',
      'authentication, or scanning of QR code / offline XML).'
    ],
    taglinePre: 'मेरा ',
    taglineMid: 'आधार',
    taglinePost: ', मेरी पहचान',
    gender: {
      MALE: 'पुरुष/ MALE',
      FEMALE: 'महिला/ FEMALE',
      TRANSGENDER: 'ट्रांसजेंडर/ TRANSGENDER'
    }
  },
  english: {
    govtLocal: 'भारत सरकार',
    govtEn: 'Government of India',
    uidaiLocal: 'Unique Identification Authority of India',
    uidaiEn: 'Government of India',
    aadhaarWord: 'AADHAAR',
    dobLabel: 'DOB:',
    addrLocalLabel: 'Address:',
    addrEnLabel: 'Address:',
    disclaimerLocal: [
      'Aadhaar is proof of identity, not of citizenship',
      'or date of birth. It should be used with verification (online',
      'authentication, or scanning of QR code / offline XML).'
    ],
    disclaimerEn: [],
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

function drawGuillocheRosette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  petals: number,
  rings: number,
  strokeStyle: string
): void {
  ctx.save()
  ctx.strokeStyle = strokeStyle
  ctx.lineWidth = 1.0
  for (let r = 0; r < rings; r++) {
    const baseR = outerR * (0.35 + (r / rings) * 0.65)
    const amp = outerR * 0.14
    const phase = r * 0.18
    ctx.beginPath()
    for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.03) {
      const rad = baseR + Math.sin(a * petals + phase) * amp
      const px = cx + Math.cos(a) * rad
      const py = cy + Math.sin(a) * rad
      if (a === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.stroke()
  }
  ctx.restore()
}

function drawSecurityBackground(
  ctx: CanvasRenderingContext2D,
  isFront: boolean,
  showBorder: boolean,
  isChild?: boolean
): void {
  // Tricolor soft pastel wash: Peach-Saffron top -> Cream middle -> Mint-Green bottom
  const grad = ctx.createLinearGradient(0, 0, 0, CARD_H)
  if (isChild) {
    grad.addColorStop(0, '#dbeafe')
    grad.addColorStop(0.45, '#f8fafc')
    grad.addColorStop(1, '#dcfce7')
  } else {
    grad.addColorStop(0, '#f7d6b5')
    grad.addColorStop(0.28, '#fcf2e3')
    grad.addColorStop(0.62, '#f9fbf5')
    grad.addColorStop(1, '#cce7cf')
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  // Ornate Guilloche Rosettes matching reference
  if (isFront) {
    drawGuillocheRosette(ctx, 110, 45, 190, 14, 14, 'rgba(180, 110, 50, 0.14)')
    drawGuillocheRosette(ctx, 730, 385, 255, 16, 18, 'rgba(100, 116, 100, 0.16)')
  } else {
    drawGuillocheRosette(ctx, 900, 40, 190, 14, 14, 'rgba(180, 110, 50, 0.14)')
    drawGuillocheRosette(ctx, 210, 440, 255, 16, 18, 'rgba(100, 116, 100, 0.16)')
  }

  if (showBorder) {
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 2
    ctx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
  }
}

function drawAshokaEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = '#111827'
  ctx.fillStyle = '#111827'
  ctx.lineWidth = 2

  // Lion Capital silhouette crest
  ctx.beginPath()
  ctx.arc(0, -14, 14, Math.PI, 0)
  ctx.lineTo(18, 6)
  ctx.lineTo(-18, 6)
  ctx.closePath()
  ctx.fill()

  // Abacus & Wheel
  ctx.fillRect(-20, 7, 40, 5)
  ctx.beginPath()
  ctx.arc(0, 18, 7, 0, Math.PI * 2)
  ctx.stroke()

  ctx.font = 'bold 9px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('सत्यमेव जयते', 0, 34)
  ctx.restore()
}

function drawAadhaarSunLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  word: string
): void {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = '#ea580c'
  ctx.lineWidth = 3.2
  for (let r = 10; r <= 26; r += 6) {
    ctx.beginPath()
    ctx.arc(0, 2, r, Math.PI * 1.05, Math.PI * 1.95)
    ctx.stroke()
  }
  ctx.fillStyle = '#dc2626'
  ctx.beginPath()
  ctx.arc(0, 2, 4.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#dc2626'
  ctx.font = `900 15px ${INDIC_FONT}`
  ctx.textAlign = 'center'
  ctx.fillText(word, 0, 24)
  ctx.restore()
}

function drawBrushRibbonHeader(
  ctx: CanvasRenderingContext2D,
  topText: string,
  subText: string,
  aadhaarWord: string
): void {
  // Tapered Saffron Brush Ribbon
  ctx.save()
  ctx.fillStyle = '#e87722'
  ctx.beginPath()
  ctx.moveTo(232, 16)
  ctx.quadraticCurveTo(460, 12, 650, 20)
  ctx.quadraticCurveTo(500, 44, 224, 44)
  ctx.closePath()
  ctx.fill()

  // Tapered Green Brush Ribbon
  ctx.fillStyle = '#3b8c47'
  ctx.beginPath()
  ctx.moveTo(222, 49)
  ctx.quadraticCurveTo(490, 45, 760, 58)
  ctx.quadraticCurveTo(520, 82, 214, 78)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  ctx.fillStyle = '#0f172a'
  ctx.font = `bold 19px ${INDIC_FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(topText, 315, 31)

  ctx.font = `bold 18px ${INDIC_FONT}`
  ctx.fillText(subText, 285, 65)

  drawAshokaEmblem(ctx, 102, 50)
  drawAadhaarSunLogo(ctx, 886, 52, aadhaarWord)
}

function drawTaglineFooter(
  ctx: CanvasRenderingContext2D,
  lang: LangStrings,
  isChild?: boolean
): void {
  ctx.strokeStyle = isChild ? '#2563eb' : '#ef4444'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, CARD_H - 90)
  ctx.lineTo(CARD_W, CARD_H - 90)
  ctx.stroke()

  ctx.font = `900 38px ${INDIC_FONT}`
  ctx.textBaseline = 'middle'
  const wPre = ctx.measureText(lang.taglinePre).width
  const wMid = ctx.measureText(lang.taglineMid).width
  const wPost = ctx.measureText(lang.taglinePost).width
  const totalW = wPre + wMid + wPost
  let x = (CARD_W - totalW) / 2
  const y = CARD_H - 46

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

function drawBackFooterIcons(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = '#ef4444'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, CARD_H - 70)
  ctx.lineTo(CARD_W, CARD_H - 70)
  ctx.stroke()

  const y = CARD_H - 35
  ctx.fillStyle = '#0f172a'
  ctx.strokeStyle = '#0f172a'
  ctx.lineWidth = 2
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.font = `bold 20px ${INDIC_FONT}`

  // Phone Icon + 1947
  ctx.fillRect(82, y - 12, 34, 24)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(89, y - 6, 20, 12)
  ctx.fillStyle = '#0f172a'
  ctx.fillText('1947', 128, y)

  // Envelope Icon + help@uidai.gov.in
  ctx.strokeRect(410, y - 14, 42, 28)
  ctx.beginPath()
  ctx.moveTo(410, y - 14)
  ctx.lineTo(431, y + 2)
  ctx.lineTo(452, y - 14)
  ctx.stroke()
  ctx.fillText('help@uidai.gov.in', 464, y)

  // Globe Icon + www.uidai.gov.in
  ctx.beginPath()
  ctx.arc(766, y, 16, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(766, y, 8, 16, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(750, y)
  ctx.lineTo(782, y)
  ctx.stroke()
  ctx.fillText('www.uidai.gov.in', 792, y)
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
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
        fCtx.strokeStyle = '#94a3b8'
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
        bCtx.strokeStyle = '#94a3b8'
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
    drawSecurityBackground(fCtx, true, showBorder, isChild)
    drawBrushRibbonHeader(fCtx, lang.govtLocal, lang.govtEn, lang.aadhaarWord)

    // Vertical Issue Date strip on left edge
    const dateLabel = parsed.issueDate || '03/12/2026'
    fCtx.save()
    fCtx.translate(58, 255)
    fCtx.rotate(-Math.PI / 2)
    fCtx.fillStyle = '#0f172a'
    fCtx.font = `bold 15px ${INDIC_FONT}`
    fCtx.textAlign = 'center'
    fCtx.fillText(`Aadhaar no. issued: ${dateLabel}`, 0, 0)
    fCtx.restore()

    // Main Portrait Photo
    const photoX = 82
    const photoY = 114
    const photoW = 228
    const photoH = 286
    fCtx.drawImage(photoCanvas, photoX, photoY, photoW, photoH)

    // Top-right mini ghost photo + micro Aadhaar number
    const miniW = 58
    const miniH = 70
    const miniX = 860
    const miniY = 122
    fCtx.save()
    fCtx.filter = 'grayscale(100%) contrast(110%)'
    fCtx.drawImage(photoCanvas, miniX, miniY, miniW, miniH)
    fCtx.filter = 'none'
    fCtx.fillStyle = '#0f172a'
    fCtx.font = 'bold 9px monospace'
    fCtx.textAlign = 'center'
    fCtx.fillText(parsed.aadhaarNumber, miniX + miniW / 2, miniY + miniH + 10)
    fCtx.restore()

    // Demographic Text Block
    const textX = 336
    let textY = 126
    fCtx.textAlign = 'left'
    fCtx.textBaseline = 'top'
    fCtx.fillStyle = '#0f172a'

    if (parsed.nameLocal) {
      fCtx.font = `600 24px ${INDIC_FONT}`
      fCtx.fillText(parsed.nameLocal, textX, textY)
      textY += 36
    }

    if (parsed.nameEnglish) {
      fCtx.font = `600 23px ${INDIC_FONT}`
      fCtx.fillText(parsed.nameEnglish.toUpperCase(), textX, textY)
      textY += 36
    }

    if (parsed.dob) {
      fCtx.font = `600 22px ${INDIC_FONT}`
      fCtx.fillText(`${lang.dobLabel} ${parsed.dob}`, textX, textY)
      textY += 35
    }

    if (parsed.gender) {
      const genderText = lang.gender[parsed.gender] ?? parsed.gender
      fCtx.font = `600 22px ${INDIC_FONT}`
      fCtx.fillText(genderText, textX, textY)
      textY += 35
    }

    if (showMobile && parsed.mobile) {
      fCtx.font = `bold 21px ${INDIC_FONT}`
      fCtx.fillText(`Mobile No: ${parsed.mobile}`, textX, textY + 2)
    }

    // Two-language Red-Bordered UIDAI Disclaimer Box
    const boxX = 388
    const boxY = 338
    const boxW = 540
    const boxH = 148
    fCtx.strokeStyle = '#b91c1c'
    fCtx.lineWidth = 1.5
    fCtx.strokeRect(boxX, boxY, boxW, boxH)
    fCtx.fillStyle = '#0f172a'
    fCtx.textAlign = 'left'
    fCtx.textBaseline = 'top'
    let dy = boxY + 8
    fCtx.font = `600 15px ${INDIC_FONT}`
    for (const line of lang.disclaimerLocal) {
      fCtx.fillText(line, boxX + 8, dy)
      dy += 21
    }
    dy += 4
    fCtx.font = `bold 14px ${INDIC_FONT}`
    for (const line of lang.disclaimerEn) {
      fCtx.fillText(line, boxX + 8, dy)
      dy += 20
    }

    // Large 12-Digit Aadhaar Number
    fCtx.textAlign = 'center'
    fCtx.textBaseline = 'middle'
    fCtx.fillStyle = '#0f172a'
    fCtx.font = '900 42px "Segoe UI", monospace'
    fCtx.fillText(parsed.aadhaarNumber, 520, CARD_H - 116)

    drawTaglineFooter(fCtx, lang, isChild)
  }

  // --- RENDER BACK CARD ---
  const backCanvas = document.createElement('canvas')
  backCanvas.width = CARD_W
  backCanvas.height = CARD_H
  const bCtx = backCanvas.getContext('2d', { alpha: false })
  if (bCtx) {
    drawSecurityBackground(bCtx, false, showBorder, isChild)
    drawBrushRibbonHeader(bCtx, lang.uidaiLocal, lang.uidaiEn, lang.aadhaarWord)

    // Left vertical "Details as on" strip
    const dateLabel = parsed.issueDate || '03/12/2026'
    bCtx.save()
    bCtx.translate(46, 290)
    bCtx.rotate(-Math.PI / 2)
    bCtx.fillStyle = '#0f172a'
    bCtx.font = `bold 15px ${INDIC_FONT}`
    bCtx.textAlign = 'center'
    bCtx.fillText(`Details as on: ${dateLabel}`, 0, 0)
    bCtx.restore()

    // Address Block (Regional + English)
    bCtx.textAlign = 'left'
    bCtx.textBaseline = 'top'
    bCtx.fillStyle = '#0f172a'
    let addrY = 128

    if (parsed.addressLocal) {
      bCtx.font = `bold 19px ${INDIC_FONT}`
      bCtx.fillText(lang.addrLocalLabel, 74, addrY)
      addrY += 26
      bCtx.font = `500 18px ${INDIC_FONT}`
      wrapText(bCtx, parsed.addressLocal, 74, addrY, 515, 25, 4)
      addrY += 108
    }

    bCtx.font = `bold 19px ${INDIC_FONT}`
    bCtx.fillText(lang.addrEnLabel, 74, addrY)
    addrY += 26
    bCtx.font = `500 18px ${INDIC_FONT}`
    wrapText(
      bCtx,
      parsed.address || 'Address extracted from UIDAI e-Aadhaar',
      74,
      addrY,
      515,
      25,
      4
    )

    // High-Res QR Code with crisp white quiet zone
    const qrSize = 352
    const qrX = 622
    const qrY = 124
    bCtx.fillStyle = '#ffffff'
    bCtx.fillRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20)
    bCtx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize)

    // Aadhaar Number + Dotted Divider + VID
    bCtx.textAlign = 'center'
    bCtx.textBaseline = 'middle'
    bCtx.fillStyle = '#0f172a'
    bCtx.font = '900 40px "Segoe UI", monospace'
    bCtx.fillText(parsed.aadhaarNumber, CARD_W / 2, CARD_H - 122)

    bCtx.save()
    bCtx.strokeStyle = '#334155'
    bCtx.setLineDash([2, 3])
    bCtx.lineWidth = 1.5
    bCtx.beginPath()
    bCtx.moveTo(240, CARD_H - 96)
    bCtx.lineTo(776, CARD_H - 96)
    bCtx.stroke()
    bCtx.restore()

    if (parsed.vid) {
      bCtx.font = 'bold 22px "Segoe UI", monospace'
      bCtx.fillStyle = '#0f172a'
      bCtx.fillText(`VID : ${parsed.vid}`, CARD_W / 2, CARD_H - 80)
    }

    drawBackFooterIcons(bCtx)
  }

  return { frontCanvas, backCanvas }
}
