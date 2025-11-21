import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import OrderPage from './pages/OrderPage'
import UpdateNotification from './components/UpdateNotification'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [updateInfo, setUpdateInfo] = useState<any>(null)
  const [downloadProgress, setDownloadProgress] = useState(0)

  useEffect(() => {
    // Electron API'nin varlığını kontrol et
    if (window.electronAPI) {
      // Güncelleme event listeners
      window.electronAPI.onUpdateAvailable((info) => {
        console.log('Güncelleme mevcut:', info)
        setUpdateInfo({ type: 'available', data: info })
      })

      window.electronAPI.onUpdateDownloaded((info) => {
        console.log('Güncelleme indirildi:', info)
        setUpdateInfo({ type: 'downloaded', data: info })
      })

      window.electronAPI.onDownloadProgress((progress) => {
        setDownloadProgress(progress.percent)
      })

      window.electronAPI.onUpdateError((error) => {
        console.error('Güncelleme hatası:', error)
        setUpdateInfo({ type: 'error', data: error })
      })
    }
  }, [])

  const handleLogin = (username: string) => {
    setIsAuthenticated(true)
    localStorage.setItem('kioskUser', username)
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem('kioskUser')
  }

  return (
    <BrowserRouter>
      <div className="w-screen h-screen bg-gray-100">
        {updateInfo && (
          <UpdateNotification 
            updateInfo={updateInfo} 
            progress={downloadProgress}
            onClose={() => setUpdateInfo(null)}
          />
        )}
        
        <Routes>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? 
                <Navigate to="/order" replace /> : 
                <LoginPage onLogin={handleLogin} />
            } 
          />
          <Route 
            path="/order" 
            element={
              isAuthenticated ? 
                <OrderPage onLogout={handleLogout} /> : 
                <Navigate to="/login" replace />
            } 
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App

