import type { AadhaarParsedData } from '@shared/types'

/**
 * Parses demographic fields from an unlocked UIDAI e-Aadhaar PDF text layer.
 */
export function parseAadhaarText(rawText: string): AadhaarParsedData {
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
    text.match(/(?:DOB|Date of Birth|জন্ম তারিখ|जन्म तिथि)\s*[:/-]?\s*(\d{2}\/\d{2}\/\d{4}|\d{4})/i) ??
    text.match(/\b(\d{2}\/\d{2}\/\d{4})\b/)
  const dob = dobMatch ? dobMatch[1] : ''

  // 4. Gender
  let gender = ''
  if (/\bFEMALE\b/i.test(text)) gender = 'FEMALE'
  else if (/\bMALE\b/i.test(text)) gender = 'MALE'
  else if (/\bTRANSGENDER\b/i.test(text)) gender = 'TRANSGENDER'

  // 5. Mobile Number (10 digits starting with 6-9, often near Mobile or in To block)
  const mobileExplicit = text.match(
    /(?:Mobile|Mob|মোবাইল|मोबाइल)\s*(?:No\.?|Number)?\s*[:/-]?\s*([6-9]\d{9})\b/i
  )
  const mobileFallback = text.match(/\b([6-9]\d{9})\b/)
  const mobile = mobileExplicit?.[1] ?? mobileFallback?.[1] ?? ''

  // 6. Issue Date
  const issueMatch = text.match(/(?:Issue Date|Download Date)\s*[:/-]?\s*(\d{2}\/\d{2}\/\d{4})/i)
  const issueDate = issueMatch ? issueMatch[1] : ''

  // 7. Name (English + Local) — look before DOB or after "To"
  let nameEnglish = ''
  let nameLocal = ''
  if (dob) {
    const dobIdx = text.indexOf(dob)
    const beforeDob = text.slice(Math.max(0, dobIdx - 180), dobIdx)
    const cleanTokens = beforeDob
      .replace(/DOB|Date of Birth|জন্ম তারিখ|जन्म तिथि|[:/-]/gi, ' ')
      .trim()
    // Extract last English capitalized name phrase (2-4 words)
    const engMatches = cleanTokens.match(/([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+){0,3})\s*$/)
    if (engMatches) {
      nameEnglish = engMatches[1].trim()
      const beforeEng = cleanTokens.slice(0, engMatches.index).trim()
      // Extract non-ASCII local script name immediately preceding English name
      const localMatch = beforeEng.match(/([^\x00-\x7F]+(?:\s+[^\x00-\x7F]+){0,3})\s*$/)
      if (localMatch) {
        nameLocal = localMatch[1].trim()
      }
    }
  }

  // Fallback English name from "To <Name>" block if not found above DOB
  if (!nameEnglish) {
    const toMatch = text.match(/\bTo\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+){1,3})/)
    if (toMatch) {
      nameEnglish = toMatch[1].trim()
    }
  }

  // 8. Address — look for "Address:" or S/O, D/O, W/O, C/O up to 6-digit PIN code
  let address = ''
  const addrMatch =
    text.match(
      /(?:Address|ঠিকানা|पता)\s*:?\s*([\s\S]{15,240}?\b\d{6}\b)/i
    ) ??
    text.match(
      /\b((?:S\/O|D\/O|W\/O|C\/O)\s*[:.]?\s*[A-Za-z0-9,.\s/-]{10,220}?\b\d{6}\b)/i
    )
  if (addrMatch) {
    address = addrMatch[1]
      .replace(/\s+/g, ' ')
      .replace(/\s*,\s*/g, ', ')
      .trim()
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
    issueDate
  }
}
