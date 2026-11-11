// Exposing assumptions: challenge outcomes, which assumptions are listed, and hints. Pure functions.
import type { Assumption, Scene } from "@possessed/scene-schema";
import { isCurseLifted } from "./curse";
import type { Progress } from "./progress";

export type ChallengeResult =
  | { result: "exposed" }
  | { result: "incomplete"; hint: string }
  | { result: "wrong"; hint: string }
  | { result: "already-exposed" };

export const INCOMPLETE_HINT = "Someone else saw more of this…";
export const WRONG_HINT = "This doesn't touch that belief.";

function findAssumption(scene: Scene, assumptionId: string): Assumption {
  const assumption = scene.assumptions.find((a) => a.id === assumptionId);
  if (assumption === undefined) {
    throw new Error(`challenge: assumption "${assumptionId}" does not exist in scene "${scene.id}"`);
  }
  return assumption;
}

/**
 * Applies evidence to an assumption.
 * Evidence the player has not collected is ignored, as if it were not provided.
 */
export function challenge(
  scene: Scene,
  progress: Progress,
  assumptionId: string,
  evidenceIds: readonly string[],
): ChallengeResult {
  const assumption = findAssumption(scene, assumptionId);
  if (progress.exposedAssumptionIds.has(assumption.id)) {
    return { result: "already-exposed" };
  }
  const provided = new Set(evidenceIds.filter((id) => progress.collectedEvidenceIds.has(id)));
  const matched = assumption.exposedBy.filter((id) => provided.has(id)).length;
  if (matched === assumption.exposedBy.length) {
    return { result: "exposed" };
  }
  if (matched > 0) {
    return { result: "incomplete", hint: INCOMPLETE_HINT };
  }
  return { result: "wrong", hint: WRONG_HINT };
}

/** Only assumptions held by a character the player has possessed at least once (Req 2.3). */
export function visibleAssumptions(scene: Scene, progress: Progress): Assumption[] {
  return scene.assumptions.filter((a) => progress.visitedCharacterIds.has(a.heldBy));
}

export type Hint =
  | { kind: "visit-character"; characterId: string }
  | { kind: "find-evidence"; objectId: string; characterId: string }
  | { kind: "try-challenge"; assumptionId: string };

/**
 * Picks the next nudge, in this order:
 * 1. a character the player has not possessed yet,
 * 2. an uncollected evidence item needed for the first unexposed key assumption,
 * 3. that assumption, once all of its evidence is collected.
 * Returns null when the curse is lifted. Hint wording lives in the UI copy.
 */
export function nextHint(scene: Scene, progress: Progress): Hint | null {
  if (isCurseLifted(scene, progress)) {
    return null;
  }

  const unvisited = scene.characters.find((c) => !progress.visitedCharacterIds.has(c.id));
  if (unvisited !== undefined) {
    return { kind: "visit-character", characterId: unvisited.id };
  }

  const target = scene.assumptions.find(
    (a) => a.importance === "key" && !progress.exposedAssumptionIds.has(a.id),
  );
  if (target === undefined) {
    return null;
  }

  for (const evidenceId of target.exposedBy) {
    if (progress.collectedEvidenceIds.has(evidenceId)) {
      continue;
    }
    const evidence = scene.evidence.find((e) => e.id === evidenceId);
    const viewer = evidence?.visibleTo[0];
    if (evidence !== undefined && viewer !== undefined) {
      return { kind: "find-evidence", objectId: evidence.objectId, characterId: viewer };
    }
  }

  return { kind: "try-challenge", assumptionId: target.id };
}
