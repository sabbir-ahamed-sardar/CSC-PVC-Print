import { app, dialog } from 'electron'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import JSZip from 'jszip'
import type {
  PrintCalibrationState,
  StudioBackupBundle,
  StudioPersistedState
} from '../shared/types'

export const DEFAULT_CALIBRATION: PrintCalibrationState = {
  printerProfileId: 'pvc_a4',
  deviceName: '',
  printSide: 'both',
  offsetXMM: 0,
  offsetYMM: 0,
  cardZoomScale: 1.0,
  extraBleedMM: 1.5,
  topMarginMM: 0,
  gapVMM: 0,
  gapHMM: 0,
  frontRotationOffset: 0,
  backRotationOffset: 0,
  mirrorCard: false,
  showCutGuides: false,
  levels: {
    blk: 0,
    wht: 255,
    gam: 1.0
  },
  textSharpness: 0,
  sheetZoom: 1.0
}

export const DEFAULT_PERSISTED_STATE: StudioPersistedState = {
  version: 1,
  theme: 'dark',
  userTemplates: [],
  favoriteIds: ['aadhaar_color', 'ayushman_1p', 'pan_nsdl', 'voter_epic'],
  customPrinterProfiles: [],
  calibration: DEFAULT_CALIBRATION,
  calibrationPresets: [],
  lastTemplateId: 'aadhaar_color',
  lastMode: 'layout'
}

function getStorageFilePath(): string {
  const userDataDir = app.getPath('userData')
  if (!existsSync(userDataDir)) {
    mkdirSync(userDataDir, { recursive: true })
  }
  return join(userDataDir, 'studio-data.json')
}

export function loadPersistedState(): StudioPersistedState {
  const filePath = getStorageFilePath()
  if (!existsSync(filePath)) {
    savePersistedState(DEFAULT_PERSISTED_STATE)
    return structuredClone(DEFAULT_PERSISTED_STATE)
  }
  try {
    const raw = readFileSync(filePath, 'utf8')
    const parsed = JSON.parse(raw) as Partial<StudioPersistedState>
    return {
      ...DEFAULT_PERSISTED_STATE,
      ...parsed,
      calibration: {
        ...DEFAULT_CALIBRATION,
        ...(parsed.calibration ?? {}),
        levels: {
          ...DEFAULT_CALIBRATION.levels,
          ...(parsed.calibration?.levels ?? {})
        }
      },
      userTemplates: Array.isArray(parsed.userTemplates) ? parsed.userTemplates : [],
      favoriteIds: Array.isArray(parsed.favoriteIds)
        ? parsed.favoriteIds
        : DEFAULT_PERSISTED_STATE.favoriteIds,
      customPrinterProfiles: Array.isArray(parsed.customPrinterProfiles)
        ? parsed.customPrinterProfiles
        : [],
      calibrationPresets: Array.isArray(parsed.calibrationPresets)
        ? parsed.calibrationPresets
        : [],
      theme: parsed.theme === 'light' ? 'light' : 'dark'
    }
  } catch (err) {
    console.error('Failed to read local studio-data.json, falling back to defaults:', err)
    return structuredClone(DEFAULT_PERSISTED_STATE)
  }
}

export function savePersistedState(state: StudioPersistedState): boolean {
  const filePath = getStorageFilePath()
  writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf8')
  return true
}

export async function exportBackupDialog(
  state: StudioPersistedState
): Promise<{ canceled: boolean; filePath?: string }> {
  const stamp = new Date().toISOString().slice(0, 10)
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: 'Backup Studio Designs & Calibration',
    defaultPath: `csc-print-studio-backup-${stamp}.zip`,
    filters: [
      { name: 'Studio Backup Archive (.zip)', extensions: ['zip'] },
      { name: 'Studio Backup JSON (.json)', extensions: ['json'] }
    ]
  })

  if (canceled || !filePath) {
    return { canceled: true }
  }

  const bundle: StudioBackupBundle = {
    app: 'csc-pvc-print',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    userTemplates: state.userTemplates,
    favoriteIds: state.favoriteIds,
    customPrinterProfiles: state.customPrinterProfiles,
    calibration: state.calibration,
    calibrationPresets: state.calibrationPresets ?? []
  }

  const jsonContent = JSON.stringify(bundle, null, 2)

  if (filePath.toLowerCase().endsWith('.zip')) {
    const zip = new JSZip()
    zip.file('studio-backup.json', jsonContent)
    zip.file(
      'README.txt',
      `CSC PVC Print Studio Offline Backup\nExported: ${bundle.exportedAt}\nUser Templates: ${bundle.userTemplates.length}\nFavorites: ${bundle.favoriteIds.length}\n`
    )
    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
    writeFileSync(filePath, buffer)
  } else {
    writeFileSync(filePath, jsonContent, 'utf8')
  }

  return { canceled: false, filePath }
}

export async function importBackupDialog(): Promise<{
  canceled: boolean
  bundle?: StudioBackupBundle
  error?: string
}> {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Restore Studio Designs & Calibration',
    properties: ['openFile'],
    filters: [
      { name: 'Studio Backups (.zip, .json)', extensions: ['zip', 'json'] }
    ]
  })

  if (canceled || filePaths.length === 0) {
    return { canceled: true }
  }

  const targetPath = filePaths[0]
  try {
    let rawJson = ''
    if (targetPath.toLowerCase().endsWith('.zip')) {
      const zipBytes = readFileSync(targetPath)
      const zip = await JSZip.loadAsync(zipBytes)
      const entry = zip.file('studio-backup.json') || Object.values(zip.files).find((f) => f.name.endsWith('.json'))
      if (!entry) {
        return { canceled: false, error: 'Backup ZIP does not contain a JSON bundle.' }
      }
      rawJson = await entry.async('string')
    } else {
      rawJson = readFileSync(targetPath, 'utf8')
    }

    const parsed = JSON.parse(rawJson) as Partial<StudioBackupBundle>
    if (!Array.isArray(parsed.userTemplates) && !Array.isArray(parsed.favoriteIds)) {
      return { canceled: false, error: 'Invalid backup bundle format.' }
    }

    const bundle: StudioBackupBundle = {
      app: 'csc-pvc-print',
      schemaVersion: parsed.schemaVersion ?? 1,
      exportedAt: parsed.exportedAt ?? new Date().toISOString(),
      userTemplates: Array.isArray(parsed.userTemplates) ? parsed.userTemplates : [],
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : [],
      customPrinterProfiles: Array.isArray(parsed.customPrinterProfiles)
        ? parsed.customPrinterProfiles
        : [],
      calibration: {
        ...DEFAULT_CALIBRATION,
        ...(parsed.calibration ?? {}),
        levels: {
          ...DEFAULT_CALIBRATION.levels,
          ...(parsed.calibration?.levels ?? {})
        }
      }
    }
    return { canceled: false, bundle }
  } catch (err) {
    return {
      canceled: false,
      error: err instanceof Error ? err.message : 'Failed to parse backup file.'
    }
  }
}
