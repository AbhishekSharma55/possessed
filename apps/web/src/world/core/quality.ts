/**
 * Adaptive quality for the one canvas. SHARED (label `ui-kit`).
 *
 * The scene starts at full quality. If the frame rate stays under the budget (tech-stack.md:
 * ≥ 50 fps on an integrated GPU) for a sustained window, quality steps down one tier, and it
 * never climbs back during the session, so the picture never flip-flops.
 *
 * - tier 2 (full): resolution 1×, bloom, film grain, soft shadows, every light.
 * - tier 1 (reduced): resolution 0.85×, cheaper bloom, no grain, fewer point lights.
 * - tier 0 (minimal): resolution 0.65×, no bloom, no shadows, one warm light.
 *
 * Pure state plus a tiny subscription, so lights, effects and the renderer can all follow it.
 */
import { useSyncExternalStore } from "react";

export type QualityTier = 0 | 1 | 2;

/** Frames per second the scene must hold (tech-stack.md). */
export const QUALITY_MIN_FPS = 48;
/** Below this, drop straight to the minimal tier instead of one step at a time. */
export const QUALITY_FLOOR_FPS = 20;
/** Ignore the first frames after start-up or a tier change (shader compile, scene load). */
export const QUALITY_SETTLE_MS = 2500;
export const QUALITY_WINDOW_MS = 2500;

/** Device pixel ratio cap for each tier. */
export const TIER_DPR: Record<QualityTier, number> = { 2: 1, 1: 0.85, 0: 0.65 };

let tier: QualityTier = 2;
const listeners = new Set<() => void>();

export function getQualityTier(): QualityTier {
  return tier;
}

export function setQualityTier(next: QualityTier): void {
  if (next === tier) return;
  tier = next;
  for (const listener of listeners) listener();
}

/** One step down, if possible. Returns the new tier. */
export function lowerQuality(): QualityTier {
  if (tier > 0) setQualityTier((tier - 1) as QualityTier);
  return tier;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The current tier; re-renders when it changes. */
export function useQualityTier(): QualityTier {
  return useSyncExternalStore(subscribe, getQualityTier, getQualityTier);
}

/** Pure: did this window run below the budget? */
export function belowBudget(frames: number, windowMs: number, minFps = QUALITY_MIN_FPS): boolean {
  return windowMs > 0 && (frames * 1000) / windowMs < minFps;
}

// ---------------------------------------------------------------------------
// Static shadows: the scene is frozen, so the shadow map is drawn only when something that
// casts a shadow appears, disappears or moves (a scene load, a figure hidden while possessed).
// ---------------------------------------------------------------------------

let shadowFrames = 0;

/** Redraw the shadow map for the next few frames (covers objects that mount a little later). */
export function refreshShadows(frames = 8): void {
  shadowFrames = Math.max(shadowFrames, frames);
}

/** Called once per frame by the canvas. True while the shadow map should be redrawn. */
export function consumeShadowRefresh(): boolean {
  if (shadowFrames <= 0) return false;
  shadowFrames -= 1;
  return true;
}
