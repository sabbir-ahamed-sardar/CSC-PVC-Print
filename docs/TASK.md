# Engineering Task Breakdown

## Step 0: Pre-Template Extraction Baseline
- [x] Verify clean git status and sync with `origin/main` (`sabbir-ahamed-sardar/CSC-PVC-Print`)

## Phase 1: Documentation Updates
- [x] Update `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, and `docs/TASK.md` for Structured Data Extraction + Color Aadhaar Template Rendering

## Phase 2: Extract & Replicate Exact Color Aadhaar Template & Data Parser
- [x] Inspect `Dizi Print Studio` source & AppData (`C:\Program Files\Dizi Print Studio` / `%APPDATA%\dizi-print-studio`) for Color Aadhaar template layout, coordinates, `mobileNumberConfig`, and `taglineConfig`
- [x] Build `src/renderer/src/engine/aadhaarParser.ts` to extract Portrait Photo, QR Code, Name (Regional + English), DOB, Gender, Mobile No., Aadhaar Number, VID, and Address from unlocked e-Aadhaar PDFs
- [x] Build `src/renderer/src/engine/aadhaarRenderer.ts` to render authentic 300+ DPI Color Aadhaar Front & Back cards (tricolor header, Ashoka emblem, security guilloche pattern, `"আমার আধার, আমার পরিচয়"` / Hindi / English footer)

## Phase 3: Interactive Controls, Light Mode & UI Polish
- [x] Add **`SHOW MOBILE` toggle** and **`LANGUAGE` selector** (`Bengali`, `English`, `Hindi`) above the Front/Back preview cards when Color Aadhaar is active
- [x] Verify Light Mode across all drawers, modals, and Alignment Engine inputs (zero dark patches or overlapping labels)
- [x] Verify Splash Screen (`CSC PVC PRINT STUDIO` / `Offline Card & Photo Print Studio` / `Developed by Sabbir Ahamed Sardar`)

## Phase 4: Verification & Final GitHub Push
- [x] Run `npm run typecheck` and `npm run build` with zero errors
- [x] Update `/docs/TASK.md` and push final commit to `origin/main`
