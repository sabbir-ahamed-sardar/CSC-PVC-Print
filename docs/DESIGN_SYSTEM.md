# Design System Specification

## 1. Dual-Theme Philosophy
Operators work in varied lighting—from dim indoor booths to bright street-facing CSC shops. The studio provides an instant **Dark / Light Mode** toggle in the Top Header Bar, powered by CSS custom properties (`:root` / `[data-theme="light"]` and `.dark` / `[data-theme="dark"]`) and Tailwind utility classes.

### Dark Mode (Default Studio Slate)
- **App Background:** Deep obsidian `#030712` (`bg-slate-950`)
- **Surface / Panel:** `#0f172a` (`bg-slate-900`) with `#1e293b` (`border-slate-800`) crisp 1px borders
- **Elevated Card / Control:** `#1e293b` (`bg-slate-800/80`)
- **Primary Accent:** Emerald `#10b981` (`emerald-500`) & Cyan `#06b6d4` (`cyan-500`)
- **Text Hierarchy:** `#f8fafc` (primary), `#94a3b8` (secondary), `#64748b` (muted)

### Light Mode (High-Legibility Shop Mode — Zero Dark Patches)
- **App Background:** Cool off-white `#f1f5f9` (`slate-100`)
- **Surface / Panel:** Pure white `#ffffff` with `#e2e8f0` (`slate-200`) borders and subtle elevation shadows (`shadow-sm`)
- **Elevated Card / Control:** `#f8fafc` (`slate-50`)
- **Primary Accent:** Emerald `#059669` (`emerald-600`) & Cyan `#0891b2` (`cyan-600`)
- **Text Hierarchy:** `#0f172a` (primary), `#475569` (secondary), `#64748b` (muted)
- **Strict Theme Rule:** Every component—including `SheetManagerDrawer`, `PasswordModal`, `CropEditorModal`, `PrintPreviewModal`, `<select>`/`<option>` dropdowns, and the Splash Screen—must use theme-aware classes with zero hardcoded dark backgrounds (`bg-gray-900`, `bg-slate-900`, `#0f172a`) in Light Mode.

---

## 2. Modular Layout Grid (No Visual Clutter)
The application uses a strict 3-zone + collapsible inspector layout within `100vh`:

```
┌─────────────────────────────────────────────────────────────────────────┐
│ TOP HEADER BAR (52px): Brand | Selection Info Pill | Theme | Backup |   │
│                        Sheet Manager Badge | Primary PRINT CTA          │
├───────────────┬─────────────────────────────────────────┬───────────────┤
│ LEFT PANEL    │ CENTER CANVAS WORKSPACE                 │ RIGHT DRAWER  │
│ (280px fixed) │ (flex-1, spacious stage)                │ (280px        │
│               │                                         │  collapsible) │
│ - Mode Tabs   │ - Dropzone / Loaded Doc Toolbar         │               │
│ - Search      │ - Front Side Card + Quick Actions       │ - Image       │
│ - Filter Pills│ - Back Side Card + Quick Actions        │   Enhancement │
│ - Template    │ - Status Indicators (DPI, Size, Side)   │   Sliders     │
│   List        │                                         │ - Text Bold   │
│ - + New       │                                         │ - Reset       │
└───────────────┴─────────────────────────────────────────┴───────────────┘
```

### Component Separation Rules
1. **Top Header Bar (`TopBar.tsx`):** Strictly global actions, active Selection Info Pill (`Template • Paper Profile • Print Side`), Theme Toggle, Backup/Restore, Sheet Queue badge, and `PRINT` button.
2. **Left Navigation & Template Panel (`LeftSidebar.tsx`):** Segmented mode tabs (`Layout Mode`, `Photo Print`, `Manual Crop`), search bar, filter pills (`All`, `Official`, `Favorites`, `Custom`), scrollable template cards, and `+ New Template` button.
3. **Center Canvas Workspace (`CenterWorkspace.tsx`):** Clean preview stage with separated `Front Side` and `Back Side` cards, per-card quick-action bar (`Rotate`, `Re-Crop`, `Reset`, `Enhance`), and Photo Print / Manual Crop views.
4. **Collapsible Right Inspector (`EnhancementsDrawer.tsx`):** Houses `Card Enhancements` (Brightness, Contrast, Saturation, Temperature, Sharpness/Denoise, Text Boldness) in a toggleable drawer so the center canvas stays uncluttered.
5. **Advanced Print Calibration Studio (`PrintPreviewModal.tsx`):** Full-screen modal with Live Selection Summary Banner, interactive `mm`-accurate sheet preview, micro-stepper (`0.1 mm`) alignment controls, tonal levels (`Shadows`, `Highlights`, `Midtones`, `Text Sharpness`), Printer Preset Manager, and Print Side/Duplex controls.

---

## 3. Typography & Spacing Tokens
- **Font Family:** System UI sans (`Inter`, `Segoe UI`, `system-ui`) for labels; `JetBrains Mono` / `monospace` for millimeter readouts, DPI, and offsets.
- **Border Radius:** `8px` (`rounded-lg`) for inputs/buttons, `12px` (`rounded-xl`) for cards/panels, `9999px` (`rounded-full`) for filter pills and status badges.
- **Control Density:** Compact `32px–36px` control heights in sidebars; `4px` (`gap-1`) micro-groups and `12px–16px` (`p-3`/`p-4`) panel padding.
