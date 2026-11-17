// Timing of the possession transition (design.md "Transition timeline"), as pure functions.
//
//   dive  (1.8 s): ease towards the head, darken from 0.6 s, peak at 0.9 s (possess + snap to
//                  the viewpoint), settle and clear by 1.5 s.
//   leave (1.2 s): the reverse, faster. Leaves the body at 0.48 s.
//   calm  (0.6 s): no camera move. Fade to void, swap at the midpoint, fade back.
import { duration, ease } from "@/design-system";

export type TransitionKind = "dive" | "leave";

export type TransitionPlan = {
  durationMs: number;
  /** When the state swap happens: possess (dive) or leave the body (leave). */
  peakMs: number;
};

export function transitionPlan(kind: TransitionKind, calm: boolean): TransitionPlan {
  if (calm) return { durationMs: duration.crossfade, peakMs: duration.crossfade / 2 };
  if (kind === "dive") return { durationMs: duration.possess, peakMs: duration.possess / 2 };
  return { durationMs: duration.leave, peakMs: duration.leave * 0.4 };
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** 0 at `startMs`, 1 at `endMs`, clamped. */
export function phase(elapsedMs: number, startMs: number, endMs: number): number {
  return endMs <= startMs
    ? elapsedMs >= endMs
      ? 1
      : 0
    : clamp01((elapsedMs - startMs) / (endMs - startMs));
}

/** CSS-style cubic-bezier easing (control points from motion.ts), solved for x by bisection. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const sample = (a: number, b: number, s: number) =>
    3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3;
  return (t) => {
    const x = clamp01(t);
    if (x === 0 || x === 1) return x;
    let low = 0;
    let high = 1;
    let s = x;
    for (let i = 0; i < 24; i += 1) {
      s = (low + high) / 2;
      if (sample(x1, x2, s) < x) low = s;
      else high = s;
    }
    return sample(y1, y2, s);
  };
}

export const easeInOut = cubicBezier(...ease.inOut);
export const easeOut = cubicBezier(...ease.out);

/**
 * How dark the veil over the 3D view is (0 clear, 1 void). The darkness hides the camera
 * snap at the peak. Never flashes: one rise and one fall per transition.
 */
export function veilOpacity(kind: TransitionKind, calm: boolean, elapsedMs: number): number {
  const { durationMs, peakMs } = transitionPlan(kind, calm);
  if (calm) {
    return elapsedMs <= peakMs
      ? phase(elapsedMs, 0, peakMs)
      : 1 - phase(elapsedMs, peakMs, durationMs);
  }
  if (kind === "dive") {
    const rise = phase(elapsedMs, 600, peakMs);
    const fall = phase(elapsedMs, peakMs, 1500);
    return 0.85 * (elapsedMs <= peakMs ? rise : 1 - fall);
  }
  const rise = phase(elapsedMs, peakMs - 200, peakMs);
  const fall = phase(elapsedMs, peakMs, peakMs + 300);
  return 0.55 * (elapsedMs <= peakMs ? rise : 1 - fall);
}

/**
 * Strength (0..1) of the distortion pass: chromatic aberration, radial blur and desaturation.
 * Dive: rises from 0.6 s to the 0.9 s peak, settles back to 0 by 1.5 s (design.md timeline).
 * Leave: a weaker pulse around its peak. Calm mode: always 0 (no distortion at all).
 */
export function distortionStrength(kind: TransitionKind, calm: boolean, elapsedMs: number): number {
  if (calm) return 0;
  const { peakMs } = transitionPlan(kind, false);
  if (kind === "dive") {
    if (elapsedMs <= peakMs) return easeInOut(phase(elapsedMs, 600, peakMs));
    return 1 - easeOut(phase(elapsedMs, peakMs, 1500));
  }
  if (elapsedMs <= peakMs) return 0.5 * phase(elapsedMs, peakMs - 250, peakMs);
  return 0.5 * (1 - phase(elapsedMs, peakMs, peakMs + 350));
}
