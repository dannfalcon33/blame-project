/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Lista opcional separada por comas de dominios autorizados en producción (ej. "miweb.com,www.miweb.com") */
  readonly VITE_ALLOWED_HOSTS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
