// Colours for 3D materials and shaders. Same hex values as tokens.css (AGENTS.md §6).
import type { Emotion } from "@possessed/scene-schema";

export const palette = {
  void: "#0b0a10",
  voidRaised: "#15131d",
  mist: "#8d8a99",
  bone: "#e9e4d8",
  candle: "#f2a541",
  ecto: "#7fe0c4",
  curse: "#9b2d4a",
  truth: "#f7f1e1",
} as const;

export const emotionTint: Record<Emotion, string> = {
  hurt: "#4a6fa5",
  distracted: "#7a8b74",
  happy: "#e8b04b",
  uneasy: "#6b5b95",
  defensive: "#a0522d",
  anxious: "#5f9ea0",
  neutral: palette.mist,
};

/** Room shell colours per template. Muted so props and figures read clearly. */
export const roomColours = {
  "generic-room": { floor: "#2a2630", wall: "#221f29", trim: "#3a3542" },
  "apartment-living": { floor: "#3a2c24", wall: "#2b2530", trim: "#4a3a30" },
  classroom: { floor: "#33302a", wall: "#262b2c", trim: "#45423a" },
} as const;
