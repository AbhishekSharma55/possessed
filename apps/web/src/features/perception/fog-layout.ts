// Where the mist goes: a cluster of soft puffs around every blind-spot object.
// Pure and seeded, so the same scene always gets the same fog. Inputs are
// PerceptionLayers.blindSpots plus public object layout (leak rule).
import type { SceneObject } from "@possessed/scene-schema";
import type { Vec3 } from "@/world/core";

/** Rough size of each prop, so the mist covers it: [radius, height] in metres. */
const PROP_SIZE: Record<string, readonly [number, number]> = {
  door: [0.6, 2.2],
  "kitchen-doorway": [0.75, 2.2],
  table: [0.95, 0.8],
  desk: [0.65, 0.8],
  sofa: [1.0, 0.9],
  shelf: [0.75, 1.3],
  chair: [0.35, 0.95],
  speaker: [0.25, 0.45],
  clock: [0.3, 0.5],
  coat: [0.3, 0.8],
  laptop: [0.25, 0.25],
  gift: [0.2, 0.25],
  phone: [0.15, 0.15],
  "sticky-note": [0.12, 0.12],
  note: [0.18, 0.1],
  "teacher-note": [0.18, 0.1],
  candle: [0.12, 0.25],
  "jack-o-lantern": [0.2, 0.3],
};
const DEFAULT_SIZE = [0.4, 0.6] as const;

/** Objects hung on a wall or held up: their position is not their base. */
const CENTRED_ON_POSITION = new Set(["clock", "coat", "phone", "sticky-note"]);

export type MistPuff = {
  objectId: string;
  position: Vec3;
  /** Width of the puff's square sprite, metres. */
  size: number;
  /** Drift phase, radians. */
  phase: number;
};

/** Small seeded PRNG (mulberry32). */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * More puffs for bigger objects, between 3 and 7. Each puff is a large transparent sprite that
 * is shaded on every pixel it covers, so fewer, softer puffs cost far less on integrated GPUs.
 */
export function puffCount(radius: number, height: number): number {
  return Math.max(3, Math.min(7, Math.round((radius * 2 + height) * 2.5)));
}

export function mistPuffs(
  objects: readonly SceneObject[],
  blindSpots: readonly string[],
): MistPuff[] {
  const blind = new Set(blindSpots);
  const puffs: MistPuff[] = [];
  for (const object of objects) {
    if (!blind.has(object.id)) continue;
    const [radius, height] = PROP_SIZE[object.assetKey] ?? DEFAULT_SIZE;
    const random = createRandom(hash(object.id));
    const [x, y, z] = object.position;
    const baseY = CENTRED_ON_POSITION.has(object.assetKey) ? y - height / 2 : y;
    const count = puffCount(radius, height);
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const spread = radius * (0.2 + random() * 0.6);
      puffs.push({
        objectId: object.id,
        position: [
          x + Math.cos(angle) * spread,
          baseY + height * (0.15 + random() * 0.75),
          z + Math.sin(angle) * spread,
        ],
        size: Math.max(radius * 1.4, height * 0.75) * (1.6 + random() * 0.8),
        phase: random() * Math.PI * 2,
      });
    }
  }
  return puffs;
}
