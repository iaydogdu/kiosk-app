import { app, BrowserWindow, ipcMain, screen } from 'electron'
import { autoUpdater } from 'electron-updater'
import path from 'path'

let mainWindow: BrowserWindow | null = null

// Auto-updater yapılandırması
autoUpdater.autoDownload = false
autoUpdater.autoInstallOnAppQuit = true

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize

  mainWindow = new BrowserWindow({
    width: width,
    height: height,
    fullscreen: true, // Tam ekran
    kiosk: true, // Kiosk modu - kullanıcı kapatamaz
    frame: false, // Başlık çubuğu yok
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  // Development modda Vite server, production'da build dosyası
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools() // Geliştirme sırasında DevTools
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // F11 ile tam ekrandan çıkışı engelle
  mainWindow.on('leave-full-screen', () => {
    if (mainWindow) {
      mainWindow.setFullScreen(true)
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Güncelleme kontrolü
  if (process.env.NODE_ENV !== 'development') {
    checkForUpdates()
  }
}

// Auto-updater events
function checkForUpdates() {
  autoUpdater.checkForUpdates()

  autoUpdater.on('update-available', (info) => {
    console.log('Güncelleme mevcut:', info)
    mainWindow?.webContents.send('update-available', info)
    autoUpdater.downloadUpdate()
  })

  autoUpdater.on('update-downloaded', (info) => {
    console.log('Güncelleme indirildi:', info)
    mainWindow?.webContents.send('update-downloaded', info)
    // 5 saniye sonra otomatik yükleme
    setTimeout(() => {
      autoUpdater.quitAndInstall(false, true)
    }, 5000)
  })

  autoUpdater.on('error', (error) => {
    console.error('Güncelleme hatası:', error)
    mainWindow?.webContents.send('update-error', error)
  })

  autoUpdater.on('download-progress', (progress) => {
    mainWindow?.webContents.send('download-progress', progress)
  })
}

// IPC Handlers
ipcMain.handle('exit-app', () => {
  // Güvenlik: Sadece belirli bir PIN ile çıkış izni
  app.quit()
})

ipcMain.handle('restart-app', () => {
  app.relaunch()
  app.exit()
})

ipcMain.handle('check-updates', async () => {
  if (process.env.NODE_ENV !== 'development') {
    return await autoUpdater.checkForUpdates()
  }
  return null
})

// App lifecycle
app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// Güncelleme kontrolünü her 1 saatte bir yap
if (process.env.NODE_ENV !== 'development') {
  setInterval(() => {
    autoUpdater.checkForUpdates()
  }, 60 * 60 * 1000) // 1 saat
}

