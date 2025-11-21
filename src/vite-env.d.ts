/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  // daha fazla env değişkeni ekleyebilirsiniz
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

