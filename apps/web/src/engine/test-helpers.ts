// Shared helpers for scene playthrough tests. Not imported by app code.
import type { Scene } from "@possessed/scene-schema";
import { isCurseLifted } from "./curse";
import { canInspect, collectEvidence } from "./evidence";
import { challenge } from "./exposure";
import { emptyProgress, exposeAssumption, markVisited, type Progress } from "./progress";

/** Possess every character in scene order and collect everything each one can inspect. */
export function visitAndCollectAll(scene: Scene): Progress {
  let progress = emptyProgress();
  for (const character of scene.characters) {
    progress = markVisited(progress, character.id);
    for (const evidence of scene.evidence) {
      if (canInspect(scene, character.id, evidence.id)) {
        progress = collectEvidence(progress, evidence.id);
      }
    }
  }
  return progress;
}

/** Challenges an assumption with exactly its `exposedBy` evidence and records the exposure. */
export function exposeWithExactEvidence(scene: Scene, progress: Progress, assumptionId: string): Progress {
  const assumption = scene.assumptions.find((a) => a.id === assumptionId);
  if (assumption === undefined) {
    throw new Error(`Unknown assumption ${assumptionId}`);
  }
  const outcome = challenge(scene, progress, assumptionId, assumption.exposedBy);
  if (outcome.result !== "exposed") {
    throw new Error(`Expected ${assumptionId} to be exposed, got ${outcome.result}`);
  }
  return exposeAssumption(progress, assumptionId);
}

/** Full playthrough: visit, collect, expose the given assumptions in order. */
export function playThrough(scene: Scene, assumptionIds: readonly string[]): { progress: Progress; lifted: boolean } {
  let progress = visitAndCollectAll(scene);
  for (const id of assumptionIds) {
    progress = exposeWithExactEvidence(scene, progress, id);
  }
  return { progress, lifted: isCurseLifted(scene, progress) };
}
