// Reusable selectors. Always read the store through these, never with no selector.
import type { Assumption, Evidence, PerceptionLayers } from "@possessed/scene-schema";
import { exposureReport, isCurseLifted, type ExposureReportEntry } from "../engine/curse";
import { visibleAssumptions } from "../engine/exposure";
import { overheardProgress, resolvePerception, type OverheardProgress } from "../engine/perception";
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

/** What the possessed character perceives, or null in ghost view. The renderer reads only this. */
export const selectPerception: (state: GameState) => PerceptionLayers | null = memoizeOnInputs(
  (s) => [s.scene, s.possessedId, s.collectedEvidenceIds, s.exposedAssumptionIds],
  (s) =>
    s.scene === null || s.possessedId === null
      ? null
      : resolvePerception(s.scene, s.possessedId, toProgress(s)),
);

export const selectPossessedId = (state: GameState) => state.possessedId;
export const selectHoveredCharacterId = (state: GameState) => state.hoveredCharacterId;
export const selectTransition = (state: GameState) => state.transition;
/** The hovered character in ghost view (name and tagline only are public), or null. */
export const selectHoveredCharacter = (state: GameState) =>
  state.scene?.characters.find((c) => c.id === state.hoveredCharacterId) ?? null;
export const selectSettings = (state: GameState) => state.settings;
export const selectTimelineStep = (state: GameState) => state.timelineStep;

/** The possessed character, for HUD name and emotion. */
export const selectPossessedCharacter = (state: GameState) =>
  state.scene?.characters.find((c) => c.id === state.possessedId) ?? null;

/** Reflection screen data: each exposed assumption with its evidence and reflection. */
export const selectExposureReport: (state: GameState) => ExposureReportEntry[] = memoizeOnInputs(
  (s) => [s.scene, s.exposedAssumptionIds],
  (s) => (s.scene === null ? [] : exposureReport(s.scene, toProgress(s))),
);

const NO_OVERHEARD: OverheardProgress[] = [];

/** Overheard sentences, filled in with the words of every character possessed so far. */
export const selectOverheard: (state: GameState) => OverheardProgress[] = memoizeOnInputs(
  (s) => [s.scene, s.visitedCharacterIds],
  (s) => (s.scene === null ? NO_OVERHEARD : overheardProgress(s.scene, s.visitedCharacterIds)),
);

export const selectGazeTargetObjectId = (state: GameState) => state.gazeTargetObjectId;
export const selectNoticedObjectIds = (state: GameState) => state.noticedObjectIds;
export const selectApproachedCharacterId = (state: GameState) => state.approachedCharacterId;
