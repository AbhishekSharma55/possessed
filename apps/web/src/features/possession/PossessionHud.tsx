import { Button, HudSlot, Kbd } from "@/design-system";
import { selectMode } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";

export function PossessionHud() {
  const mode = useGameStore(selectMode);
  const leaveBody = useGameStore((s) => s.leaveBody);
  if (mode !== "possessed") return null;
  return (
    <HudSlot name="bottomCenter">
      <Button variant="secondary" onClick={leaveBody} aria-keyshortcuts="Escape">
        {copy.leaveBody} <Kbd>{copy.leaveKey}</Kbd>
      </Button>
    </HudSlot>
  );
}
