// Player settings. Owned by Person A. A minimal version is here because calm mode and the M key use it.
import type { StateCreator } from "zustand";
import type { GameState } from "../store";

export type Settings = {
  calmMode: boolean;
  muted: boolean;
  highContrast: boolean;
};

export type SettingsSlice = {
  settings: Settings;
  setCalmMode: (on: boolean) => void;
  setMuted: (on: boolean) => void;
  setHighContrast: (on: boolean) => void;
};

export const createSettingsSlice: StateCreator<GameState, [], [], SettingsSlice> = (set, get) => ({
  settings: { calmMode: false, muted: false, highContrast: false },
  setCalmMode: (on) => set({ settings: { ...get().settings, calmMode: on } }),
  setMuted: (on) => set({ settings: { ...get().settings, muted: on } }),
  setHighContrast: (on) => set({ settings: { ...get().settings, highContrast: on } }),
});
