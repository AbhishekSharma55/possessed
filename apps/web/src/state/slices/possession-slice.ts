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
  /**
   * The inspectable object under the centre of the possessed character's gaze, or null.
   * Set by the CameraDirector from PerceptionLayers.inspectables only (leak rule).
   */
  gazeTargetObjectId: string | null;
  /** Objects whose clue the player has already looked at in this scene ("You noticed"). */
  noticedObjectIds: ReadonlySet<string>;
  setGazeTarget: (objectId: string | null) => void;
  /** In ghost view: the character the ghost has drifted close to and faces, or null. */
  approachedCharacterId: string | null;
  setApproachedCharacter: (characterId: string | null) => void;
};

/** Fresh gaze and approach state, for a new scene or a new body. */
export const NO_GAZE = { gazeTargetObjectId: null, approachedCharacterId: null } as const;

export const createPossessionSlice: StateCreator<GameState, [], [], PossessionSlice> = (
  set,
  get,
) => ({
  possessedId: null,
  hoveredCharacterId: null,
  transition: null,
  gazeTargetObjectId: null,
  noticedObjectIds: new Set<string>(),
  approachedCharacterId: null,
  setGazeTarget: (objectId) => {
    const { gazeTargetObjectId, noticedObjectIds } = get();
    if (gazeTargetObjectId === objectId) return;
    if (objectId === null || noticedObjectIds.has(objectId)) {
      set({ gazeTargetObjectId: objectId });
      return;
    }
    set({ gazeTargetObjectId: objectId, noticedObjectIds: new Set([...noticedObjectIds, objectId]) });
  },
  setApproachedCharacter: (characterId) => {
    if (get().approachedCharacterId === characterId) return;
    set({ approachedCharacterId: characterId });
  },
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
    set({ possessedId: characterId, hoveredCharacterId: null, ...NO_GAZE });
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
    set({ possessedId: null, ...NO_GAZE });
    get().setMode("ghost");
  },
  setHoveredCharacter: (characterId) => {
    if (get().hoveredCharacterId === characterId) return;
    set({ hoveredCharacterId: characterId });
  },
});
