// Ghost view HUD (F1). The 3D scene itself is <SceneStage>, mounted once by App.tsx.
//
// - topLeft: scene title and the frozen moment.
// - bottomCenter: the hover card for whoever is under the pointer or keyboard focus, and one
//   button per person (the keyboard and screen-reader path to possession; Tab cycles them).
// - The first-time hint appears within 3 s until the player has possessed someone (Req 1.3).
//
// Ghost view shows names and taglines only, never assumptions or evidence (Req 1.4).
import { Button, Card, Heading, HudSlot, Kbd, Panel, Text } from "@/design-system";
import { selectHasPossessed } from "@/state/slices/settings-slice";
import {
  selectApproachedCharacterId,
  selectHoveredCharacter,
  selectScene,
  selectTransition,
} from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import styles from "./GhostViewScreen.module.css";
import { useFirstTimeHint } from "./hooks/use-first-time-hint";
import { usePossess } from "./hooks/use-possess";

export function GhostViewScreen() {
  const scene = useGameStore(selectScene);
  const hovered = useGameStore(selectHoveredCharacter);
  const approachedId = useGameStore(selectApproachedCharacterId);
  const transition = useGameStore(selectTransition);
  const hasPossessed = useGameStore(selectHasPossessed);
  const setHovered = useGameStore((s) => s.setHoveredCharacter);
  const possess = usePossess();
  const showHint = useFirstTimeHint(!hasPossessed);

  if (scene === null) return null;
  const busy = transition !== null;
  // Public layout only: the name of the person the ghost has drifted up to.
  const approached = scene.characters.find((c) => c.id === approachedId) ?? null;

  return (
    <>
      <HudSlot name="topLeft">
        <Panel padding="sm">
          <Heading level={2} variant="title">
            {scene.title}
          </Heading>
          <Text tone="muted" size="sm">
            {scene.frozenMoment}
          </Text>
        </Panel>
      </HudSlot>

      <HudSlot name="bottomCenter">
        <div className={styles.stack}>
          {approached && !busy ? (
            <Panel padding="sm" className={styles.hint} role="status">
              <Text>
                <Kbd>{copy.enter}</Kbd> {copy.approachPrompt(approached.name)}
              </Text>
            </Panel>
          ) : hovered ? (
            <div className={styles.hoverCard} aria-live="polite">
              <Card variant="character" title={hovered.name}>
                {hovered.tagline}
              </Card>
            </div>
          ) : showHint ? (
            <Panel padding="sm" className={styles.hint} role="status">
              <Text>{copy.possessHint}</Text>
            </Panel>
          ) : null}

          <Panel padding="sm">
            <ul className={styles.characters} aria-label={copy.charactersLabel}>
              {scene.characters.map((character) => (
                <li key={character.id}>
                  <Button
                    disabled={busy}
                    onClick={() => possess(character.id)}
                    onFocus={() => setHovered(character.id)}
                    onBlur={() => setHovered(null)}
                    onMouseEnter={() => setHovered(character.id)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    {copy.possess(character.name)}
                  </Button>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </HudSlot>
    </>
  );
}
