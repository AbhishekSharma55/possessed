// Picks the screen for the current mode and composes the world, HUD and overlays. No feature logic.
//
// TODO(A): add Person A's features here when they exist:
//   - title screen (register in screens.ts)
//   - ghost view: characters (CharacterFigure) + ghost HUD with a keyboard path to possess
//   - possession: transition + "Leave body" HUD
//   - perception: perceived room (fog/focus), ghost text, emotion grade, perception HUD
//   - audio: engine, hearing mix, mute + calm-mode buttons (HudSlot topRight)
// Until then the room renders without perception and the world shows no characters.
import { useMemo } from "react";
import { Hud, HudProvider, ToastProvider, motion } from "@/design-system";
import { GrimoireButton } from "@/features/grimoire";
import { InspectFeedback, InspectHud, InspectOutline } from "@/features/inspect";
import { ImaginedByAiLabel } from "@/features/your-story";
import { CameraRig, RoomLoader, SceneCanvas, useCalmMode } from "@/world/core";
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
        {showWorld && scene !== null && (
          <SceneCanvas warmth={warmth}>
            <RoomLoader scene={scene} />
            <InspectOutline />
            <CameraRig target={target} easeMs={easeMs} calm={calm} />
          </SceneCanvas>
        )}
        <Hud />
        {Screen !== null && <Screen />}
        <InspectHud />
        <InspectFeedback />
        <GrimoireButton />
        <ImaginedByAiLabel />
      </ToastProvider>
    </HudProvider>
  );
}
