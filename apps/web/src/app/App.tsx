import { Hud, HudProvider } from "@/design-system";
import { SceneStage } from "@/features/ghost-view";
import { PerceptionLayer } from "@/features/perception";
import { PossessionHud } from "@/features/possession";
import { GrimoireButton } from "@/features/grimoire";
import { InspectFeedback, InspectHud, InspectOutline } from "@/features/inspect";
import { ImaginedByAiLabel } from "@/features/your-story";
import { SceneCanvas, useCalmMode } from "@/world/core";
import { selectMode } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { screens } from "./screens";
import { useDevSceneParam } from "./use-dev-scene-param";
import { useGlobalKeys } from "./use-global-keys";

export function App() {
  const mode = useGameStore(selectMode);
  const Screen = screens[mode];
  // Mirrors calm mode to <html data-calm-mode> for the CSS rules, app-wide.
  useCalmMode();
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
