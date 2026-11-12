// Maps scene asset keys to renderable assets. There are no .glb models yet, so every key maps to a
// stylised primitive ("haunted still life" blockout). When Person A adds models, add a `model` path
// here; features never hardcode /models/... paths (AGENTS.md §6).
import { palette } from "./materials";

export type PrimitiveShape = "box" | "cylinder" | "sphere" | "cone" | "flat";

export type PropAsset = {
  shape: PrimitiveShape;
  /** Width, height, depth in metres. For cylinders: diameter, height, diameter. */
  size: [number, number, number];
  colour: string;
  /** Emissive glow, for candles, screens and lanterns. */
  emissive?: string;
  /** Lift so the object sits on its position instead of being centred on it. */
  sitsOnFloor: boolean;
  /** Path under /models when a real model exists. */
  model?: string;
};

const FALLBACK: PropAsset = { shape: "box", size: [0.4, 0.4, 0.4], colour: palette.mist, sitsOnFloor: false };

const PROPS: Record<string, PropAsset> = {
  door: { shape: "box", size: [0.1, 2.1, 0.95], colour: "#4a3a30", sitsOnFloor: true },
  "kitchen-doorway": { shape: "box", size: [1.1, 2.2, 0.08], colour: "#1c1820", sitsOnFloor: true },
  window: { shape: "box", size: [1.2, 1, 0.06], colour: "#2d3a48", emissive: "#1d2a38", sitsOnFloor: false },
  phone: { shape: "box", size: [0.08, 0.15, 0.015], colour: "#111015", emissive: "#5d7fa8", sitsOnFloor: false },
  laptop: { shape: "box", size: [0.34, 0.02, 0.24], colour: "#55525c", emissive: "#3b4a5c", sitsOnFloor: false },
  note: { shape: "flat", size: [0.15, 0.002, 0.2], colour: palette.bone, sitsOnFloor: false },
  "teacher-note": { shape: "flat", size: [0.18, 0.002, 0.24], colour: palette.bone, sitsOnFloor: false },
  "sticky-note": { shape: "flat", size: [0.08, 0.002, 0.08], colour: "#e8d36a", sitsOnFloor: false },
  gift: { shape: "box", size: [0.25, 0.2, 0.25], colour: palette.curse, sitsOnFloor: false },
  coat: { shape: "box", size: [0.4, 0.8, 0.12], colour: "#3b3446", sitsOnFloor: false },
  shelf: { shape: "box", size: [0.9, 1.6, 0.3], colour: "#4a3a30", sitsOnFloor: true },
  clock: { shape: "cylinder", size: [0.35, 0.05, 0.35], colour: palette.bone, sitsOnFloor: false },
  "jack-o-lantern": { shape: "sphere", size: [0.3, 0.26, 0.3], colour: "#d9781f", emissive: palette.candle, sitsOnFloor: false },
  candle: { shape: "cylinder", size: [0.05, 0.2, 0.05], colour: palette.bone, emissive: palette.candle, sitsOnFloor: false },
  sofa: { shape: "box", size: [2, 0.8, 0.9], colour: "#45324a", sitsOnFloor: true },
  table: { shape: "box", size: [1.6, 0.75, 0.9], colour: "#5a4334", sitsOnFloor: true },
  chair: { shape: "box", size: [0.45, 0.9, 0.45], colour: "#5a4334", sitsOnFloor: true },
  desk: { shape: "box", size: [1.2, 0.75, 0.6], colour: "#5e5245", sitsOnFloor: true },
  speaker: { shape: "box", size: [0.25, 0.4, 0.25], colour: "#1c1a20", sitsOnFloor: false },
  bag: { shape: "box", size: [0.35, 0.4, 0.15], colour: "#3d4a3a", sitsOnFloor: true },
};

/** The asset for a scene object's `assetKey`. Unknown keys get a neutral placeholder block. */
export function assetFor(assetKey: string): PropAsset {
  return PROPS[assetKey] ?? FALLBACK;
}

/** Hook form for components (AGENTS.md §6: `useAsset("mannequin-f-coat")`). */
export function useAsset(assetKey: string): PropAsset {
  return assetFor(assetKey);
}

/** Mannequin colours per model key. */
export function mannequinColour(modelKey: string): string {
  if (modelKey.includes("coat")) return "#6f6a80";
  if (modelKey.includes("hoodie")) return "#5f6c78";
  if (modelKey.includes("student")) return "#7a7366";
  return "#8a8494";
}

/** Whether a pose key is a sitting pose. */
export function isSittingPose(pose: string): boolean {
  return pose.startsWith("sitting") || pose === "head-down-desk";
}
