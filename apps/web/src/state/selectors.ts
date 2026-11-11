// Reusable selectors. Always read the store through these, never with no selector.
import type { Assumption, Evidence } from "@possessed/scene-schema";
import { exposureReport, isCurseLifted, type ExposureReportEntry } from "../engine/curse";
import { visibleAssumptions } from "../engine/exposure";
import type { Progress } from "../engine/progress";
import type { GameState } from "./store";

export const selectMode = (state: GameState) => state.mode;
export const selectScene = (state: GameState) => state.scene;
export const selectCollectedEvidenceIds = (state: GameState) => state.collectedEvidenceIds;

function toProgress(state: GameState): Progress {
  return {
    collectedEvidenceIds: state.collectedEvidenceIds,
    exposedAssumptionIds: state.exposedAssumptionIds,
    visitedCharacterIds: state.visitedCharacterIds,
  };
}

// Selectors that build arrays must return the same reference while their inputs are unchanged,
// otherwise React re-renders forever. Slice actions replace the Sets, so reference checks suffice.
function memoizeOnInputs<Out>(
  inputs: (state: GameState) => readonly unknown[],
  compute: (state: GameState) => Out,
): (state: GameState) => Out {
  let lastInputs: readonly unknown[] | null = null;
  let lastOutput: Out;
  return (state) => {
    const nextInputs = inputs(state);
    if (lastInputs !== null && nextInputs.every((value, i) => Object.is(value, lastInputs?.[i]))) {
      return lastOutput;
    }
    lastInputs = nextInputs;
    lastOutput = compute(state);
    return lastOutput;
  };
}

/** Full Evidence objects for everything collected, in scene order. */
export const selectCollectedEvidence: (state: GameState) => Evidence[] = memoizeOnInputs(
  (s) => [s.scene, s.collectedEvidenceIds],
  (s) => (s.scene === null ? [] : s.scene.evidence.filter((e) => s.collectedEvidenceIds.has(e.id))),
);

/** Assumptions held by characters the player has possessed. */
export const selectVisibleAssumptions: (state: GameState) => Assumption[] = memoizeOnInputs(
  (s) => [s.scene, s.visitedCharacterIds],
  (s) => (s.scene === null ? [] : visibleAssumptions(s.scene, toProgress(s))),
);

export const selectIsCurseLifted = (state: GameState): boolean =>
  state.scene !== null && isCurseLifted(state.scene, toProgress(state));

/** Reflection screen data: each exposed assumption with its evidence and reflection. */
export const selectExposureReport: (state: GameState) => ExposureReportEntry[] = memoizeOnInputs(
  (s) => [s.scene, s.exposedAssumptionIds],
  (s) => (s.scene === null ? [] : exposureReport(s.scene, toProgress(s))),
);
