/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_COACH_ENDPOINT?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
