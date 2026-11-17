// HUD entry to the Grimoire with the evidence count, plus the idle hint while exploring.
import { BookIcon, Button, HudSlot, Panel, Text } from "@/design-system";
import { selectCollectedEvidenceIds, selectMode } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import { useIdleHint } from "./hooks/use-idle-hint";
import styles from "./GrimoireButton.module.css";

export function GrimoireButton() {
  const mode = useGameStore(selectMode);
  const count = useGameStore(selectCollectedEvidenceIds).size;
  const setMode = useGameStore((s) => s.setMode);
  const hint = useIdleHint();

  if (mode !== "ghost" && mode !== "possessed") return null;

  return (
    <HudSlot name="bottomRight">
      {hint !== null && (
        <Panel padding="sm" role="status">
          <div className={styles.hint}>
            <Text>{hint.text}</Text>
            <Button variant="ghost" onClick={hint.dismiss}>
              {copy.dismissHint}
            </Button>
          </div>
        </Panel>
      )}
      <Button onClick={() => setMode("grimoire")} aria-keyshortcuts="G" aria-label={copy.open}>
        <BookIcon />
        {copy.title}
        <Text as="span" tone="muted" size="sm">
          {copy.evidenceCount(count)}
        </Text>
      </Button>
    </HudSlot>
  );
}
