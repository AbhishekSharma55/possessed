// TODO(A): owned by Person A. Empty typed stub; Person A adds setCalmMode and the other setters.
import type { StateCreator } from "zustand";
import type { GameState } from "../store";

export type Settings = {
  calmMode: boolean;
  muted: boolean;
  highContrast: boolean;
};

export type SettingsSlice = {
  settings: Settings;
};

export const createSettingsSlice: StateCreator<GameState, [], [], SettingsSlice> = () => ({
  settings: { calmMode: false, muted: false, highContrast: false },
});
