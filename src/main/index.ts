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
import type { PrintExecuteOptions, StudioPersistedState } from '../shared/types'

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 880,
    minWidth: 1100,
    minHeight: 720,
    show: false,
    backgroundColor: '#030712',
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

  mainWindow.on('ready-to-show', () => {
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
    createWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
