// Keyboard and screen-reader path to inspection: one button per glowing object.
// Lists objects (not evidence titles), so the clue itself is only revealed by inspecting.
import { Button, HudSlot, Panel, Text } from "@/design-system";
import { selectMode, selectPerception, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import { useInspect } from "./hooks/use-inspect";
import styles from "./InspectHud.module.css";

export function InspectHud() {
  const mode = useGameStore(selectMode);
  const scene = useGameStore(selectScene);
  const layers = useGameStore(selectPerception);
  const inspectObject = useInspect();

  if (mode !== "possessed" || scene === null || layers === null) return null;

  const objectIds = [...new Set(layers.inspectables.filter((i) => !i.collected).map((i) => i.objectId))];
  if (objectIds.length === 0) return null;

  return (
    <HudSlot name="bottomCenter">
      <Panel padding="sm">
        <div className={styles.stack}>
          <Text size="sm" tone="muted">
            {copy.heading}
          </Text>
          <div className={styles.row}>
            {objectIds.map((objectId) => {
              const label = scene.objects.find((o) => o.id === objectId)?.label ?? objectId;
              return (
                <Button key={objectId} variant="primary" onClick={() => inspectObject(objectId)}>
                  {copy.inspect(label)}
                </Button>
              );
            })}
          </div>
        </div>
      </Panel>
    </HudSlot>
  );
}
