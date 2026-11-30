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

/**
 * Inspects `objectId` as the possessed character, outside React (the Enter key, a click on
 * the canvas). Only evidence in PerceptionLayers.inspectables is ever touched (leak rule).
 */
export function inspectObject(objectId: string): InspectObjectResult {
  const state = useGameStore.getState();
  const layers = selectPerception(state);
  if (layers === null) return "not-visible";
  const outcomes = layers.inspectables
    .filter((item) => item.objectId === objectId)
    .map((item) => state.inspect(item.evidenceId));
  return combineOutcomes(outcomes);
}

export function useInspect(): (objectId: string) => InspectObjectResult {
  return useCallback((objectId: string) => inspectObject(objectId), []);
}
