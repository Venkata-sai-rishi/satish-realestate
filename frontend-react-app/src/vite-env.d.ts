/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_USE_MOCK_API?: string;
  /** Google Analytics 4 Measurement ID (e.g. G-XXXXXXXXXX) */
  readonly VITE_GA_MEASUREMENT_ID?: string;
  /** Alias for GA4 ID (legacy env name in .env.example) */
  readonly VITE_GA_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
