// One hint card after the first possession settles (agreed cut: one card, not a 3-step tutorial).
import { Button, HudSlot, Panel, Text } from "@/design-system";
import { selectOnboardingSeen } from "@/state/slices/settings-slice";
import { selectMode, selectTransition } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "../copy";
import styles from "./OnboardingCard.module.css";

export function OnboardingCard() {
  const mode = useGameStore(selectMode);
  const transition = useGameStore(selectTransition);
  const seen = useGameStore(selectOnboardingSeen);
  const markSeen = useGameStore((s) => s.markOnboardingSeen);

  if (seen || mode !== "possessed" || transition !== null) return null;

  return (
    <HudSlot name="topLeft">
      <Panel padding="sm" className={styles.card} role="status">
        <Text>{copy.onboarding}</Text>
        <Button variant="ghost" onClick={markSeen}>
          {copy.onboardingDismiss}
        </Button>
      </Panel>
    </HudSlot>
  );
}
