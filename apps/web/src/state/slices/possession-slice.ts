// TODO(A): owned by Person A. Empty typed stub; Person A adds requestPossession and leaveBody.
import type { StateCreator } from "zustand";
import type { GameState } from "../store";

export type PossessionSlice = {
  possessedId: string | null;
};

export const createPossessionSlice: StateCreator<GameState, [], [], PossessionSlice> = () => ({
  possessedId: null,
});
