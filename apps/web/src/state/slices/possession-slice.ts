// Possession state: which character the ghost is inside. Person A owns this slice; a first version
// was added so the full loop is playable. Person A may extend it (transition progress, etc.).
import type { StateCreator } from "zustand";
import type { GameState } from "../store";

export type PossessionSlice = {
  possessedId: string | null;
  /** Enter a character. From ghost view, or switch directly while possessing someone else. */
  requestPossession: (characterId: string) => void;
  /** Return to ghost view. */
  leaveBody: () => void;
};

export const createPossessionSlice: StateCreator<GameState, [], [], PossessionSlice> = (set, get) => ({
  possessedId: null,

  requestPossession: (characterId) => {
    const { scene, mode } = get();
    if (scene === null || !scene.characters.some((c) => c.id === characterId)) {
      return;
    }
    if (mode !== "ghost" && mode !== "possessed") {
      return;
    }
    set({ possessedId: characterId });
    get().markVisited(characterId);
    if (mode === "ghost") {
      get().setMode("possessed");
    }
  },

  leaveBody: () => {
    if (get().mode !== "possessed") {
      return;
    }
    set({ possessedId: null });
    get().setMode("ghost");
  },
});
