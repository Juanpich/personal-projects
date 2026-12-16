/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_API_BASE_URL?: string; // nombre anterior, se sigue aceptando
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
