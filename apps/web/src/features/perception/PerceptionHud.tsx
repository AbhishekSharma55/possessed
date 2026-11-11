// What the possessed character perceives, as readable HUD text: name and feeling, inner thought,
// overheard words (cut off where they stopped hearing), and the 2D fallback for ghost text.
import { Heading, HudSlot, Panel, Stack, Text, VisuallyHidden } from "@/design-system";
import { selectPerception, selectPossessedCharacter } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import styles from "./PerceptionHud.module.css";

export function PerceptionHud() {
  const layers = useGameStore(selectPerception);
  const character = useGameStore(selectPossessedCharacter);

  if (layers === null || character === null) return null;
  const heard = layers.hearing.filter((h) => h.fragment !== undefined);

  return (
    <>
      <HudSlot name="topLeft">
        <Panel density="compact" aria-live="polite">
          <Heading level={3}>{character.name}</Heading>
          <Text size="sm" tone="muted">
            {copy.feeling(copy.emotion[layers.emotion])}
          </Text>
        </Panel>
      </HudSlot>
      <HudSlot name="bottomLeft">
        <Panel density="compact" className={styles.panel}>
          <Stack gap={3}>
            <div>
              <VisuallyHidden>{copy.innerThoughtLabel}: </VisuallyHidden>
              <Text className={styles.thought}>“{layers.innerThought}”</Text>
            </div>
            {heard.length > 0 && (
              <div>
                <Text size="sm" tone="muted">
                  {copy.heardLabel}
                </Text>
                <ul className={styles.list}>
                  {heard.map((h) => (
                    <li key={`${h.objectId}-${h.fragment}`} className={h.clarity === "muffled" ? styles.muffled : undefined}>
                      “{h.fragment}”{h.clarity === "muffled" && <VisuallyHidden> {copy.muffled}</VisuallyHidden>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {layers.assumptions.length > 0 && (
              <div>
                <Text size="sm" tone="muted">
                  {copy.beliefsLabel}
                </Text>
                <ul className={styles.list}>
                  {layers.assumptions.map((a) => (
                    <li key={a.id} className={a.exposed ? styles.exposed : styles.belief}>
                      {a.text}
                      {a.exposed && <VisuallyHidden> ({copy.exposed})</VisuallyHidden>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Stack>
        </Panel>
      </HudSlot>
    </>
  );
}
