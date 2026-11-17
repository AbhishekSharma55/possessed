// Adaptive quality for the focus pass. Depth of field is the one perception effect integrated
// GPUs cannot afford (Intel UHD 630: 47 fps with it, 112 without, at 1080p). If the possessed
// view stays under the frame-rate budget for a sustained window, focus switches off for the
// rest of the session. Fog, ghost text and the emotion grade still carry the perception.
import { useFrame } from "@react-three/fiber";
import { useState } from "react";

/** tech-stack.md: ≥ 50 fps on an integrated GPU. */
export const MIN_FPS = 50;
/** Ignore the first frames after a possession (shader compile, fog fade-in). */
const SETTLE_MS = 1500;
const WINDOW_MS = 2000;

/** True for the whole session once the GPU has proven too slow for depth of field. */
let lowQuality = false;

/** Pure: should focus turn off, given the frames counted in one window? */
export function tooSlow(frames: number, windowMs: number): boolean {
  return (frames * 1000) / windowMs < MIN_FPS;
}

export function useFocusQuality(): boolean {
  const [enabled, setEnabled] = useState(!lowQuality);
  const [state] = useState(() => ({ start: performance.now(), windowStart: 0, frames: 0 }));

  useFrame(() => {
    if (!enabled) return;
    const now = performance.now();
    if (now - state.start < SETTLE_MS) return;
    if (state.windowStart === 0) {
      state.windowStart = now;
      state.frames = 0;
      return;
    }
    state.frames += 1;
    const elapsed = now - state.windowStart;
    if (elapsed < WINDOW_MS) return;
    if (tooSlow(state.frames, elapsed)) {
      lowQuality = true;
      setEnabled(false);
    }
    state.windowStart = now;
    state.frames = 0;
  });

  return enabled;
}
