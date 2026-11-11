// HUD entry to the Grimoire with the evidence count, plus the idle hint while exploring.
import { BookIcon, Button, HudSlot, IconButton, Panel, Stack, Text } from "@/design-system";
import { selectCollectedEvidenceIds, selectMode } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import { useIdleHint } from "./hooks/use-idle-hint";

export function GrimoireButton() {
  const mode = useGameStore(selectMode);
  const count = useGameStore(selectCollectedEvidenceIds).size;
  const setMode = useGameStore((s) => s.setMode);
  const hint = useIdleHint();

  if (mode !== "ghost" && mode !== "possessed") return null;

  return (
    <HudSlot name="bottomRight">
      {hint !== null && (
        <Panel density="compact" role="status">
          <Stack gap={2}>
            <Text tone="accent">{hint.text}</Text>
            <Button variant="ghost" onClick={hint.dismiss}>
              {copy.dismissHint}
            </Button>
          </Stack>
        </Panel>
      )}
      <IconButton
        label={copy.open}
        aria-keyshortcuts="G"
        icon={<BookIcon />}
        badge={copy.evidenceCount(count)}
        onClick={() => setMode("grimoire")}
      />
    </HudSlot>
  );
}
