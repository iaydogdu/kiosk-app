# Kiosk Sipariş Uygulaması

Windows tabanlı tam ekran kiosk sipariş uygulaması. Electron + React + TypeScript ile geliştirilmiştir.

## Özellikler

- ✅ Tam ekran/Kiosk modu
- ✅ Otomatik güncelleme (electron-updater)
- ✅ Kullanıcı girişi
- ✅ Ürün sipariş ekranı
- ✅ Modern ve kullanıcı dostu arayüz
- ✅ API entegrasyonu hazır

## Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme modunda çalıştır
npm run electron:dev

# Production build
npm run electron:build
```

## Yapılandırma

### API Endpoint

`.env` dosyası oluşturun ve API URL'nizi ekleyin:

```
VITE_API_URL=http://your-api-endpoint.com/api
```

### Otomatik Güncelleme

`package.json` dosyasındaki `build.publish` bölümünü GitHub repo bilgilerinizle güncelleyin:

```json
"publish": [
  {
    "provider": "github",
    "owner": "your-github-username",
    "repo": "kiosk-app"
  }
]
```

## API Endpoints

Uygulama aşağıdaki endpoint'leri kullanır:

- `POST /auth/login` - Kullanıcı girişi
- `GET /products` - Ürün listesi
- `POST /orders` - Sipariş oluşturma

## Kiosk Modu

Uygulama tam ekran ve kiosk modunda çalışır:
- Kullanıcı pencereyi kapatamaz
- F11 ile tam ekrandan çıkış devre dışı
- Menü çubuğu gizli

## Lisans

MIT

