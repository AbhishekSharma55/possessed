// Public API of the shared 3D core. Features import ONLY from here.
export { SceneCanvas, type SceneCanvasProps } from "./SceneCanvas";
export { RoomLoader, type RoomLoaderProps } from "./RoomLoader";
export { PropMesh, type PropLook, type PropMeshProps } from "./PropMesh";
export { CharacterFigure, type CharacterFigureProps } from "./CharacterFigure";
export { CameraRig, type CameraRigProps, type CameraTarget } from "./CameraRig";
export { EffectsBudgetProvider, useEffectSlot, activeEffects, EFFECT_PRIORITY, MAX_ACTIVE_EFFECTS } from "./EffectsBudget";
export { useAsset, assetFor, mannequinColour, isSittingPose, type PropAsset } from "./asset-registry";
export { useCalmMode } from "./use-calm-mode";
export { palette, emotionTint, roomColours } from "./materials";
