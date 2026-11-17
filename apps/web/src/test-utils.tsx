// Helpers for component tests: providers, a mounted HUD, and a store started on the mock scene.
import { render, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";
import { Hud, HudProvider } from "@/design-system";
import { SceneCanvas } from "@/world/core";
import mockScene from "../public/scenes/mock-scene.json";
import { loadScene } from "./engine/scene-loader";
import { setCompletionStorage, createMemoryStorage } from "./state/completion-storage";
import { resetGameStore, useGameStore } from "./state/store";

export const mock = loadScene(mockScene);

export function renderWithProviders(ui: ReactElement): RenderResult {
  return render(
    <HudProvider>
      <SceneCanvas>{ui}</SceneCanvas>
      <Hud />
    </HudProvider>,
  );
}

/** Fresh store on the mock scene in ghost view, with in-memory completion storage. */
export function startMockScene(): void {
  resetGameStore();
  setCompletionStorage(createMemoryStorage());
  useGameStore.getState().setScene(mock);
  useGameStore.getState().setMode("ghost");
}

/** Possess each character in turn and collect everything they can see, then return to ghost view. */
export function visitAllAndCollect(): void {
  const s = () => useGameStore.getState();
  for (const character of mock.characters) {
    s().requestPossession(character.id);
    for (const evidence of mock.evidence) {
      if (evidence.visibleTo.includes(character.id)) s().inspect(evidence.id);
    }
  }
  s().leaveBody();
}
