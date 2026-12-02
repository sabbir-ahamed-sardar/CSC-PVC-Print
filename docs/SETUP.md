# Local Environment Setup & Build Guide

## 1. Prerequisites
- **Node.js:** `v20.x` or `v22.x` LTS
- **npm:** `v10.x+`
- **Git:** Configured with access to `https://github.com/sabbir-ahamed-sardar/CSC-PVC-Print`
- **OS:** Windows 10/11 (primary target for CSC PVC printer drivers), macOS, or Linux

## 2. Installation
```bash
git clone https://github.com/sabbir-ahamed-sardar/CSC-PVC-Print.git
cd CSC-PVC-Print
npm install
```

## 3. Development Commands
| Command | Description |
|---|---|
| `npm run dev` | Starts `electron-vite` in hot-reload dev mode |
| `npm run typecheck` | Runs TypeScript checks for both Node (`tsconfig.node.json`) and Web (`tsconfig.web.json`) |
| `npm run lint` | Runs ESLint across the repository |
| `npm run format` | Formats code with Prettier |

## 4. Production Build & Packaging
```bash
# Compile main, preload, and renderer bundles to ./out
npm run build

# Package unpacked directory for quick local testing
npm run build:unpack

# Build Windows NSIS / Portable installer
npm run build:win

# Build macOS / Linux packages
npm run build:mac
npm run build:linux
```

## 5. Offline PDF Worker Note
The build expects `resources/pdf.worker.min.mjs` to be present (and unpacked in `asarUnpack` via `electron-builder.yml`) so that `pdfjs-dist` runs 100% offline in packaged builds.

## 6. GitHub Sync Workflow
```bash
git status
git add .
git commit -m "feat: describe your change"
git push origin main
```
