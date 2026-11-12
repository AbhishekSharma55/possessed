// The ONLY Zustand store. Built from slices; never create a second store.
import { create } from "zustand";
import { createEvidenceSlice, type EvidenceSlice } from "./slices/evidence-slice";
import { createPossessionSlice, type PossessionSlice } from "./slices/possession-slice";
import { createSceneSlice, type SceneSlice } from "./slices/scene-slice";
import { createSettingsSlice, type SettingsSlice } from "./slices/settings-slice";

export type GameState = SceneSlice & EvidenceSlice & PossessionSlice & SettingsSlice;

export const useGameStore = create<GameState>()((...a) => ({
  ...createSceneSlice(...a),
  ...createEvidenceSlice(...a),
  ...createPossessionSlice(...a),
  ...createSettingsSlice(...a),
}));

// For tests: restore every slice to its initial state.
export function resetGameStore(): void {
  useGameStore.setState(useGameStore.getInitialState(), true);
}
