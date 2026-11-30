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
  // No full screen while possessed: the view is the 3D scene itself, with its HUD drawn by
  // PossessionHud, PerceptionLayer and InspectHud (mounted once in App.tsx).
  possessed: undefined,
  grimoire: GrimoireScreen,
  "curse-lifted": CurseLiftedScreen,
  reflection: ReflectionScreen,
  "your-story-input": YourStoryInputScreen,
};
