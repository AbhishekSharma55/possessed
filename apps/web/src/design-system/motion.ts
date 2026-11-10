/**
 * Motion constants for TS/3D code. Same values as the `--dur-*` and `--ease-*`
 * tokens in tokens.css (a parity test enforces this).
 *
 * These are the full-motion values. Calm mode is a branch in the caller:
 * check `useCalmMode()` and use `duration.crossfade` with a fade instead of a
 * camera move (AGENTS.md §4.3).
 */
export const duration = {
  hover: 250,
  ui: 300,
  crossfade: 600,
  shatter: 800,
  leave: 1200,
  possess: 1800,
  curseFlood: 3000,
} as const;

export type DurationName = keyof typeof duration;

/** Cubic-bezier control points, usable with GSAP CustomEase or a bezier helper. */
export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export type EaseName = keyof typeof ease;

/** The same easings as CSS strings, for the Web Animations API. */
export const easeCss: Record<EaseName, string> = {
  out: `cubic-bezier(${ease.out.join(", ")})`,
  inOut: `cubic-bezier(${ease.inOut.join(", ")})`,
};

/** Maps each TS name to its CSS custom property. Used by the parity test. */
export const durationTokens: Record<DurationName, string> = {
  hover: "--dur-hover",
  ui: "--dur-ui",
  crossfade: "--dur-crossfade",
  shatter: "--dur-shatter",
  leave: "--dur-leave",
  possess: "--dur-possess",
  curseFlood: "--dur-curse-flood",
};

export const easeTokens: Record<EaseName, string> = {
  out: "--ease-out",
  inOut: "--ease-in-out",
};

export const motion = { duration, ease, easeCss } as const;
