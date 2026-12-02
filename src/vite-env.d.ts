/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional. Base URL of a future telemetry backend. Leave unset to use demo data. */
  readonly VITE_TELEMETRY_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
