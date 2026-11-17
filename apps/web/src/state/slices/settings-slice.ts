/**
 * Settings slice. Owner: Person A. Combined into the single store in `state/store.ts`.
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
  /**
   * The player has possessed someone at least once, in this or an earlier visit. Hides the
   * first-time hint (Req 1.3). Remembered in localStorage when available.
   */
  hasPossessed: boolean;
  /** The player has dismissed the onboarding card shown after the first possession. */
  onboardingSeen: boolean;
  setCalmMode: (calmMode: boolean) => void;
  setMuted: (muted: boolean) => void;
  setHighContrast: (highContrast: boolean) => void;
  markPossessed: () => void;
  markOnboardingSeen: () => void;
};

export const initialSettings: Settings = {
  calmMode: false,
  muted: false,
  highContrast: false,
};

const HAS_POSSESSED_KEY = "possessed:has-possessed";
const ONBOARDING_SEEN_KEY = "possessed:onboarding-seen";

function readFlag(key: string): boolean {
  try {
    return globalThis.localStorage?.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeFlag(key: string): void {
  try {
    globalThis.localStorage?.setItem(key, "1");
  } catch {
    // Private mode or storage disabled: the hint simply shows again next visit.
  }
}

export const createSettingsSlice: StateCreator<SettingsSlice, [], [], SettingsSlice> = (
  set,
  get,
) => ({
  settings: initialSettings,
  hasPossessed: readFlag(HAS_POSSESSED_KEY),
  onboardingSeen: readFlag(ONBOARDING_SEEN_KEY),
  setCalmMode: (calmMode) => set((state) => ({ settings: { ...state.settings, calmMode } })),
  setMuted: (muted) => set((state) => ({ settings: { ...state.settings, muted } })),
  setHighContrast: (highContrast) =>
    set((state) => ({ settings: { ...state.settings, highContrast } })),
  markPossessed: () => {
    if (get().hasPossessed) return;
    writeFlag(HAS_POSSESSED_KEY);
    set({ hasPossessed: true });
  },
  markOnboardingSeen: () => {
    if (get().onboardingSeen) return;
    writeFlag(ONBOARDING_SEEN_KEY);
    set({ onboardingSeen: true });
  },
});

export const selectSettings = (state: SettingsSlice) => state.settings;
export const selectCalmModeSetting = (state: SettingsSlice) => state.settings.calmMode;
export const selectMuted = (state: SettingsSlice) => state.settings.muted;
export const selectHasPossessed = (state: SettingsSlice) => state.hasPossessed;
export const selectOnboardingSeen = (state: SettingsSlice) => state.onboardingSeen;
