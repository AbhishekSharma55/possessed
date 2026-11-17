// "Possible perspectives, imagined by AI" on every generated scene (Req 4.2).
import { HudSlot, Panel } from "@/design-system";
import { selectMode, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import styles from "./ImaginedByAiLabel.module.css";

export function ImaginedByAiLabel() {
  const scene = useGameStore(selectScene);
  const mode = useGameStore(selectMode);
  if (scene?.source !== "generated" || mode === "title" || mode === "your-story-input" || mode === "reflection") {
    return null;
  }
  return (
    <HudSlot name="topLeft">
      <Panel padding="sm">
        <p className={styles.label}>{copy.aiLabel}</p>
      </Panel>
    </HudSlot>
  );
}
