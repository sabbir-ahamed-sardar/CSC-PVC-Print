# Engineering Task Breakdown

## Step 0: Pre-Upgrade Baseline Sync
- [x] Verify clean git status and sync with `origin/main` (`sabbir-ahamed-sardar/CSC-PVC-Print`)

## Phase 1: Documentation Updates
- [x] Update `docs/REQUIREMENTS.md`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`, `docs/REMINDER.md`, and `docs/TASK.md`

## Phase 2: Deep Source Reverse Engineering (`C:\Program Files\Dizi Print Studio`)
- [x] Extract & analyze `Dizi Print Studio` source files (`app.asar` -> `dist/web/assets/index-DF_O3QlO.js`)
- [x] Audit **Color Aadhaar** (and standard/child Aadhaar) auto-detection, bounding boxes, page coordinates, and Front/Back split logic
- [x] Cross-check 55+ card templates & sidebar modules against current codebase
- [x] Summarize audit findings before code changes

## Phase 3: UI/UX Overhaul, Splash Screen & Theme Consistency Fixes
- [x] **Branded Splash Screen:** Frameless, transparent, alwaysOnTop Electron splash window with `CSC PVC PRINT STUDIO`, `Offline Card & Photo Print Studio`, `Developed by Sabbir Ahamed Sardar`, loading bar, and Light/Dark theme support
- [x] **Color Aadhaar Auto-Detection & Crop Fix:** Fix 2-page Aadhaar PDF stitching bug in `pdfLoader.ts`, add auto-detection & template auto-selection in `App.tsx`, and add `photoZone` skin-tone preservation for Aadhaar templates in `builtinTemplates.ts`
- [x] **Complete Light Mode Consistency Fix:** Remove all hardcoded dark backgrounds from `SheetManagerDrawer.tsx`, `PasswordModal.tsx`, `CropEditorModal.tsx`, `main.css` (`color-scheme` & scrollbars), and `PrintPreviewModal.tsx`
- [x] **Modular Layout & Print Calibration:** Separated panels, collapsible Enhancements drawer, active Selection Info Banner, and 0.1mm calibration studio

## Phase 4: Verification & Final GitHub Push
- [x] Run `npm run typecheck` and `npm run build` with zero errors
- [x] Update `/docs/TASK.md` and push final commit to `origin/main`
