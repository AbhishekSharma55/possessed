/**
 * Public API of the 3D core. SHARED (label `ui-kit`, both approve).
 * Features import ONLY from "@/world/core" (AGENTS.md §3, §6).
 */
export { Asset, useAsset } from "./Asset";
export {
  FALLBACK_ASSET,
  listAssetKeys,
  resolveAsset,
  type AssetCategory,
  type AssetEntry,
  type AssetKey,
  type AssetKeyList,
  type ResolvedAsset,
} from "./asset-registry";
export { CharacterFigure } from "./CharacterFigure";
export {
  allocateEffectSlots,
  EFFECT_PRIORITIES,
  MAX_ACTIVE_EFFECTS,
  type EffectPriority,
  type EffectSlotRequest,
} from "./effects-budget";
export { useEffectsBudgetStatus, useEffectSlot, type EffectsBudgetStatus } from "./EffectsBudget";
export {
  emotionTints,
  materials,
  mix,
  palette,
  paletteColor,
  type EmotionTintName,
  type PaletteName,
} from "./materials";
export { ROOM_BOUNDS, type RoomBounds } from "./room-bounds";
export {
  DEFAULT_POSE,
  poses,
  resolvePose,
  type Accessory,
  type Pose,
  type PoseKey,
  type Seat,
  type Vec3,
} from "./poses";
export {
  getQualityTier,
  refreshShadows,
  setQualityTier,
  useQualityTier,
  type QualityTier,
} from "./quality";
export { RoomLoader } from "./RoomLoader";
export { SceneCanvas, SceneContent } from "./SceneCanvas";
export { useCalmMode, usePrefersReducedMotion } from "./use-calm-mode";
