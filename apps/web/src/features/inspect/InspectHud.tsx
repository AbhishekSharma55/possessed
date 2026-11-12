// Keyboard and screen-reader path to inspection: one button per glowing object.
// Lists objects (not evidence titles), so the clue itself is only revealed by inspecting.
import { Button, HudSlot, Panel, Stack, Text } from "@/design-system";
import { selectMode, selectPerception, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import { useInspect } from "./hooks/use-inspect";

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
      <Panel density="compact">
        <Stack gap={2}>
          <Text size="sm" tone="muted">
            {copy.heading}
          </Text>
          <Stack gap={2} direction="row" wrap>
            {objectIds.map((objectId) => {
              const label = scene.objects.find((o) => o.id === objectId)?.label ?? objectId;
              return (
                <Button key={objectId} variant="primary" onClick={() => inspectObject(objectId)}>
                  {copy.inspect(label)}
                </Button>
              );
            })}
          </Stack>
        </Stack>
      </Panel>
    </HudSlot>
  );
}
