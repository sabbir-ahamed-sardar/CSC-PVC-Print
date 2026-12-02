# Engineering Task Breakdown

## Step 0: Initial GitHub Sync
- [x] Initialize git repository and link `origin` to `sabbir-ahamed-sardar/CSC-PVC-Print`
- [x] Stage, commit, and push baseline state (`chore: initial baseline sync`)

## Phase 1: Documentation & Specifications
- [x] Create `docs/REQUIREMENTS.md`
- [x] Create `docs/CONTEXT.md`
- [x] Create `docs/ARCHITECTURE.md`
- [x] Create `docs/DESIGN_SYSTEM.md`
- [x] Create `docs/TASK.md`
- [x] Create `docs/REMINDER.md`
- [x] Create `docs/SETUP.md`

## Phase 2: Deep Reverse Engineering & Codebase Audit
- [x] Inspect reference software (`Dizi Print Studio` parameters) & existing codebase (`builtinTemplates.ts`, `builtinPrinters.ts`, `cardProcessor.ts`, `pdfLoader.ts`)
- [x] Verify Auto-Crop bounding boxes for 55+ card templates (Ayushman 1/2 pages, Aadhaar, Child Aadhaar, Voter ID, Ration Card, PAN)
- [x] Verify encrypted PDF password decryption, rotation, Sheet Manager, and `.zip`/`.json` Backup/Restore
- [x] Audit sidebar modules and bindings; identify missing or cluttered controls

## Phase 3: Modular UI/UX Overhaul & Advanced Print Engine
- [x] **Dual Theme System:** Implement Dark / Light mode CSS variables, Tailwind theme support, and persistent theme toggle in `TopBar`
- [x] **Top Header Bar:** Add active Selection Info Pill (`Template + Paper Profile + Print Side`), Theme Toggle, Backup & Restore, Sheet Manager badge, and `PRINT` CTA
- [x] **Left Panel Refactor:** Segmented `Layout Mode` / `Photo Print` / `Manual Crop` tabs, compact search, filter pills (`All`, `Official`, `Favorites`, `Custom`), and `+ New Template` modal
- [x] **Center Canvas Workspace:** Separated `Front Side` and `Back Side` cards with individual quick-action toolbars (`Rotate`, `Re-Crop`, `Reset`, `Enhance`) and status indicators
- [x] **Collapsible Right Inspector Drawer:** Move `Card Enhancements` (Brightness, Contrast, Saturation, Temperature, Sharpness/Denoise, Text Boldness) into a clean collapsible right-hand drawer
- [x] **Advanced Print Preview & Calibration Studio:**
  - [x] Live Selection Summary Banner (Template, Printer/Media Profile, Paper Dimensions in mm, DPI, Orientation, Color/Tonal Mode, Print Side)
  - [x] Precision `X / Y Offset` `0.1 mm` micro-stepper + numeric input
  - [x] `Card Zoom (%)`, `Extra Bleed (mm)`, `Safe Margin Guides` toggle, `Mirror / Flip` toggle
  - [x] Independent `Shadows`, `Highlights`, `Midtones`, and `Text Sharpness` sliders with real-time preview & `Reset All`
  - [x] **Printer Preset Manager:** Save/load/delete custom per-printer calibration presets locally
  - [x] **Print Side & Duplex Modes:** `Both Sides (Separate Pages)`, `Front Only`, `Back Only`, `2-Up / Multi-Card Sheet`, and direct `Print Now`

## Phase 4: Verification & Final GitHub Push
- [x] Run `npm run typecheck` and `npm run build` with zero errors
- [x] Verify all `/docs/*.md` files reflect final implementation
- [x] Commit and push final changes to `origin/main`
