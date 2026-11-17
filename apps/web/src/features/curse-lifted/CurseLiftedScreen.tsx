// Curse lifted (F6, Req 3.1): colour floods back, then the true timeline replays with captions,
// then the reflection screen. A skip button is always available.
import { Button, Heading, HudSlot, Panel, Text } from "@/design-system";
import { useCalmMode } from "@/world/core";
import { selectScene, selectTimelineStep } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import { useTimelineRail } from "./hooks/use-timeline-rail";
import styles from "./CurseLiftedScreen.module.css";

export function CurseLiftedScreen() {
  const scene = useGameStore(selectScene);
  const step = useGameStore(selectTimelineStep);
  const calm = useCalmMode();
  const events = scene?.trueTimeline ?? [];
  const { phase, skip } = useTimelineRail(events.length, calm);
  const event = step === null ? undefined : events[step];

  return (
    <>
      <div aria-hidden="true" className={calm ? `${styles.flood} ${styles.calm}` : styles.flood} />
      <HudSlot name="topLeft">
        <Panel padding="sm" role="status">
          <Heading level={3}>{copy.liftedLabel}</Heading>
          {phase === "flood" && <Text tone="muted">{copy.lifted}</Text>}
        </Panel>
      </HudSlot>
      {phase === "rail" && event !== undefined && step !== null && (
        <HudSlot name="bottomLeft">
          <Panel padding="sm" aria-live="polite">
            <Text size="sm" tone="muted">
              {event.t} · {copy.stepOf(step + 1, events.length)}
            </Text>
            <Text>{event.description}</Text>
          </Panel>
        </HudSlot>
      )}
      <HudSlot name="bottomCenter">
        <Button variant="ghost" onClick={skip}>
          {copy.skip}
        </Button>
      </HudSlot>
    </>
  );
}
