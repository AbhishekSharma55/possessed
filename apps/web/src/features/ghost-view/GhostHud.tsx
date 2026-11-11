// Ghost view HUD: scene name, the frozen moment, and a keyboard path to every character.
import { Button, Heading, HudSlot, Panel, Stack, Text } from "@/design-system";
import { selectMode, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";

export function GhostHud() {
  const scene = useGameStore(selectScene);
  const mode = useGameStore(selectMode);
  const requestPossession = useGameStore((s) => s.requestPossession);

  if (scene === null || mode !== "ghost") return null;

  return (
    <>
      <HudSlot name="topLeft">
        <Panel density="compact">
          <Heading level={3} display>
            {scene.title}
          </Heading>
          <Text size="sm" tone="muted">
            {scene.setting.timeLabel}
          </Text>
          <Text>{scene.frozenMoment}</Text>
        </Panel>
      </HudSlot>
      <HudSlot name="bottomCenter">
        <Panel density="compact">
          <Stack gap={2}>
            <Text tone="accent">{copy.hint}</Text>
            <Stack gap={2} direction="row" wrap role="group" aria-label={copy.peopleLabel}>
              {scene.characters.map((character) => (
                <Button key={character.id} variant="ghost" onClick={() => requestPossession(character.id)}>
                  {copy.possess(character.name)}
                </Button>
              ))}
            </Stack>
          </Stack>
        </Panel>
      </HudSlot>
    </>
  );
}
