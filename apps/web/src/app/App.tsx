// Picks the screen for the current mode and composes the world, HUD and overlays. No feature logic.
import { useMemo } from "react";
import { Hud, HudProvider, ToastProvider, motion } from "@/design-system";
import { SettingsControls } from "@/features/audio";
import { GhostHud, SceneCharacters } from "@/features/ghost-view";
import { GrimoireButton } from "@/features/grimoire";
import { InspectFeedback, InspectHud, InspectOutline } from "@/features/inspect";
import { EmotionGrade, GhostText, PerceivedRoom, PerceptionHud } from "@/features/perception";
import { PossessionHud, PossessionVeil } from "@/features/possession";
import { ImaginedByAiLabel } from "@/features/your-story";
import { CameraRig, SceneCanvas, useCalmMode } from "@/world/core";
import { selectMode, selectPerception, selectScene, selectTimelineStep } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { screens } from "./screens";
import { cameraTarget } from "./use-camera-target";
import { useGlobalKeys } from "./use-global-keys";

export function App() {
  useGlobalKeys();
  const mode = useGameStore(selectMode);
  const scene = useGameStore(selectScene);
  const layers = useGameStore(selectPerception);
  const timelineStep = useGameStore(selectTimelineStep);
  const calm = useCalmMode();

  const target = useMemo(() => cameraTarget(scene, layers, timelineStep), [scene, layers, timelineStep]);
  const Screen = screens[mode];
  const showWorld = scene !== null && mode !== "title" && mode !== "your-story-input";
  const warmth = mode === "curse-lifted" || mode === "reflection" ? 1 : layers !== null ? 0.45 : 0.3;
  const easeMs = timelineStep !== null ? motion.timelineStep / 3 : motion.possess / 3;

  return (
    <HudProvider>
      <ToastProvider>
        {showWorld && (
          <SceneCanvas warmth={warmth}>
            <PerceivedRoom />
            <SceneCharacters />
            <GhostText />
            <InspectOutline />
            <CameraRig target={target} easeMs={easeMs} calm={calm} />
          </SceneCanvas>
        )}
        {showWorld && <EmotionGrade />}
        {showWorld && <PossessionVeil />}
        <Hud />
        {Screen !== null && <Screen />}
        <GhostHud />
        <PerceptionHud />
        <PossessionHud />
        <InspectHud />
        <InspectFeedback />
        <GrimoireButton />
        <ImaginedByAiLabel />
        <SettingsControls />
      </ToastProvider>
    </HudProvider>
  );
}
