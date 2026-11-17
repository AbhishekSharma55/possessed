/**
 * Colours and shared materials for 3D code. SHARED (label `ui-kit`).
 * Hex values are the same as `design-system/tokens.css` (a parity test enforces
 * this). Shaders and materials read colours from here, never raw hex
 * (AGENTS.md §4.1, §6).
 */
import { Color, MeshStandardMaterial } from "three";

export const palette = {
  void: "#0B0A10",
  voidRaised: "#15131D",
  mist: "#8D8A99",
  bone: "#E9E4D8",
  candle: "#F2A541",
  ecto: "#7FE0C4",
  curse: "#9B2D4A",
  truth: "#F7F1E1",
} as const;

export type PaletteName = keyof typeof palette;

/** Emotion tints for the colour grade (10–20% strength). `neutral` has none. */
export const emotionTints = {
  hurt: "#4A6FA5",
  distracted: "#7A8B74",
  happy: "#E8B04B",
  uneasy: "#6B5B95",
  defensive: "#A0522D",
  anxious: "#5F9EA0",
} as const;

export type EmotionTintName = keyof typeof emotionTints;

/** CSS custom property for each colour. Used by the parity test. */
export const paletteTokens: Record<PaletteName, string> = {
  void: "--void",
  voidRaised: "--void-raised",
  mist: "--mist",
  bone: "--bone",
  candle: "--candle",
  ecto: "--ecto",
  curse: "--curse",
  truth: "--truth",
};

export const emotionTintTokens: Record<EmotionTintName, string> = {
  hurt: "--emotion-hurt",
  distracted: "--emotion-distracted",
  happy: "--emotion-happy",
  uneasy: "--emotion-uneasy",
  defensive: "--emotion-defensive",
  anxious: "--emotion-anxious",
};

/** A three.js Color for a palette entry (new instance; safe to mutate). */
export function paletteColor(name: PaletteName): Color {
  return new Color(palette[name]);
}

/** `from` moved `amount` (0–1) of the way towards `to`. */
export function mix(from: PaletteName, to: PaletteName, amount: number): Color {
  return paletteColor(from).lerp(paletteColor(to), amount);
}

/**
 * Shared materials. Reuse these instead of creating per-mesh materials, so the
 * renderer can batch draw calls. Do not mutate them from a feature; clone first.
 */
export const materials = {
  floor: new MeshStandardMaterial({ color: palette.voidRaised, roughness: 0.95 }),
  wall: new MeshStandardMaterial({ color: palette.mist, roughness: 1 }),
  // Props are palette colours darkened towards void (no extra hex values).
  wood: new MeshStandardMaterial({ color: mix("candle", "void", 0.65), roughness: 0.8 }),
  fabric: new MeshStandardMaterial({ color: mix("mist", "void", 0.55), roughness: 1 }),
  mannequin: new MeshStandardMaterial({ color: palette.bone, roughness: 0.7 }),
  /** Small accents: gift wrap, a coat, book spines. */
  accent: new MeshStandardMaterial({ color: palette.curse, roughness: 0.85 }),
  /** Phone screens and candle flames: lit from within. */
  screen: new MeshStandardMaterial({
    color: palette.truth,
    emissive: palette.ecto,
    emissiveIntensity: 0.8,
  }),
  flame: new MeshStandardMaterial({
    color: palette.candle,
    emissive: palette.candle,
    emissiveIntensity: 2,
  }),
  /** The lit kitchen seen through the doorway. */
  warmLight: new MeshStandardMaterial({
    color: palette.candle,
    emissive: palette.candle,
    emissiveIntensity: 0.35,
  }),
  /** Unknown asset keys render with this so they are impossible to miss. */
  fallback: new MeshStandardMaterial({
    color: palette.curse,
    emissive: palette.curse,
    emissiveIntensity: 0.4,
    wireframe: true,
  }),
} as const;
