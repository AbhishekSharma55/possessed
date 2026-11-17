// Dev-only performance telemetry for the S4 test room. This is not game state:
// it is a tiny subscribable written by <PerfProbe> (inside the canvas) and
// read by the DOM readout, so neither side re-renders the 3D tree.
import { useSyncExternalStore } from "react";

export type PerfSample = {
  fps: number;
  /** Draw calls for one whole frame, including every postprocessing pass. */
  drawCalls: number;
  triangles: number;
};

let current: PerfSample | null = null;
const listeners = new Set<() => void>();

export function publishPerfSample(sample: PerfSample) {
  current = sample;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePerfSample(): PerfSample | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
