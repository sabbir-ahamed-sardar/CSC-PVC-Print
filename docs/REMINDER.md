# Critical Engineering Constraints & Reminders

1. **100% Offline Guarantee:**
   - NEVER add hardcoded cloud URLs, remote CDNs, telemetry endpoints, or online font/script fetches.
   - `pdfjs-dist` MUST load its worker from the local filesystem via `window.studioAPI.readPdfWorker()`.

2. **Exact Millimeter-to-Pixel DPI Scaling:**
   - Standard CR80 PVC card size is `85.6 mm × 53.98 mm` (typically `85.6 × 54 mm` with `1.5 mm` bleed).
   - Print output MUST use CSS `mm` units with `@page { size: <W>mm <H>mm; margin: 0; }` and Electron `webContents.print({ margins: { marginType: 'none' }, scaleFactor: 100, printBackground: true })`.
   - Never apply arbitrary viewport scaling to the `@media print` DOM container.

3. **100% Theme-Aware Components (Zero Dark Patches in Light Mode):**
   - Never hardcode `bg-gray-900`, `bg-gray-950`, `bg-slate-900`, or `text-white` without light-mode counterparts (`bg-white dark:bg-slate-900`, `text-slate-900 dark:text-white`).
   - This applies to all slide-over drawers (`SheetManagerDrawer`), modals (`PasswordModal`, `CropEditorModal`, `PrintPreviewModal`), native `<select>`/`<option>` elements, and the Splash Screen.

4. **Responsive, Non-Overlapping Compact Panels:**
   - Minimum supported window size is `1100 × 720` (`src/main/index.ts`).
   - Sidebars and drawers must use fixed/constrained widths (`270px–300px`) with internal `overflow-y-auto` scrolling so controls never overlap or clip the center canvas.

4. **Security & IPC Discipline:**
   - Keep `contextIsolation: true` and `nodeIntegration: false`.
   - All filesystem, dialog, and printer operations must pass through typed `window.studioAPI` channels defined in `src/preload/index.ts` and `src/shared/types.ts`.

5. **Preserve Existing Template & Printer Schemas:**
   - Do not break backward compatibility with existing `studio-data.json` or `.zip`/`.json` backup bundles (`schemaVersion: 1`). Always merge loaded state with safe defaults.
