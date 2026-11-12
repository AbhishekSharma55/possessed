// Motion constants for TypeScript. Same values as the --dur-* and --ease-* tokens in tokens.css.

export const motion = {
  hover: 250,
  ui: 300,
  collect: 600,
  crossfade: 600,
  shatter: 800,
  leave: 1200,
  possess: 1800,
  curseFlood: 3000,
  /** How long a toast stays on screen. */
  toast: 3200,
  /** Idle time before the Grimoire offers a hint (Req 4.1 of evidence-and-curse). */
  idleHint: 90_000,
  /** One beat of the true-timeline replay. 7 events × 3 s stays inside the 15–25 s target. */
  timelineStep: 3000,
} as const;

export const easing = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
} as const;

/** Exponential smoothing factor for per-frame camera easing, from a time constant in ms. */
export function smoothing(deltaSeconds: number, timeConstantMs: number): number {
  return 1 - Math.exp(-(deltaSeconds * 1000) / timeConstantMs);
}
