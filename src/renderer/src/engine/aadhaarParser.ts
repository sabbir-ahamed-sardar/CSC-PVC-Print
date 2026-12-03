import type { AadhaarParsedData } from '@shared/types'
import type { PdfTextLine } from '@renderer/engine/pdfLoader'

const NOISE_RE =
  /^(?:to|government of india|unique identification|authority of india|aadhaar|enrolment|enrollment|download date|issue date|your aadhaar|vid|male|female|transgender|dob|date of birth|address|भारत सरकार|ভারত সরকার|आधार|আধার)/i

function isLikelyEnglishName(line: string): boolean {
  const s = line.trim()
  if (s.length < 3 || s.length > 55) return false
  if (NOISE_RE.test(s)) return false
  if (/\d/.test(s)) return false
  if (/^(?:s\/o|d\/o|w\/o|c\/o)[:.\s]/i.test(s)) return false
  // Must contain mostly ASCII letters and spaces
  return /^[A-Za-z][A-Za-z.\s']{1,53}$/.test(s)
}

function isLikelyLocalName(line: string): boolean {
  const s = line.trim()
  if (s.length < 2 || s.length > 60) return false
  if (NOISE_RE.test(s)) return false
  if (/\d{3,}/.test(s)) return false
  // Must contain non-ASCII script characters (Bengali, Devanagari, etc.)
  return /[^\x00-\x7F]/.test(s) && !/[A-Za-z]{4,}/.test(s)
}

/**
 * Parses demographic fields from an unlocked UIDAI e-Aadhaar PDF
 * using Y-sorted coordinate lines (`pdfLines`) with regex fallback.
 */
export function parseAadhaarText(
  rawText: string,
  pdfLines: PdfTextLine[] = []
): AadhaarParsedData {
  const empty: AadhaarParsedData = {
    hasStructuredText: false,
    aadhaarNumber: '',
    vid: '',
    nameEnglish: '',
    nameLocal: '',
    dob: '',
    gender: '',
    mobile: '',
    address: '',
    issueDate: ''
  }

  if (!rawText || rawText.trim().length < 20) {
    return empty
  }

  const text = rawText.replace(/\s+/g, ' ').trim()

  // 1. Aadhaar Number (12 digits, usually grouped 4-4-4)
  const aadhaarMatch = text.match(/\b(\d{4}\s\d{4}\s\d{4})\b/)
  const aadhaarNumber = aadhaarMatch ? aadhaarMatch[1] : ''

  // 2. VID (16 digits)
  const vidMatch = text.match(/VID\s*:?\s*(\d{4}\s?\d{4}\s?\d{4}\s?\d{4})/i)
  const vid = vidMatch
    ? vidMatch[1].replace(/\s+/g, '').replace(/(\d{4})(?=\d)/g, '$1 ')
    : ''

  // 3. DOB / Year of Birth
  const dobMatch =
    text.match(
      /(?:DOB|Date of Birth|জন্ম তারিখ|जन्म तिथि)\s*[:/-]?\s*(\d{2}\/\d{2}\/\d{4}|\d{4})/i
    ) ?? text.match(/\b(\d{2}\/\d{2}\/\d{4})\b/)
  const dob = dobMatch ? dobMatch[1] : ''

  // 4. Gender
  let gender = ''
  if (/\bFEMALE\b/i.test(text)) gender = 'FEMALE'
  else if (/\bMALE\b/i.test(text)) gender = 'MALE'
  else if (/\bTRANSGENDER\b/i.test(text)) gender = 'TRANSGENDER'

  // 5. Mobile Number (10 digits starting with 6-9)
  const mobileExplicit = text.match(
    /(?:Mobile|Mob|মোবাইল|मोबाइल)\s*(?:No\.?|Number)?\s*[:/-]?\s*([6-9]\d{9})\b/i
  )
  const mobileFallback = text.match(/\b([6-9]\d{9})\b/)
  const mobile = mobileExplicit?.[1] ?? mobileFallback?.[1] ?? ''

  // 6. Issue Date / Download Date
  const issueMatch = text.match(
    /(?:Issue Date|Download Date)\s*[:/-]?\s*(\d{2}\/\d{2}\/\d{4})/i
  )
  const issueDate = issueMatch ? issueMatch[1] : ''

  // 7. Coordinate-aware Name & Address extraction from pdfLines
  let nameEnglish = ''
  let nameLocal = ''
  let address = ''
  let addressLocal = ''

  if (pdfLines.length > 0) {
    // 7a. Front-card left-half lines (bottom ~35% of page)
    const frontLeftLines = pdfLines.filter(
      (l) => l.x < l.pageW * 0.52 && l.y < l.pageH * 0.36
    )
    const dobLineIdx = frontLeftLines.findIndex((l) =>
      /(?:DOB|Date of Birth|জন্ম তারিখ|जन्म तिथि|\d{2}\/\d{2}\/\d{4})/i.test(l.text)
    )
    if (dobLineIdx > 0) {
      for (let i = dobLineIdx - 1; i >= Math.max(0, dobLineIdx - 4); i--) {
        const candidate = frontLeftLines[i].text.trim()
        if (!nameEnglish && isLikelyEnglishName(candidate)) {
          nameEnglish = candidate
        } else if (!nameLocal && isLikelyLocalName(candidate)) {
          nameLocal = candidate
        }
      }
    }

    // 7b. Top-left "To" block fallback for Name & Address
    const topLeftLines = pdfLines.filter(
      (l) => l.x < l.pageW * 0.55 && l.y >= l.pageH * 0.42
    )
    const toIdx = topLeftLines.findIndex((l) => /^to$/i.test(l.text.trim()))
    if (toIdx !== -1) {
      for (let i = toIdx + 1; i < Math.min(topLeftLines.length, toIdx + 5); i++) {
        const candidate = topLeftLines[i].text.trim()
        if (/^(?:s\/o|d\/o|w\/o|c\/o)/i.test(candidate)) break
        if (!nameLocal && isLikelyLocalName(candidate)) nameLocal = candidate
        else if (!nameEnglish && isLikelyEnglishName(candidate)) nameEnglish = candidate
      }
    }

    // 7c. Back-card right-half Address block (both Local & English)
    const backRightLines = pdfLines.filter(
      (l) => l.x >= l.pageW * 0.48 && l.y < l.pageH * 0.36
    )
    const localAddrIdx = backRightLines.findIndex((l) =>
      /(?:ঠিকানা|पता)\s*:/i.test(l.text)
    )
    const engAddrIdx = backRightLines.findIndex((l) => /\bAddress\s*:/i.test(l.text))

    const collectAddress = (startIdx: number, stopAtEng: boolean): string => {
      if (startIdx === -1) return ''
      const collected: string[] = []
      for (let i = startIdx; i < backRightLines.length; i++) {
        if (stopAtEng && i > startIdx && /\bAddress\s*:/i.test(backRightLines[i].text)) {
          break
        }
        const lineText = backRightLines[i].text
          .replace(/(?:Address|ঠিকানা|पता)\s*:\s*/gi, '')
          .trim()
        if (!lineText) continue
        if (/\b\d{4}\s\d{4}\s\d{4}\b/.test(lineText) || /^VID\b/i.test(lineText)) break
        collected.push(lineText)
        if (/(?:\b\d{6}\b|[০-৯]{6}|[०-९]{6})/.test(lineText)) break
      }
      return collected.join(', ').replace(/,\s*,/g, ', ').trim()
    }

    if (localAddrIdx !== -1 && localAddrIdx !== engAddrIdx) {
      addressLocal = collectAddress(localAddrIdx, true)
    }
    if (engAddrIdx !== -1) {
      address = collectAddress(engAddrIdx, false)
    } else if (localAddrIdx !== -1) {
      address = collectAddress(localAddrIdx, false)
    }
  }

  // Regex fallbacks if coordinate parsing missed anything
  if (!nameEnglish && dob) {
    const dobIdx = text.indexOf(dob)
    const beforeDob = text.slice(Math.max(0, dobIdx - 180), dobIdx)
    const cleanTokens = beforeDob
      .replace(/DOB|Date of Birth|জন্ম তারিখ|जन्म तिथि|[:/-]/gi, ' ')
      .trim()
    const engMatches = cleanTokens.match(
      /([A-Z][a-zA-Z.]+(?:\s+[A-Z][a-zA-Z.]+){0,3})\s*$/
    )
    if (engMatches && !NOISE_RE.test(engMatches[1])) {
      nameEnglish = engMatches[1].trim()
    }
  }

  if (!address) {
    const addrMatch =
      text.match(/(?:Address|ঠিকানা|पता)\s*:?\s*([\s\S]{15,240}?\b\d{6}\b)/i) ??
      text.match(
        /\b((?:S\/O|D\/O|W\/O|C\/O)\s*[:.]?\s*[A-Za-z0-9,.\s/-]{10,220}?\b\d{6}\b)/i
      )
    if (addrMatch) {
      address = addrMatch[1]
        .replace(/\s+/g, ' ')
        .replace(/\s*,\s*/g, ', ')
        .trim()
    }
  }

  const hasStructuredText = Boolean(aadhaarNumber && (nameEnglish || dob || address))

  return {
    hasStructuredText,
    aadhaarNumber,
    vid,
    nameEnglish,
    nameLocal,
    dob,
    gender,
    mobile,
    address,
    addressLocal,
    issueDate
  }
}
