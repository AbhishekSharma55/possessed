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
export { poses, resolvePose, type Pose, type PoseKey, type Vec3 } from "./poses";
export { RoomLoader } from "./RoomLoader";
export { SceneCanvas, SceneContent } from "./SceneCanvas";
export { useCalmMode, usePrefersReducedMotion } from "./use-calm-mode";
