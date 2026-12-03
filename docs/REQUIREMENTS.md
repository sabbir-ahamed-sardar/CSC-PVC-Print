# Functional & Non-Functional Requirements

## 1. Overview
**CSC PVC Print Studio** is a 100% offline-capable desktop application for Common Service Centres (CSCs), cyber cafes, and digital photo studios to crop, enhance, calibrate, and print government ID cards, PVC cards, and passport/stamp photos.

---

## 2. Functional Requirements

### FR-1: 100% Offline Document & Image Ingestion + Splash Screen
- Display a frameless, transparent **Branded Splash Screen** (`CSC PVC PRINT STUDIO` / `Offline Card & Photo Print Studio` / `Developed by Sabbir Ahamed Sardar`) on launch while the main window hydrates, respecting the active Light/Dark theme and closing smoothly on `ready-to-show`.
- Support drag-and-drop and file picker ingestion for **PDF** (`.pdf`) and raster images (`.png`, `.jpg`, `.jpeg`, `.webp`, `.bmp`).
- Process all PDFs locally using an offline bundled `pdf.worker.min.mjs` via `pdfjs-dist` without any external CDN or network requests.
- Detect password-protected/encrypted PDFs (e.g., e-Aadhaar, PAN, Voter PDFs) and prompt the operator with an offline **Password Modal** (`PasswordModal`), supporting retries on incorrect passwords.
- Render multi-page PDFs into high-DPI source canvases (Front / Back page separation or single-page stitch).

### FR-2: Auto-Crop Card Templates & Custom Template Builder
- Provide **55+ built-in official card templates** across categories:
  - **Color Aadhaar** & Child Color Aadhaar: extract the holder's photo, QR code, and demographic fields (Name in local language & English, DOB, Gender, Mobile No., Aadhaar Number, VID, Full Address, Issue/Download Date) from unlocked e-Aadhaar PDFs using coordinate-grouped Unicode-safe text reconstruction (preserving Bengali/Hindi conjuncts `যুক্তাক্ষর` & matras) and render them onto the 300+ DPI Color Aadhaar Front & Back templates (textured golden-cream guilloche background, ornate border, tricolor header, Ashoka emblem, UIDAI disclaimer, regional footer banner `"আমার আধার, আমার পরিচয়"` / `"मेरा आधार, मेरी पहचान"` / `"My Aadhaar, My Identity"`), with interactive **`BRIGHTNESS`**, **`BORDER (ON/OFF)`**, **`SHOW MOBILE`**, **`LANGUAGE`**, and **`SIZE/ZOOM`** controls.
  - Health / Ayushman Bharat (1-page & 2-page layouts, PMJAY, ABHA)
  - PAN Card (NSDL, UTIITSL, e-PAN)
  - Voter ID (EPIC, e-EPIC)
  - Ration Card, Driving License, Vehicle RC, Labour/Agri (e-Shram, PM-KISAN), and Identity/Custom cards.
- Support **relative normalized bounding boxes** (`RelativeBox`: `rx`, `ry`, `rw`, `rh`) and pixel reference boxes (`PixelBox`) with per-side rotation (`0°`, `90°`, `180°`, `270°`).
- Provide a **Custom Template Builder** (`+ New Template`) and **Manual Re-Crop** modal (`CropEditorModal`) allowing operators to draw/adjust front and back crop rectangles on any reference document, save to local storage, edit, duplicate, or delete.
- Support **Search**, **Category/Tab Filters** (`All`, `Official`, `Favorites`, `Custom`), and one-click favorite toggling.

### FR-3: Three Studio Operating Modes
- **Layout Mode:** Automated dual-side (Front & Back) ID card extraction using selected template coordinates.
- **Photo Print Mode:** Passport, Stamp, Visa, and custom millimeter-dimension photo sheet generation with configurable copy counts and grid tiling.
- **Manual Crop Mode:** Freeform/guided manual selection for non-standard documents or custom IDs.

### FR-4: Non-Destructive Image Enhancements
- Real-time canvas processing pipeline (`cardProcessor.ts`) supporting:
  - Brightness (`50–150%`), Contrast (`50–150%`), Saturation (`0–200%`), Color Temperature (`-100..+100`), Sharpness / Denoise (`-100..+100`), and Text Boldness (`none`, `normal`, `bold`, `extra`).
  - Tonal Levels: Shadows (`blk`: `0..127`), Highlights (`wht`: `128..255`), Midtones (`gam`: `0.1..3.0`).
- Per-side quick actions: Rotate (`90°`), Re-Crop, Reset, and Enhance.

### FR-5: Multi-Printer & Media Support
- Built-in support for:
  - **PVC NTR / Inkjet Tray Profiles:** Epson L805 / L8050 / L810 / L850 PVC Tray, Canon G-Series / TS-Series PVC Tray, Generic 2-Card PVC Tray.
  - **Standard Paper Profiles:** A4 PVC Sheet (Dragon Sheet / Inkjet PVC), 4x6 Photo Paper, A4 Photo/Plain Paper, CR80 Direct Card.
- Support saving **Custom Printer Calibration Presets** locally so operators can store distinct `X/Y` offsets and bleed settings per printer/tray.

### FR-6: Advanced Print Preview & Calibration Studio
- Live Selection Summary Banner showing active Template, Printer/Media Profile, Paper Dimensions (mm), Orientation, Color/Tonal state, and Print Side.
- Precision micro-calibration:
  - `X / Y Offset` (`0.1 mm` step + numeric input)
  - `Card Zoom (%)` (`80%–120%`)
  - `Extra Bleed (mm)` (`0.0–5.0 mm`)
  - `Top Margin`, `Horizontal Gap`, `Vertical Gap` (where supported by profile)
  - `Safe Margin / Cut Guides` toggle
  - `Mirror / Flip` toggle (critical for PVC thermal/inkjet transfer sheets)
- Print Side & Duplex Modes: `Both Sides (Separate Pages)`, `Front Only`, `Back Only`, and **2-Up / Multi-Card Sheet Queue** (`SheetManagerDrawer`).
- Direct OS printer enumeration (`webContents.getPrintersAsync()`) and native print execution (`webContents.print()`).

### FR-7: Offline Backup & Restore
- Export user templates, favorite IDs, custom printer profiles, and calibration settings to `.zip` (with `studio-backup.json` + `README.txt`) or `.json`.
- Import and restore from `.zip` or `.json` backup bundles with schema validation.

---

## 3. Non-Functional Requirements
- **NFR-1 (Offline Reliability):** Zero runtime network calls; 100% functional without internet access.
- **NFR-2 (Physical Print Accuracy):** Exact millimeter-to-pixel DPI scaling (`1 mm = 96 / 25.4 px` CSS print standard at `scaleFactor: 100`, `margins: none`) so CR80 cards (`85.6 × 53.98 mm`) print true-to-size.
- **NFR-3 (Dual-Theme Ergonomics):** Instant Dark Mode (low-glare) and Light Mode (high-legibility for bright shop lighting) with persisted preference.
- **NFR-4 (Clean Modular UI):** Non-overlapping, compact panels with collapsible Image Enhancements drawer to maximize canvas workspace on `1100×720+` displays.
- **NFR-5 (Process Security):** Electron `contextIsolation: true`, `nodeIntegration: false`, and strict IPC surface via `contextBridge`.
