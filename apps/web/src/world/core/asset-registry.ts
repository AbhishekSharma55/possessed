/**
 * Asset registry: the only place that knows how an asset key becomes geometry.
 * SHARED (label `ui-kit`). Features and scene JSON use keys only, never paths (AGENTS.md §6).
 *
 * The keys come from `@possessed/scene-schema` (ROOM_TEMPLATES, MODEL_KEYS,
 * OBJECT_ASSET_KEYS, POSES): the schema is the single source of truth, and the
 * `satisfies Record<…>` checks below fail to compile if a schema key has no entry here.
 * Every key starts as a primitive placeholder; swap an entry to `{ kind: "glb", url }`
 * when a real model lands and callers do not change.
 */
import {
  MODEL_KEYS,
  OBJECT_ASSET_KEYS,
  POSES,
  ROOM_TEMPLATES,
  type ModelKey,
  type ObjectAssetKey,
  type RoomTemplate,
} from "@possessed/scene-schema";
import type { ReactElement } from "react";
import type { Material } from "three";
import {
  buildApartmentLiving,
  buildCandle,
  buildChair,
  buildClassroom,
  buildClock,
  buildCoat,
  buildDesk,
  buildDoor,
  buildFallback,
  buildGenericRoom,
  buildGift,
  buildJackOLantern,
  buildKitchenDoorway,
  buildFigure,
  buildLaptop,
  buildNote,
  buildPhone,
  buildShelf,
  buildSofa,
  buildSpeaker,
  buildStickyNote,
  buildTable,
  type FigureBuild,
  type FigureVariant,
} from "./placeholder-assets";
import type { OutfitName } from "./interior-materials";
import type { Pose } from "./poses";

export type AssetCategory = "room" | "model" | "prop";

/** Every key the registry knows: the schema's rooms, models and object assets. */
export type AssetKey = RoomTemplate | ModelKey | ObjectAssetKey;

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

const room = (build: () => ReactElement): AssetEntry => ({
  kind: "primitive",
  category: "room",
  build,
});
const prop = (build: () => ReactElement): AssetEntry => ({
  kind: "primitive",
  category: "prop",
  build,
});
/**
 * A clothed figure. `material` (an override) is ignored: figures keep their own clothing
 * materials, and CharacterFigure adds the hover glow on top.
 */
const human = (
  build: FigureBuild,
  variant: FigureVariant,
  outfit: OutfitName,
  scale: number,
): AssetEntry => ({
  kind: "primitive",
  category: "model",
  build: ({ pose }) => buildFigure(pose, { build, variant, outfit, scale }),
});

const rooms = {
  "generic-room": room(buildGenericRoom),
  "apartment-living": room(buildApartmentLiving),
  classroom: room(buildClassroom),
} satisfies Record<RoomTemplate, AssetEntry>;

const models = {
  "mannequin-f-coat": human("f", "coat", "coat", 0.97),
  "mannequin-f-casual": human("f", "casual", "casualF", 0.95),
  "mannequin-f-student": human("f", "student", "studentF", 0.92),
  "mannequin-m-casual": human("m", "casual", "casualM", 1.02),
  "mannequin-m-hoodie": human("m", "hoodie", "hoodieM", 1.03),
  "mannequin-m-student": human("m", "student", "studentM", 0.97),
} satisfies Record<ModelKey, AssetEntry>;

const props = {
  door: prop(buildDoor),
  note: prop(buildNote),
  phone: prop(buildPhone),
  coat: prop(buildCoat),
  gift: prop(buildGift),
  shelf: prop(buildShelf),
  "sticky-note": prop(buildStickyNote),
  clock: prop(buildClock),
  "jack-o-lantern": prop(buildJackOLantern),
  candle: prop(buildCandle),
  sofa: prop(buildSofa),
  table: prop(buildTable),
  chair: prop(buildChair),
  "kitchen-doorway": prop(buildKitchenDoorway),
  speaker: prop(buildSpeaker),
  laptop: prop(buildLaptop),
  desk: prop(buildDesk),
  "teacher-note": prop(buildNote),
} satisfies Record<ObjectAssetKey, AssetEntry>;

const registry: Readonly<Record<string, AssetEntry>> = { ...rooms, ...models, ...props };

/** Returned for unknown keys so a typo never crashes the scene. */
export const FALLBACK_ASSET: AssetEntry = prop(buildFallback);

export type ResolvedAsset = {
  entry: AssetEntry;
  found: boolean;
};

const warnedKeys = new Set<string>();

/** Looks up `key`. Unknown keys return the fallback and warn once. Never throws. */
export function resolveAsset(key: string): ResolvedAsset {
  const entry = Object.hasOwn(registry, key) ? registry[key] : undefined;
  if (entry) return { entry, found: true };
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

/** Every key a scene may use, grouped. The same lists the schema validates against. */
export function listAssetKeys(): AssetKeyList {
  return {
    rooms: [...ROOM_TEMPLATES],
    models: [...MODEL_KEYS],
    props: [...OBJECT_ASSET_KEYS],
    poses: [...POSES],
  };
}
