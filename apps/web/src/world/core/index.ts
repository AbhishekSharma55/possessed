/**
 * Public API of the 3D core. SHARED (label `ui-kit`, both approve).
 * Features import ONLY from "@/world/core" (AGENTS.md §3, §6).
 */
export {
  emotionTints,
  materials,
  mix,
  palette,
  paletteColor,
  type EmotionTintName,
  type PaletteName,
} from "./materials";
export { SceneCanvas, SceneContent } from "./SceneCanvas";
export { useCalmMode, usePrefersReducedMotion } from "./use-calm-mode";
