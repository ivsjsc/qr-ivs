/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ACFMART_API_KEY: string;
  readonly VITE_ACFMART_API_URL: string;
  // Add other environment variables as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}