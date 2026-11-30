// Scene state and the `mode` state machine (the only router). Transitions follow AGENTS.md §7.
import type { Scene } from "@possessed/scene-schema";
import type { StateCreator } from "zustand";
import { loadScene } from "../../engine/scene-loader";
import type { GameState } from "../store";

export type Mode =
  | "title"
  | "ghost"
  | "possessed"
  | "grimoire"
  | "curse-lifted"
  | "reflection"
  | "your-story-input";

// grimoire is special: it may also return to previousMode (see isAllowedTransition).
export const ALLOWED_TRANSITIONS: Record<Mode, readonly Mode[]> = {
  title: ["ghost", "your-story-input"],
  ghost: ["possessed", "grimoire"],
  possessed: ["ghost", "grimoire"],
  grimoire: ["curse-lifted"],
  "curse-lifted": ["reflection"],
  reflection: ["title", "ghost"],
  "your-story-input": ["ghost", "title"],
};

export function isAllowedTransition(from: Mode, to: Mode, previousMode: Mode | null): boolean {
  if (ALLOWED_TRANSITIONS[from].includes(to)) {
    return true;
  }
  return from === "grimoire" && previousMode !== null && to === previousMode;
}

function isDevBuild(): boolean {
  const meta = import.meta as unknown as { env?: { DEV?: boolean } };
  return meta.env?.DEV === true;
}

export type SceneSlice = {
  sceneId: string | null;
  scene: Scene | null;
  mode: Mode;
  previousMode: Mode | null;
  loadError: string | null;
  /** Index into `scene.trueTimeline` during the curse-lifted replay; null otherwise. */
  timelineStep: number | null;
  setMode: (next: Mode) => void;
  /** Stores a validated scene and starts it fresh: progress, possession and replay are reset. */
  setScene: (scene: Scene) => void;
  loadSceneFromUrl: (url: string) => Promise<void>;
  setTimelineStep: (step: number | null) => void;
};

export const createSceneSlice: StateCreator<GameState, [], [], SceneSlice> = (set, get) => ({
  sceneId: null,
  scene: null,
  mode: "title",
  previousMode: null,
  loadError: null,
  timelineStep: null,

  setMode: (next) => {
    const { mode, previousMode } = get();
    if (!isAllowedTransition(mode, next, previousMode)) {
      if (isDevBuild()) {
        throw new Error(`Illegal mode transition: ${mode} → ${next}`);
      }
      return;
    }
    set({
      mode: next,
      previousMode: next === "grimoire" ? mode : get().previousMode,
    });
  },

  setScene: (scene) => {
    get().resetProgress();
    set({
      scene,
      sceneId: scene.id,
      loadError: null,
      possessedId: null,
      timelineStep: null,
      gazeTargetObjectId: null,
      noticedObjectIds: new Set<string>(),
      approachedCharacterId: null,
    });
  },

  setTimelineStep: (step) => {
    set({ timelineStep: step });
  },

  loadSceneFromUrl: async (url) => {
    set({ loadError: null });
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Could not fetch ${url} (HTTP ${response.status})`);
      }
      const scene = loadScene(await response.json());
      get().setScene(scene);
      if (get().mode !== "ghost") {
        get().setMode("ghost");
      }
    } catch (error) {
      set({ loadError: error instanceof Error ? error.message : String(error) });
    }
  },
});
