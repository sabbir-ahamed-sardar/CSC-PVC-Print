# Engineering Task Breakdown

## Step 0: Pre-Template Extraction Baseline
- [x] Verify clean git status and sync with `origin/main` (`sabbir-ahamed-sardar/CSC-PVC-Print`)

## Phase 1: Documentation Updates
- [x] Update `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, and `docs/TASK.md` for Structured Data Extraction + Color Aadhaar Template Rendering

## Phase 2: Extract & Replicate Exact Color Aadhaar Template & Data Parser
- [x] Inspect `Dizi Print Studio` source & AppData (`C:\Program Files\Dizi Print Studio`) for Color Aadhaar template layout, coordinates, `mobileNumberConfig`, and `taglineConfig`
- [x] Store Color Aadhaar template metadata in `src/renderer/src/assets/templates/color-aadhaar/metadata.json`
- [x] Upgrade `pdfLoader.ts` & `aadhaarParser.ts` with Y-sorted coordinate line grouping (`pdfLines`) to reliably extract Regional Name, English Name, DOB, Gender, Mobile No., Aadhaar Number, VID, Issue/Download Date, and Full Address
- [x] Upgrade `aadhaarRenderer.ts` with textured cream/ivory security guilloche background, tricolor header, Ashoka emblem, Aadhaar sun logo, vertical Issue/Download Date strip, and regional footer tagline (`আমার আধার, আমার পরিচয়` / Hindi / English)

## Phase 3: Interactive Controls, Light Mode & UI Polish
- [x] Add **`SHOW MOBILE` toggle** and **`LANGUAGE` selector** (`Bengali`, `English`, `Hindi`) above the Front/Back preview cards when Color Aadhaar is active
- [x] Verify Light Mode across all drawers, modals, and Alignment Engine inputs (zero dark patches or overlapping labels)
- [x] Verify Splash Screen (`CSC PVC PRINT STUDIO` / `Offline Card & Photo Print Studio` / `Developed by Sabbir Ahamed Sardar`)

## Phase 4: Verification & Final GitHub Push
- [x] Run `npm run typecheck` and `npm run build` with zero errors
- [x] Update `/docs/TASK.md` and push final commit to `origin/main`
