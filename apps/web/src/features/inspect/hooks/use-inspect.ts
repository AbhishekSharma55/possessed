// Inspecting an object collects every evidence item on it that the possessed character can see.
import { useCallback } from "react";
import type { InspectOutcome } from "@/state/slices/evidence-slice";
import { selectPerception } from "@/state/selectors";
import { useGameStore } from "@/state/store";

export type InspectObjectResult = "collected" | "already-collected" | "not-visible";

/** Combines per-evidence outcomes: anything new wins, then "already", else not visible. */
export function combineOutcomes(outcomes: readonly InspectOutcome[]): InspectObjectResult {
  if (outcomes.includes("collected")) return "collected";
  if (outcomes.includes("already-collected")) return "already-collected";
  return "not-visible";
}

export function useInspect(): (objectId: string) => InspectObjectResult {
  const inspect = useGameStore((s) => s.inspect);
  return useCallback(
    (objectId: string) => {
      const layers = selectPerception(useGameStore.getState());
      if (layers === null) return "not-visible";
      const outcomes = layers.inspectables
        .filter((item) => item.objectId === objectId)
        .map((item) => inspect(item.evidenceId));
      return combineOutcomes(outcomes);
    },
    [inspect],
  );
}
