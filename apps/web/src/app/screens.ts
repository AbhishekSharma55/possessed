import type { ComponentType } from "react";
import { CurseLiftedScreen, ReflectionScreen } from "@/features/curse-lifted";
import { GhostViewScreen } from "@/features/ghost-view";
import { GrimoireScreen } from "@/features/grimoire";
import { TitleScreen } from "@/features/title";
import { YourStoryInputScreen } from "@/features/your-story";
import type { Mode } from "@/state/slices/scene-slice";

export type { Mode };

/**
 * mode → screen component. Each feature registers its screen here with one line.
 * Modes without a screen render nothing on top of the canvas.
 */
export const screens: Record<Mode, ComponentType | undefined> = {
  title: TitleScreen,
  ghost: GhostViewScreen,
  possessed: undefined, // TODO(A3): possession screen
  grimoire: GrimoireScreen,
  "curse-lifted": CurseLiftedScreen,
  reflection: ReflectionScreen,
  "your-story-input": YourStoryInputScreen,
};
