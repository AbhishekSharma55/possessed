// Ghost view HUD. The 3D scene itself is <SceneStage>, mounted once by App.tsx.
// TODO(A2, Task 4): hover card, first-time hint and Tab cycling polish.
import {
  Button,
  CalmIcon,
  Heading,
  HelpIcon,
  HudSlot,
  IconButton,
  Panel,
  Text,
  UnmuteIcon,
} from "@/design-system";
import { selectHoveredCharacter, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { DevReadout } from "./components/DevReadout";
import { copy } from "./copy";
import styles from "./GhostViewScreen.module.css";
import { usePossess } from "./hooks/use-possess";

export function GhostViewScreen() {
  const scene = useGameStore(selectScene);
  const hovered = useGameStore(selectHoveredCharacter);
  const setHovered = useGameStore((s) => s.setHoveredCharacter);
  const possess = usePossess();

  if (scene === null) return null;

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

      {/* TODO(A1/A6, Task 6): wire mute, calm mode and help. */}
      <HudSlot name="topRight">
        <IconButton label={copy.mute} icon={<UnmuteIcon />} variant="secondary" />
        <IconButton label={copy.calm} icon={<CalmIcon />} variant="secondary" />
        <IconButton label={copy.help} icon={<HelpIcon />} variant="secondary" />
      </HudSlot>

      {import.meta.env.DEV ? (
        <HudSlot name="bottomLeft">
          <DevReadout />
        </HudSlot>
      ) : null}

      <HudSlot name="bottomCenter">
        <Panel padding="sm">
          <div className={styles.prompt}>
            <Text size="sm" tone={hovered ? "default" : "muted"}>
              {hovered ? copy.hovered(hovered.name, hovered.tagline) : copy.possessHint}
            </Text>
            {/* Keyboard and screen-reader path: one button per person. */}
            <ul className={styles.characters} aria-label={copy.charactersLabel}>
              {scene.characters.map((character) => (
                <li key={character.id}>
                  <Button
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
          </div>
        </Panel>
      </HudSlot>
    </>
  );
}
