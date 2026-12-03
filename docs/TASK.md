# Engineering Task Breakdown

## Step 0: Pre-Fix Baseline Sync
- [x] Verify clean git status and sync with `origin/main` (`sabbir-ahamed-sardar/CSC-PVC-Print`)

## Phase 1: Documentation Updates
- [x] Update `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, and `docs/TASK.md` for Color Aadhaar visual assets & Bengali Unicode shaping

## Phase 2: Deep Source Extraction & Bengali Unicode Fix
- [x] Fix PDF text-layer glyph merging in `pdfLoader.ts` (`gap > 2.2pt` horizontal threshold + Indic NFC normalization) so Bengali conjuncts (`যুক্তাক্ষর`) and matras never split with spaces
- [x] Upgrade `aadhaarParser.ts` to extract Regional Name, English Bold Uppercase Name, DOB, Gender, Mobile, Aadhaar Number, VID, Issue/Download Date, and Regional + English Address
- [x] Upgrade `aadhaarRenderer.ts` with textured golden-cream guilloche security background, ornate double border (`BORDER` toggle), tricolor header, Ashoka emblem, UIDAI disclaimer box, vertical Download/Issue Date strip, and HarfBuzz-shaped Indic font stack (`Nirmala UI`, `Noto Sans Bengali`)

## Phase 3: Toolbar Controls, Splash Screen & Light Mode
- [x] Add **`BRIGHTNESS` slider**, **`BORDER (ON/OFF)`**, **`SHOW MOBILE` checkbox**, **`LANGUAGE` selector**, and **`SIZE / ZOOM` stepper** above Front/Back preview cards
- [x] Verify Light Mode across all drawers, modals, and Alignment Engine inputs (zero dark patches or overlapping labels)
- [x] Verify Splash Screen (`CSC PVC PRINT STUDIO` / `Offline Card & Photo Print Studio` / `Developed by Sabbir Ahamed Sardar`)

## Phase 4: Verification & Final GitHub Push
- [x] Run `npm run typecheck` and `npm run build` with zero errors
- [x] Push final commit to `origin/main`
