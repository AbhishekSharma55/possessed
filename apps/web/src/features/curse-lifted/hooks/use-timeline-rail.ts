// Drives the curse-lifted sequence: colour flood, then one step per true-timeline event, then the
// reflection screen. The camera follows `timelineStep` (Person A's camera reads it from the store).
import { useCallback, useEffect, useState } from "react";
import { duration } from "@/design-system";
import { useGameStore } from "@/state/store";

/** One beat of the true-timeline replay. 7 events × 3 s stays inside the 15–25 s target. */
export const TIMELINE_STEP_MS = 3000;

export type RailPhase = "flood" | "rail";

export function useTimelineRail(eventCount: number, calm: boolean): { phase: RailPhase; skip: () => void } {
  const setTimelineStep = useGameStore((s) => s.setTimelineStep);
  const setMode = useGameStore((s) => s.setMode);
  const [phase, setPhase] = useState<RailPhase>("flood");
  const [step, setStep] = useState(0);

  const finish = useCallback(() => {
    setTimelineStep(null);
    setMode("reflection");
  }, [setMode, setTimelineStep]);

  // Phase 1: the colour flood.
  useEffect(() => {
    if (phase !== "flood") return;
    const timer = setTimeout(() => setPhase("rail"), calm ? duration.crossfade : duration.curseFlood);
    return () => clearTimeout(timer);
  }, [phase, calm]);

  // Phase 2: walk the timeline, one event per beat.
  useEffect(() => {
    if (phase !== "rail") return;
    if (step >= eventCount) {
      finish();
      return;
    }
    setTimelineStep(step);
    const timer = setTimeout(() => setStep((s) => s + 1), TIMELINE_STEP_MS);
    return () => clearTimeout(timer);
  }, [phase, step, eventCount, finish, setTimelineStep]);

  // Leaving the screen early (skip) never leaves the camera stuck on the rail.
  useEffect(() => () => setTimelineStep(null), [setTimelineStep]);

  return { phase, skip: finish };
}
