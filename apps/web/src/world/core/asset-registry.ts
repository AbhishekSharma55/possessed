/**
 * Asset registry: the only place that knows how an asset key becomes geometry.
 * SHARED (label `ui-kit`). Features and scene JSON use keys only, never paths
 * (AGENTS.md §6). Every key starts as a primitive placeholder; swap an entry to
 * `{ kind: "glb", url }` when the real model lands and callers do not change.
 *
 * `listAssetKeys()` is the fixed list the Your Story AI may choose from
 * (ADR-0004): it must never invent keys outside this file.
 */
import type { ReactElement } from "react";
import type { Material } from "three";
import { materials } from "./materials";
import {
  buildApartmentLiving,
  buildCandle,
  buildFallback,
  buildGiftBox,
  buildMannequin,
  buildPhone,
  type MannequinAccessory,
} from "./placeholder-assets";
import { poses, type Pose } from "./poses";

export type AssetCategory = "room" | "model" | "prop";

export type BuildOptions = {
  pose: Pose;
  /** Override material, e.g. CharacterFigure's per-figure glow material. */
  material?: Material;
};

export type AssetEntry =
  | {
      kind: "primitive";
      category: AssetCategory;
      build: (options: BuildOptions) => ReactElement;
    }
  | {
      kind: "glb";
      category: AssetCategory;
      /** Under `public/models/`, e.g. "/models/mannequin-f-coat.glb". */
      url: string;
    };

const mannequin =
  (scale: number, accessory: MannequinAccessory) =>
  ({ pose, material }: BuildOptions) =>
    buildMannequin(pose, material ?? materials.mannequin, { scale, accessory });

const registry = {
  // Rooms (`setting.roomTemplate`)
  "apartment-living": { kind: "primitive", category: "room", build: buildApartmentLiving },

  // Mannequins (`character.modelKey`), one per Scene 1 character
  "mannequin-f-coat": { kind: "primitive", category: "model", build: mannequin(0.97, "coat") },
  "mannequin-m-phone": { kind: "primitive", category: "model", build: mannequin(1.03, "phone") },
  "mannequin-f-phone": { kind: "primitive", category: "model", build: mannequin(0.95, "phone") },
  "mannequin-m-casual": { kind: "primitive", category: "model", build: mannequin(1, "none") },

  // Props (`object.assetKey`)
  phone: { kind: "primitive", category: "prop", build: buildPhone },
  "gift-box": { kind: "primitive", category: "prop", build: buildGiftBox },
  candle: { kind: "primitive", category: "prop", build: buildCandle },
} as const satisfies Record<string, AssetEntry>;

export type AssetKey = keyof typeof registry;

/** Returned for unknown keys so a typo never crashes the scene. */
export const FALLBACK_ASSET: AssetEntry = {
  kind: "primitive",
  category: "prop",
  build: buildFallback,
};

export type ResolvedAsset = {
  entry: AssetEntry;
  found: boolean;
};

const warnedKeys = new Set<string>();

/** Looks up `key`. Unknown keys return the fallback and warn once. Never throws. */
export function resolveAsset(key: string): ResolvedAsset {
  if (Object.hasOwn(registry, key)) {
    return { entry: registry[key as AssetKey], found: true };
  }
  if (!warnedKeys.has(key)) {
    warnedKeys.add(key);
    console.warn(`[world/core] Unknown asset key "${key}". Rendering the fallback box.`);
  }
  return { entry: FALLBACK_ASSET, found: false };
}

export type AssetKeyList = {
  rooms: string[];
  models: string[];
  props: string[];
  poses: string[];
};

/** Every registered key, grouped. The only keys a scene may use. */
export function listAssetKeys(): AssetKeyList {
  const byCategory = (category: AssetCategory) =>
    Object.entries(registry)
      .filter(([, entry]) => entry.category === category)
      .map(([key]) => key);
  return {
    rooms: byCategory("room"),
    models: byCategory("model"),
    props: byCategory("prop"),
    poses: Object.keys(poses),
  };
}
