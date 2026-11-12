/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the scene-ai service. Defaults to the local dev server. */
  readonly VITE_SCENE_AI_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
