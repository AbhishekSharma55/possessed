// The curse: when it lifts, and what the reflection screen shows. Pure functions.
import type { Assumption, Evidence, Scene } from "@possessed/scene-schema";
import type { Progress } from "./progress";

/** True when every `curse.requiredAssumptionIds` entry has been exposed. */
export function isCurseLifted(scene: Scene, progress: Progress): boolean {
  return scene.curse.requiredAssumptionIds.every((id) => progress.exposedAssumptionIds.has(id));
}

export type ExposureReportEntry = {
  assumption: Assumption;
  evidence: Evidence[];
  reflection: string;
};

/** One entry per exposed assumption, in scene order, for the reflection screen. */
export function exposureReport(scene: Scene, progress: Progress): ExposureReportEntry[] {
  return scene.assumptions
    .filter((assumption) => progress.exposedAssumptionIds.has(assumption.id))
    .map((assumption) => ({
      assumption,
      evidence: assumption.exposedBy.flatMap((evidenceId) => {
        const item = scene.evidence.find((e) => e.id === evidenceId);
        return item === undefined ? [] : [item];
      }),
      reflection: assumption.reflection,
    }));
}
