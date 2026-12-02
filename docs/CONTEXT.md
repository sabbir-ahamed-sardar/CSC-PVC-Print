# Project Context & Philosophy

## 1. Background
Common Service Centres (CSCs), Jan Seva Kendras, and local digital photo studios in India process high volumes of government-issued identity documents daily—such as **Aadhaar**, **Ayushman Bharat (PMJAY)**, **PAN**, **Voter EPIC**, **Ration Cards**, **e-Shram**, and **Driving Licenses**—alongside passport/stamp photo sheets.

Historically, operators relied on manual Photoshop actions or online web tools that:
1. Upload sensitive citizen PII (Aadhaar/PAN PDFs) to third-party servers.
2. Require internet connectivity and slow manual cropping.
3. Suffer from alignment drift on Epson/Canon PVC card trays and A4 Dragon sheets.

## 2. Offline-First Architecture Philosophy
**CSC PVC Print Studio** is designed from the ground up as a **zero-cloud, privacy-first desktop studio**:
- **Local-Only Processing:** Every PDF decryption, page rasterization, bounding-box crop, tonal adjustment, and print sheet composition runs locally in Electron's Chromium renderer and Node main process.
- **Deterministic Local Persistence:** All custom templates, favorites, theme preferences, and printer calibration presets are stored in Electron's `app.getPath('userData')` (`studio-data.json`) and can be backed up/restored via `.zip` or `.json`.
- **No External Dependencies:** Bundled `pdf.worker.min.mjs` and local SVG/Canvas rendering ensure the app works identically in remote areas with zero internet.

## 3. Target Operator Workflow (CSC / Digital Studio)
1. **Select Mode & Template:** Operator chooses `Layout Mode` (and picks e.g. *Ayushman 1-Page* or *Aadhaar Color*), `Photo Print`, or `Manual Crop`.
2. **Load Citizen Document:** Drag-and-drop PDF or image; enter PDF password if encrypted.
3. **Auto-Crop & Inspect:** Studio automatically extracts Front and Back sides on a spacious dual-card canvas. Operator can rotate, re-crop, or open the collapsible **Image Enhancements** drawer for brightness/contrast/sharpness/text-boldness.
4. **Queue or Print Immediately:** Either add the card to the **Sheet Manager** (to batch multiple citizens onto one A4 PVC sheet) or click **PRINT** to open the **Print Preview & Calibration Studio**.
5. **Calibrate & Print:** Select printer profile (e.g., *Epson L805 PVC Tray* or *A4 Dragon Sheet*), apply saved X/Y micro-offsets, toggle Mirror/Cut Guides, and execute print.
