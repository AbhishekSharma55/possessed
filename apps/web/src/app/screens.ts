// mode → full-screen component. Ghost and possessed modes show the world with HUD only (null).
// Each feature registers its screen here with one line (AGENTS.md §7).
import type { ComponentType } from "react";
import { CurseLiftedScreen, ReflectionScreen } from "@/features/curse-lifted";
import { GrimoireScreen } from "@/features/grimoire";
import { TitleScreen } from "@/features/title";
import { YourStoryInputScreen } from "@/features/your-story";
import type { Mode } from "@/state/slices/scene-slice";

export const screens: Record<Mode, ComponentType | null> = {
  title: TitleScreen,
  ghost: null,
  possessed: null,
  grimoire: GrimoireScreen,
  "curse-lifted": CurseLiftedScreen,
  reflection: ReflectionScreen,
  "your-story-input": YourStoryInputScreen,
};
