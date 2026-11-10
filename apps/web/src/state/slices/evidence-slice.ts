// Evidence progress: which evidence is collected and which assumptions are exposed.
import type { StateCreator } from "zustand";
import type { GameState } from "../store";

export type EvidenceSlice = {
  collectedEvidenceIds: Set<string>;
  exposedAssumptionIds: Set<string>;
  resetProgress: () => void;
  // TODO(B1): collectEvidence(evidenceId), calls engine/evidence.ts (week 2).
  // TODO(B2): challenge(assumptionId, evidenceId), calls engine/exposure.ts (week 2).
};

export const createEvidenceSlice: StateCreator<GameState, [], [], EvidenceSlice> = (set) => ({
  collectedEvidenceIds: new Set<string>(),
  exposedAssumptionIds: new Set<string>(),
  resetProgress: () =>
    set({ collectedEvidenceIds: new Set<string>(), exposedAssumptionIds: new Set<string>() }),
});
