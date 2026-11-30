// Evidence progress: collected evidence, exposed assumptions and visited characters.
// Slice actions call the pure functions in engine/; they hold no game rules themselves.
import type { StateCreator } from "zustand";
import { canInspect, collectEvidence } from "../../engine/evidence";
import { isCurseLifted } from "../../engine/curse";
import { challenge as challengeEngine, nextHint, type ChallengeResult, type Hint } from "../../engine/exposure";
import { exposeAssumption, markVisited as markVisitedEngine, type Progress } from "../../engine/progress";
import { markSceneCompleted } from "../completion-storage";
import type { GameState } from "../store";

export type InspectOutcome = "collected" | "already-collected" | "not-visible";

export type EvidenceSlice = {
  collectedEvidenceIds: Set<string>;
  exposedAssumptionIds: Set<string>;
  visitedCharacterIds: Set<string>;
  /** Clock reading of the last visit, collect or expose. The UI idle timer compares against it. */
  lastProgressAt: number;
  /** Called by `requestPossession` (possession slice) each time a body is entered. */
  markVisited: (characterId: string) => void;
  inspect: (evidenceId: string) => InspectOutcome;
  challenge: (assumptionId: string, evidenceIds: readonly string[]) => ChallengeResult;
  requestHint: () => Hint | null;
  resetProgress: () => void;
};

// The store is not an engine module, so it may read the clock. Tests replace it with setClock.
let clock: () => number = () => Date.now();

/** For tests: replace the clock used for `lastProgressAt`. */
export function setClock(next: () => number): void {
  clock = next;
}

function toProgress(state: GameState): Progress {
  return {
    collectedEvidenceIds: state.collectedEvidenceIds,
    exposedAssumptionIds: state.exposedAssumptionIds,
    visitedCharacterIds: state.visitedCharacterIds,
  };
}

export const createEvidenceSlice: StateCreator<GameState, [], [], EvidenceSlice> = (set, get) => ({
  collectedEvidenceIds: new Set<string>(),
  exposedAssumptionIds: new Set<string>(),
  visitedCharacterIds: new Set<string>(),
  lastProgressAt: 0,

  markVisited: (characterId) => {
    const before = toProgress(get());
    const after = markVisitedEngine(before, characterId);
    if (after === before) {
      return;
    }
    set({ visitedCharacterIds: new Set(after.visitedCharacterIds), lastProgressAt: clock() });
  },

  inspect: (evidenceId) => {
    const { scene, possessedId } = get();
    if (scene === null || possessedId === null || !canInspect(scene, possessedId, evidenceId)) {
      return "not-visible";
    }
    const before = toProgress(get());
    const after = collectEvidence(before, evidenceId);
    if (after === before) {
      return "already-collected";
    }
    set({ collectedEvidenceIds: new Set(after.collectedEvidenceIds), lastProgressAt: clock() });
    return "collected";
  },

  challenge: (assumptionId, evidenceIds) => {
    const { scene } = get();
    if (scene === null) {
      throw new Error("challenge: no scene is loaded");
    }
    const outcome = challengeEngine(scene, toProgress(get()), assumptionId, evidenceIds);
    if (outcome.result !== "exposed") {
      return outcome;
    }
    const after = exposeAssumption(toProgress(get()), assumptionId);
    set({ exposedAssumptionIds: new Set(after.exposedAssumptionIds), lastProgressAt: clock() });
    if (isCurseLifted(scene, after)) {
      markSceneCompleted(scene.id);
      // Challenges happen in the Grimoire, the only mode that may enter curse-lifted.
      if (get().mode === "grimoire") {
        get().setMode("curse-lifted");
      }
    }
    return outcome;
  },

  requestHint: () => {
    const { scene } = get();
    return scene === null ? null : nextHint(scene, toProgress(get()));
  },

  resetProgress: () =>
    set({
      collectedEvidenceIds: new Set<string>(),
      exposedAssumptionIds: new Set<string>(),
      visitedCharacterIds: new Set<string>(),
      lastProgressAt: clock(),
    }),
});
