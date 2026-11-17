/**
 * Settings slice. Owner: Person A. Person B combines it into the single store in
 * `state/store.ts` (S8):
 *
 *   create<GameState>()((...a) => ({ ...createSceneSlice(...a), ...createSettingsSlice(...a) }))
 *
 * Do not create a store here (AGENTS.md §7).
 */
import type { StateCreator } from "zustand";

export type Settings = {
  /** In-app calm mode. `useCalmMode()` also honours `prefers-reduced-motion`. */
  calmMode: boolean;
  muted: boolean;
  highContrast: boolean;
};

export type SettingsSlice = {
  settings: Settings;
  setCalmMode: (calmMode: boolean) => void;
  setMuted: (muted: boolean) => void;
  setHighContrast: (highContrast: boolean) => void;
};

export const initialSettings: Settings = {
  calmMode: false,
  muted: false,
  highContrast: false,
};

export const createSettingsSlice: StateCreator<SettingsSlice, [], [], SettingsSlice> = (set) => ({
  settings: initialSettings,
  setCalmMode: (calmMode) => set((state) => ({ settings: { ...state.settings, calmMode } })),
  setMuted: (muted) => set((state) => ({ settings: { ...state.settings, muted } })),
  setHighContrast: (highContrast) =>
    set((state) => ({ settings: { ...state.settings, highContrast } })),
});

export const selectSettings = (state: SettingsSlice) => state.settings;
export const selectCalmModeSetting = (state: SettingsSlice) => state.settings.calmMode;
export const selectMuted = (state: SettingsSlice) => state.settings.muted;
