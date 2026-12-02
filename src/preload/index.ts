import { contextBridge, ipcRenderer } from 'electron'
import type {
  PrintExecuteOptions,
  StudioBackupBundle,
  StudioPersistedState,
  SystemPrinterInfo
} from '../shared/types'

export interface StudioAPI {
  loadState: () => Promise<StudioPersistedState>
  saveState: (state: StudioPersistedState) => Promise<boolean>
  getDataPath: () => Promise<string>
  exportBackup: (
    state: StudioPersistedState
  ) => Promise<{ canceled: boolean; filePath?: string }>
  importBackup: () => Promise<{
    canceled: boolean
    bundle?: StudioBackupBundle
    error?: string
  }>
  getPrinters: () => Promise<SystemPrinterInfo[]>
  printPage: (
    options?: PrintExecuteOptions
  ) => Promise<{ success: boolean; error?: string }>
  readPdfWorker: () => Promise<string>
}

const studioAPI: StudioAPI = {
  loadState: () => ipcRenderer.invoke('storage:loadState'),
  saveState: (state) => ipcRenderer.invoke('storage:saveState', state),
  getDataPath: () => ipcRenderer.invoke('storage:getDataPath'),
  exportBackup: (state) => ipcRenderer.invoke('backup:export', state),
  importBackup: () => ipcRenderer.invoke('backup:import'),
  getPrinters: () => ipcRenderer.invoke('print:getPrinters'),
  printPage: (options) => ipcRenderer.invoke('print:execute', options),
  readPdfWorker: () => ipcRenderer.invoke('pdf:readWorker')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('studioAPI', studioAPI)
  } catch (error) {
    console.error('Failed to expose studioAPI:', error)
  }
} else {
  ;(window as unknown as { studioAPI: StudioAPI }).studioAPI = studioAPI
}
