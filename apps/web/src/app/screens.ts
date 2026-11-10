import type { ComponentType } from "react";
import { GhostViewScreen } from "@/features/ghost-view";
import { TitleScreen } from "@/features/title";

// TODO(S8): import `Mode` from the store (scene-slice) once Person B lands it.
export const MODES = [
  "title",
  "ghost",
  "possessed",
  "grimoire",
  "curse-lifted",
  "reflection",
  "your-story-input",
] as const;

export type Mode = (typeof MODES)[number];

/**
 * mode → screen component. Each feature registers its screen here with one line.
 * Modes without a screen render nothing on top of the canvas.
 */
export const screens: Record<Mode, ComponentType | undefined> = {
  title: TitleScreen,
  ghost: GhostViewScreen,
  possessed: undefined,
  grimoire: undefined,
  "curse-lifted": undefined,
  reflection: undefined,
  "your-story-input": undefined,
};

export function isMode(value: string | null): value is Mode {
  return value !== null && (MODES as readonly string[]).includes(value);
}
