// Possession HUD and world wiring, mounted once by App.tsx.
// - topLeft: who you are inside (name). Emotion and inner thought arrive with perception (A4).
// - bottomCenter: "Leave body", with Esc as the keyboard path (bound in app/use-global-keys).
import { Button, Heading, HudSlot, Kbd, Panel, Text } from "@/design-system";
import { selectMode, selectPossessedCharacter, selectTransition } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { SceneContent, useCalmMode } from "@/world/core";
import { TransitionVeil } from "./components/TransitionVeil";
import { copy } from "./copy";
import styles from "./PossessionHud.module.css";
import { CameraDirector } from "./world/CameraDirector";
import { DistortionPass } from "./world/DistortionPass";

export function PossessionHud() {
  const mode = useGameStore(selectMode);
  const character = useGameStore(selectPossessedCharacter);
  const transition = useGameStore(selectTransition);
  const startLeave = useGameStore((s) => s.startLeave);
  const calm = useCalmMode();

  return (
    <>
      <SceneContent>
        <CameraDirector />
        {transition !== null && !calm ? <DistortionPass /> : null}
      </SceneContent>
      <TransitionVeil />

      {mode === "possessed" && character ? (
        <>
          <HudSlot name="topLeft">
            <Panel padding="sm">
              <Text size="sm" tone="muted">
                {copy.inside}
              </Text>
              <Heading level={2}>{character.name}</Heading>
            </Panel>
          </HudSlot>
          <HudSlot name="bottomCenter">
            <Panel padding="sm" className={styles.leave}>
              <Button onClick={startLeave} disabled={transition !== null}>
                {copy.leaveBody} <Kbd>Esc</Kbd>
              </Button>
            </Panel>
          </HudSlot>
        </>
      ) : null}
    </>
  );
}
