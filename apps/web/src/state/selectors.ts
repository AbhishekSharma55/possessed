// Reusable selectors. Always read the store through these, never with no selector.
import type { GameState } from "./store";

export const selectMode = (state: GameState) => state.mode;
export const selectScene = (state: GameState) => state.scene;
export const selectCollectedEvidenceIds = (state: GameState) => state.collectedEvidenceIds;
