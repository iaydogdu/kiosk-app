interface UpdateNotificationProps {
  updateInfo: any
  progress: number
  onClose: () => void
}

export default function UpdateNotification({ updateInfo, progress, onClose }: UpdateNotificationProps) {
  if (!updateInfo) return null

  return (
    <div className="fixed top-4 right-4 z-50 bg-white rounded-xl shadow-2xl p-6 max-w-md border-2 border-blue-500 animate-slide-in">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <div>
            <h4 className="font-bold text-lg">
              {updateInfo.type === 'available' && 'Güncelleme Mevcut'}
              {updateInfo.type === 'downloaded' && 'Güncelleme Hazır'}
              {updateInfo.type === 'error' && 'Güncelleme Hatası'}
            </h4>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {updateInfo.type === 'available' && (
        <div>
          <p className="text-gray-600 mb-2">Yeni bir sürüm indiriliyor...</p>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className="bg-blue-500 h-full transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-500 mt-2 text-center">
            {Math.round(progress)}%
          </p>
        </div>
      )}

      {updateInfo.type === 'downloaded' && (
        <div>
          <p className="text-gray-600 mb-4">
            Güncelleme indirildi. Uygulama 5 saniye içinde yeniden başlatılacak...
          </p>
          <div className="flex gap-2">
            <div className="flex-1 bg-green-500 text-white py-2 px-4 rounded-lg text-center font-semibold">
              ✓ Güncelleme Hazır
            </div>
          </div>
        </div>
      )}

      {updateInfo.type === 'error' && (
        <div>
          <p className="text-red-600">
            Güncelleme sırasında bir hata oluştu.
          </p>
        </div>
      )}
    </div>
  )
}

