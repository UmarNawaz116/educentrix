/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_MODE?: "api" | "mock" | "test"
  readonly VITE_API_BASE_URL?: string
  readonly VITE_API_TIMEOUT_MS?: string
  readonly VITE_INSTITUTION_TIMEZONE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
