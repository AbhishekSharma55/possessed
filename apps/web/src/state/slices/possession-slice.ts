// Possession state: which character the ghost is inside, which one the pointer or keyboard
// is on in ghost view, and the possession transition in progress. Owned by Person A.
// Person B's inspect and Grimoire read `possessedId` through `selectPerception`.
//
// Flow: the UI calls `startPossession` / `startLeave`. The CameraDirector plays the
// transition, calls `requestPossession` / `leaveBody` at its peak, then `finishTransition`.
import type { StateCreator } from "zustand";
import type { GameState } from "../store";

export type PossessionTransition =
  { kind: "dive"; targetId: string } | { kind: "leave"; targetId: null };

export type PossessionSlice = {
  possessedId: string | null;
  /** The character under the pointer (or keyboard focus) in ghost view, for glow and hover card. */
  hoveredCharacterId: string | null;
  /** The transition being played, or null. Input that would start another one is ignored. */
  transition: PossessionTransition | null;
  /** Ask to enter a character with the dive transition (ghost view, or switching bodies). */
  startPossession: (characterId: string) => void;
  /** Ask to leave the body with the reverse transition. */
  startLeave: () => void;
  finishTransition: () => void;
  /** Enter a character immediately. From ghost view, or switch directly while possessed. */
  requestPossession: (characterId: string) => void;
  /** Return to ghost view immediately. */
  leaveBody: () => void;
  setHoveredCharacter: (characterId: string | null) => void;
};

export const createPossessionSlice: StateCreator<GameState, [], [], PossessionSlice> = (
  set,
  get,
) => ({
  possessedId: null,
  hoveredCharacterId: null,
  transition: null,
  startPossession: (characterId) => {
    const { scene, mode, transition, possessedId } = get();
    if (transition !== null || characterId === possessedId) return;
    if (scene === null || !scene.characters.some((c) => c.id === characterId)) return;
    if (mode !== "ghost" && mode !== "possessed") return;
    set({ transition: { kind: "dive", targetId: characterId }, hoveredCharacterId: null });
  },
  startLeave: () => {
    const { mode, transition } = get();
    if (transition !== null || mode !== "possessed") return;
    set({ transition: { kind: "leave", targetId: null } });
  },
  finishTransition: () => {
    if (get().transition !== null) set({ transition: null });
  },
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
    get().markPossessed();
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
