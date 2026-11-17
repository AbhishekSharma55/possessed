// Dev only: `?scene=the-empty-chair` (or any Story scene id) loads that scene and opens ghost
// view, so features can be tried before the title screen's Begin button (A1) is wired.
// Production builds ignore it.
import { useEffect } from "react";
import { STORY_SCENES } from "@/state/scene-catalogue";
import { useGameStore } from "@/state/store";

export function useDevSceneParam(): void {
  const loadSceneFromUrl = useGameStore((s) => s.loadSceneFromUrl);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const id = new URLSearchParams(window.location.search).get("scene");
    const entry = STORY_SCENES.find((scene) => scene.id === id);
    if (entry !== undefined) void loadSceneFromUrl(entry.url);
  }, [loadSceneFromUrl]);
}
