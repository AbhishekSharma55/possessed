import { Hud, HudProvider } from "@/design-system";
import { AudioDirector } from "@/features/audio";
import { SceneStage } from "@/features/ghost-view";
import { PerceptionLayer } from "@/features/perception";
import { PossessionHud } from "@/features/possession";
import { HudControls, OnboardingCard } from "@/features/title";
import { GrimoireButton } from "@/features/grimoire";
import { InspectFeedback, InspectHud, InspectOutline } from "@/features/inspect";
import { ImaginedByAiLabel } from "@/features/your-story";
import { SceneCanvas, useCalmMode } from "@/world/core";
import { selectMode } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { screens } from "./screens";
import { useDevSceneParam } from "./use-dev-scene-param";
import { useGlobalKeys } from "./use-global-keys";
import { useHighContrast } from "./use-high-contrast";

export function App() {
  const mode = useGameStore(selectMode);
  const Screen = screens[mode];
  // Mirrors calm mode to <html data-calm-mode> for the CSS rules, app-wide.
  useCalmMode();
  useHighContrast();
  useGlobalKeys();
  useDevSceneParam();

  return (
    <HudProvider>
      <SceneCanvas>
        <div data-mode={mode}>{Screen ? <Screen /> : null}</div>
        {/* Mode-aware HUD and 3D pieces that live across screens. */}
        <SceneStage />
        <PossessionHud />
        <PerceptionLayer />
        <HudControls />
        <OnboardingCard />
        <AudioDirector />
        <InspectOutline />
        <InspectHud />
        <InspectFeedback />
        <GrimoireButton />
        <ImaginedByAiLabel />
      </SceneCanvas>
      <Hud />
    </HudProvider>
  );
}
