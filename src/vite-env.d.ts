/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_DEFAULT_THEME?: string;
  readonly VITE_DEFAULT_CATEGORY?: string;
  readonly VITE_DEFAULT_BATCH_SIZE?: string;
  readonly VITE_MAX_SAVED_NAMES?: string;
  readonly VITE_AI_API_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
