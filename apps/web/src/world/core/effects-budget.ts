/**
 * Effects budget allocation (pure). SHARED (label `ui-kit`).
 * At most 4 postprocessing effects run at once; priority is
 * fog > focus > ghost text > emotion grade (perspective-system.md rule 5).
 * Anything else ("other") ranks after those.
 */
export const EFFECT_PRIORITIES = ["fog", "focus", "ghost-text", "emotion-grade", "other"] as const;

export type EffectPriority = (typeof EFFECT_PRIORITIES)[number];

export const MAX_ACTIVE_EFFECTS = 4;

export type EffectSlotRequest = {
  id: string;
  priority: EffectPriority;
  /** Registration order; breaks ties so allocation is stable. */
  order: number;
};

function rank(priority: EffectPriority): number {
  return EFFECT_PRIORITIES.indexOf(priority);
}

/**
 * The requests that get a slot, in render order (highest priority first).
 * Ties keep registration order. Deterministic and side-effect free.
 */
export function allocateEffectSlots<T extends EffectSlotRequest>(
  requests: readonly T[],
  max: number = MAX_ACTIVE_EFFECTS,
): T[] {
  return [...requests]
    .sort((a, b) => rank(a.priority) - rank(b.priority) || a.order - b.order)
    .slice(0, Math.max(0, max));
}
