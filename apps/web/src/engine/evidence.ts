// Collecting evidence. Pure functions. See docs/04-architecture/data-model.md (leak rule).
import type { Scene } from "@possessed/scene-schema";
import type { Progress } from "./progress";

/** True only if the evidence exists and `characterId` is listed in its `visibleTo`. */
export function canInspect(scene: Scene, characterId: string, evidenceId: string): boolean {
  const evidence = scene.evidence.find((item) => item.id === evidenceId);
  return evidence !== undefined && evidence.visibleTo.includes(characterId);
}

/** Idempotent add. Returns a new Progress; returns the same object when nothing changes. */
export function collectEvidence(progress: Progress, evidenceId: string): Progress {
  if (progress.collectedEvidenceIds.has(evidenceId)) {
    return progress;
  }
  return {
    ...progress,
    collectedEvidenceIds: new Set([...progress.collectedEvidenceIds, evidenceId]),
  };
}
