# System Architecture

## 1. Technology Stack
- **Shell & Runtime:** Electron (`^44.7.2`) + `electron-vite` (`^6.0.0`)
- **Frontend:** React (`^19.3.0`), TypeScript (`^7.0.2`), Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Offline PDF Engine:** `pdfjs-dist` (`^6.5.438`) with locally bundled `resources/pdf.worker.min.mjs`
- **Archive & Backup:** `jszip` (`^3.10.2`)
- **Packaging:** `electron-builder` (`^26.15.3`)

## 2. Process Boundaries & IPC Bridge
The application follows Electron's secure multi-process architecture:

```
┌──────────────────────────────────────────────────────────┐
│ Renderer Process (src/renderer/src)                      │
│  React 19 + Canvas Processing + PDF.js + Print Preview   │
└───────────────────────────┬──────────────────────────────┘
                            │ window.studioAPI (contextBridge)
┌───────────────────────────▼──────────────────────────────┐
│ Preload Script (src/preload/index.ts)                    │
│  contextIsolation: true, nodeIntegration: false          │
└───────────────────────────┬──────────────────────────────┘
                            │ ipcMain.handle(...)
┌───────────────────────────▼──────────────────────────────┐
│ Main Process (src/main/index.ts, src/main/storage.ts)    │
│  - userData/studio-data.json persistence                 │
│  - Native Save/Open dialogs (.zip / .json backup)        │
│  - Offline pdf.worker.min.mjs file reader                │
│  - System printer enumeration & webContents.print()      │
└──────────────────────────────────────────────────────────┘
```

### Main Process Windows (`src/main/index.ts`)
- **Splash Screen (`splashWindow`):** Frameless (`frame: false`), transparent (`transparent: true`), `alwaysOnTop: true` window displaying `CSC PVC PRINT STUDIO`, `Offline Card & Photo Print Studio`, and `Developed by Sabbir Ahamed Sardar` in the persisted Light/Dark theme until `mainWindow` emits `ready-to-show`.
- **Main Studio Window (`mainWindow`):** `1400×880` (`minWidth: 1100`, `minHeight: 720`) with `contextIsolation: true`, `nodeIntegration: false`.

### Exposed `window.studioAPI` Channels
| Method | IPC Channel | Purpose |
|---|---|---|
| `loadState()` | `storage:loadState` | Reads & merges `studio-data.json` with defaults |
| `saveState(state)` | `storage:saveState` | Persists `StudioPersistedState` to `userData` |
| `getDataPath()` | `storage:getDataPath` | Returns `app.getPath('userData')` |
| `exportBackup(state)` | `backup:export` | Opens Save Dialog, writes `.zip` or `.json` |
| `importBackup()` | `backup:import` | Opens Open Dialog, parses `.zip` or `.json` |
| `getPrinters()` | `print:getPrinters` | Calls `win.webContents.getPrintersAsync()` |
| `printPage(options)` | `print:execute` | Calls `win.webContents.print()` with `marginType: 'none'`, `scaleFactor: 100` |
| `readPdfWorker()` | `pdf:readWorker` | Reads `pdf.worker.min.mjs` from `app.asar.unpacked` or `resources` |

## 3. Local Storage Schema (`studio-data.json`)
Stored in `<userData>/studio-data.json` (`StudioPersistedState`):
- `version`: Schema version (`1`)
- `theme`: `'dark' | 'light'` (persisted UI theme preference)
- `userTemplates`: `CardTemplate[]` (custom & cloned templates)
- `favoriteIds`: `string[]` (pinned template IDs)
- `customPrinterProfiles`: `PrinterProfile[]` (operator-defined printer/paper profiles)
- `calibration`: `PrintCalibrationState` (active printer profile, device, offsets, zoom, bleed, tonal levels, mirror, guides)
- `calibrationPresets`: `Record<string, Partial<PrintCalibrationState>>` (saved per-printer/paper calibration presets)
- `lastTemplateId`: `string`
- `lastMode`: `'layout' | 'photo' | 'manual'`

## 4. Offline PDF & Canvas Processing Pipeline
1. **PDF Ingestion (`pdfLoader.ts`) & Structured e-Aadhaar Parser (`aadhaarParser.ts`):**
   - Loads `pdf.worker.min.mjs` via `window.studioAPI.readPdfWorker()` and creates a local Blob URL (zero network).
   - Opens PDF `ArrayBuffer`; if `PasswordException` is thrown, surfaces `PdfPasswordRequiredError` to trigger `PasswordModal`.
   - Renders pages 1 and 2 (or Page 1 for Aadhaar) onto offscreen HTML5 canvases at high DPI scale (`~300 DPI` equivalent).
   - For `COLOR AADHAAR CARD` / `CHILD COLOR AADHAAR CARD`, `pdfLoader.ts` reconstructs Y-sorted lines using horizontal glyph-gap detection (`gap > 2.2pt`) and Indic Unicode NFC normalization so Bengali/Hindi conjuncts (`যুক্তাক্ষর`) and matras never split; `aadhaarParser.ts` extracts structured demographic fields, Portrait Photo, and QR Code; and `aadhaarRenderer.ts` composites them onto the 300 DPI Color Aadhaar Front & Back templates using HarfBuzz-shaped Indic fonts (`Nirmala UI` / `Noto Sans Bengali`) with interactive `BRIGHTNESS`, `BORDER`, `SHOW MOBILE`, `LANGUAGE`, and `ZOOM` controls.
2. **Card Extraction (`cardProcessor.ts`):**
   - Maps `RelativeBox` (`rx, ry, rw, rh`) to source canvas pixel coordinates.
   - Applies template `patches` (e.g., relocating QR/photo zones), `adjustments` (fill/levels regions), and rotation (`0/90/180/270`).
   - Runs pixel-level tonal & enhancement pipeline (Brightness, Contrast, Saturation, Temperature, Sharpness/Denoise, Text Boldness, Shadows/Highlights/Midtones).
3. **Print Composition (`PrintPreviewModal.tsx` + `@media print`):**
   - Converts millimeter coordinates (`paperWidthMM`, `paperHeightMM`, `slot.xMM`, `slot.yMM`, `offsetXMM`, `offsetYMM`, `extraBleedMM`) into exact CSS `mm` / `@page` rules so Chromium's print engine outputs 1:1 physical dimensions.
