// Allowed roomTemplate / modelKey / pose / iconKey / asset keys for scenes.
// Person A owns this list. Keys must match files in apps/web/public/models.

export const ROOM_TEMPLATES = ["generic-room", "apartment-living", "classroom"] as const;

export const MODEL_KEYS = [
  "mannequin-f-coat",
  "mannequin-f-casual",
  "mannequin-f-student",
  "mannequin-m-casual",
  "mannequin-m-hoodie",
  "mannequin-m-student",
] as const;

export const POSES = [
  "standing-idle",
  "walking-coat-in-hand",
  "standing-on-phone",
  "standing-doorway",
  "sitting-phone",
  "sitting-sofa",
  "sitting-table-laughing",
  "sitting-desk",
  "head-down-desk",
  "thumb-over-phone",
] as const;

export const ICON_KEYS = [
  "phone",
  "note",
  "door",
  "sticky-note",
  "message",
  "laptop",
  "document",
  "clock",
  "gift",
  "doorway",
] as const;

export const OBJECT_ASSET_KEYS = [
  "door",
  "note",
  "phone",
  "coat",
  "gift",
  "shelf",
  "sticky-note",
  "clock",
  "jack-o-lantern",
  "candle",
  "sofa",
  "table",
  "chair",
  "kitchen-doorway",
  "speaker",
  "laptop",
  "desk",
  "teacher-note",
] as const;

export type RoomTemplate = (typeof ROOM_TEMPLATES)[number];
export type ModelKey = (typeof MODEL_KEYS)[number];
export type Pose = (typeof POSES)[number];
export type IconKey = (typeof ICON_KEYS)[number];
export type ObjectAssetKey = (typeof OBJECT_ASSET_KEYS)[number];

export type AssetKind = "room" | "model" | "pose" | "icon" | "object";

const REGISTRY: Record<AssetKind, readonly string[]> = {
  room: ROOM_TEMPLATES,
  model: MODEL_KEYS,
  pose: POSES,
  icon: ICON_KEYS,
  object: OBJECT_ASSET_KEYS,
};

export function isKnownAsset(kind: AssetKind, key: string): boolean {
  return REGISTRY[kind].includes(key);
}
