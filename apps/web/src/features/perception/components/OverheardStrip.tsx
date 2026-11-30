// The "Overheard" strip (issue #20, item 2): one sentence spoken in the room, with gaps for
// the words the player hasn't heard yet. Possessing someone who heard part of it drops their
// words into place, in any order. Completing it is announced to screen readers.
// Leak rule: reads selectOverheard only, which reveals words after possessing their listener.
import { HudSlot, Panel, Text, VisuallyHidden } from "@/design-system";
import { selectMode, selectOverheard, selectTransition } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "../copy";
import styles from "./OverheardStrip.module.css";

export function OverheardStrip() {
  const mode = useGameStore(selectMode);
  const transition = useGameStore(selectTransition);
  const lines = useGameStore(selectOverheard);

  if ((mode !== "ghost" && mode !== "possessed") || transition !== null || lines.length === 0) return null;

  return (
    <HudSlot name="bottomLeft">
      {lines.map((line) => (
        <Panel key={line.lineId} padding="sm" as="section" aria-label={copy.overheardLabel}>
          <Text size="sm" tone="muted">
            {copy.overheardLabel}
          </Text>
          <p className={styles.sentence} data-complete={line.complete || undefined} aria-hidden="true">
            {line.words.map((word, index) =>
              word === null ? (
                <span key={index} className={styles.gap} />
              ) : (
                // Keyed by index, so a word fades in once when it arrives (no fade in calm mode).
                <span key={index} className={styles.word}>
                  {word}
                </span>
              ),
            )}
          </p>
          {line.complete ? null : (
            <Text size="sm" tone="muted">
              {copy.overheardHint}
            </Text>
          )}
          <VisuallyHidden>
            <span aria-live="polite">
              {line.complete
                ? copy.overheardComplete(line.words.join(" "))
                : copy.overheardPartial(line.words.filter((w) => w !== null).length, line.words.length)}
            </span>
          </VisuallyHidden>
        </Panel>
      ))}
    </HudSlot>
  );
}
