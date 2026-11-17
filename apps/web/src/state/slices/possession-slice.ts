// Possession state: which character the ghost is inside, and which one the pointer or
// keyboard is on in ghost view. Owned by Person A. Person B's inspect and Grimoire read
// `possessedId` through `selectPerception`.
import type { StateCreator } from "zustand";
import type { GameState } from "../store";

export type PossessionSlice = {
  possessedId: string | null;
  /** The character under the pointer (or keyboard focus) in ghost view, for glow and hover card. */
  hoveredCharacterId: string | null;
  /** Enter a character. From ghost view, or switch directly while possessing someone else. */
  requestPossession: (characterId: string) => void;
  /** Return to ghost view. */
  leaveBody: () => void;
  setHoveredCharacter: (characterId: string | null) => void;
};

export const createPossessionSlice: StateCreator<GameState, [], [], PossessionSlice> = (
  set,
  get,
) => ({
  possessedId: null,
  hoveredCharacterId: null,
  requestPossession: (characterId) => {
    const { scene, mode } = get();
    if (scene === null || !scene.characters.some((c) => c.id === characterId)) {
      return;
    }
    if (mode !== "ghost" && mode !== "possessed") {
      return;
    }
    set({ possessedId: characterId, hoveredCharacterId: null });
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
  setHoveredCharacter: (characterId) => {
    if (get().hoveredCharacterId === characterId) return;
    set({ hoveredCharacterId: characterId });
  },
});
