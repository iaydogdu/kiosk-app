import { contextBridge, ipcRenderer } from 'electron'

// API'yi renderer process'e güvenli bir şekilde expose et
contextBridge.exposeInMainWorld('electronAPI', {
  // App kontrolleri
  exitApp: () => ipcRenderer.invoke('exit-app'),
  restartApp: () => ipcRenderer.invoke('restart-app'),
  
  // Güncelleme kontrolleri
  checkUpdates: () => ipcRenderer.invoke('check-updates'),
  
  // Güncelleme event listeners
  onUpdateAvailable: (callback: (info: any) => void) => {
    ipcRenderer.on('update-available', (_event, info) => callback(info))
  },
  onUpdateDownloaded: (callback: (info: any) => void) => {
    ipcRenderer.on('update-downloaded', (_event, info) => callback(info))
  },
  onDownloadProgress: (callback: (progress: any) => void) => {
    ipcRenderer.on('download-progress', (_event, progress) => callback(progress))
  },
  onUpdateError: (callback: (error: any) => void) => {
    ipcRenderer.on('update-error', (_event, error) => callback(error))
  }
})

// TypeScript için tip tanımlamaları
declare global {
  interface Window {
    electronAPI: {
      exitApp: () => Promise<void>
      restartApp: () => Promise<void>
      checkUpdates: () => Promise<any>
      onUpdateAvailable: (callback: (info: any) => void) => void
      onUpdateDownloaded: (callback: (info: any) => void) => void
      onDownloadProgress: (callback: (progress: any) => void) => void
      onUpdateError: (callback: (error: any) => void) => void
    }
  }
}

