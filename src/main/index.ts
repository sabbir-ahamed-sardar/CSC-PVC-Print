import { app, shell, BrowserWindow, ipcMain, Menu } from 'electron'
import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import {
  exportBackupDialog,
  importBackupDialog,
  loadPersistedState,
  savePersistedState
} from './storage'
import type { PrintExecuteOptions, StudioPersistedState, ThemeMode } from '../shared/types'

let mainWindow: BrowserWindow | null = null
let splashWindow: BrowserWindow | null = null

function createSplashWindow(theme: ThemeMode): BrowserWindow {
  const isLight = theme === 'light'
  const cardBg = isLight ? '#ffffff' : '#0f172a'
  const borderCol = isLight ? '#cbd5e1' : '#1e293b'
  const titleCol = isLight ? '#0f172a' : '#f8fafc'
  const subCol = isLight ? '#475569' : '#94a3b8'
  const devCol = isLight ? '#059669' : '#34d399'
  const trackBg = isLight ? '#e2e8f0' : '#1e293b'

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%;
    background: transparent;
    font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    overflow: hidden;
    user-select: none;
  }
  .wrap {
    width: 100%; height: 100%;
    padding: 16px;
    display: flex; align-items: center; justify-content: center;
  }
  .card {
    width: 100%; height: 100%;
    background: ${cardBg};
    border: 1px solid ${borderCol};
    border-radius: 22px;
    box-shadow: 0 20px 50px rgba(0,0,0,0.35);
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 28px 32px;
    text-align: center;
  }
  .badge {
    width: 52px; height: 52px;
    border-radius: 14px;
    background: linear-gradient(135deg, #10b981, #0891b2);
    color: #fff; font-weight: 900; font-size: 16px;
    letter-spacing: -0.5px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 16px;
    box-shadow: 0 8px 20px rgba(16,185,129,0.3);
  }
  h1 {
    color: ${titleCol};
    font-size: 20px; font-weight: 900;
    letter-spacing: 0.08em; text-transform: uppercase;
  }
  .sub {
    color: ${subCol};
    font-size: 12px; font-weight: 600;
    margin-top: 4px;
  }
  .dev {
    color: ${devCol};
    font-size: 12px; font-weight: 800;
    margin-top: 10px;
    letter-spacing: 0.02em;
  }
  .loader-row {
    width: 100%; max-width: 260px;
    margin-top: 22px;
    display: flex; align-items: center; gap: 10px;
  }
  .spinner {
    width: 14px; height: 14px; flex-shrink: 0;
    border: 2px solid ${trackBg};
    border-top-color: #10b981;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  .track {
    flex: 1; height: 5px; border-radius: 999px;
    background: ${trackBg}; overflow: hidden;
  }
  .bar {
    width: 45%; height: 100%; border-radius: 999px;
    background: linear-gradient(90deg, #10b981, #06b6d4);
    animation: slide 1.2s ease-in-out infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes slide {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(260%); }
  }
</style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="badge">PVC</div>
      <h1>CSC PVC PRINT STUDIO</h1>
      <div class="sub">Offline Card &amp; Photo Print Studio</div>
      <div class="dev">Developed by Sabbir Ahamed Sardar</div>
      <div class="loader-row">
        <div class="spinner"></div>
        <div class="track"><div class="bar"></div></div>
      </div>
    </div>
  </div>
</body>
</html>`

  const win = new BrowserWindow({
    width: 480,
    height: 300,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    center: true,
    skipTaskbar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)
  win.once('ready-to-show', () => {
    win.show()
  })
  return win
}

function createWindow(theme: ThemeMode): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 880,
    minWidth: 1100,
    minHeight: 720,
    show: false,
    backgroundColor: theme === 'light' ? '#f1f5f9' : '#030712',
    autoHideMenuBar: true,
    title: 'CSC PVC Print Studio',
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  Menu.setApplicationMenu(null)

  mainWindow.once('ready-to-show', () => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.close()
      splashWindow = null
    }
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function registerIpcHandlers(): void {
  ipcMain.handle('storage:loadState', () => {
    return loadPersistedState()
  })

  ipcMain.handle('storage:saveState', (_event, nextState: StudioPersistedState) => {
    return savePersistedState(nextState)
  })

  ipcMain.handle('storage:getDataPath', () => {
    return app.getPath('userData')
  })

  ipcMain.handle('backup:export', async (_event, state: StudioPersistedState) => {
    return await exportBackupDialog(state)
  })

  ipcMain.handle('backup:import', async () => {
    return await importBackupDialog()
  })

  ipcMain.handle('pdf:readWorker', () => {
    const candidates = [
      join(process.resourcesPath, 'app.asar.unpacked', 'resources', 'pdf.worker.min.mjs'),
      join(app.getAppPath(), 'resources', 'pdf.worker.min.mjs'),
      join(app.getAppPath(), 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs')
    ]
    for (const p of candidates) {
      if (existsSync(p)) {
        return readFileSync(p, 'utf8')
      }
    }
    throw new Error('Offline PDF worker file not found.')
  })

  ipcMain.handle('print:getPrinters', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return []
    return await win.webContents.getPrintersAsync()
  })

  ipcMain.handle('print:execute', async (event, options: PrintExecuteOptions = {}) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return { success: false, error: 'Window unavailable' }

    return await new Promise<{ success: boolean; error?: string }>((resolve) => {
      win.webContents.print(
        {
          silent: Boolean(options.silent),
          printBackground: true,
          margins: { marginType: 'none' },
          scaleFactor: 100,
          landscape: Boolean(options.landscape),
          deviceName: options.deviceName || undefined
        },
        (success, failureReason) => {
          if (!success) {
            resolve({ success: false, error: failureReason || 'Print cancelled or failed' })
          } else {
            resolve({ success: true })
          }
        }
      )
    })
  })
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.csc.pvc.print.studio')

    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    registerIpcHandlers()
    const initialTheme: ThemeMode =
      loadPersistedState().theme === 'light' ? 'light' : 'dark'
    splashWindow = createSplashWindow(initialTheme)
    createWindow(initialTheme)

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow(initialTheme)
    })
  })
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
