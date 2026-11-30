// Dev-only diagnostics for the S3/S4 placeholder. Not rendered in production.
import { Panel, Text } from "@/design-system";
import { useEffectsBudgetStatus, useQualityTier } from "@/world/core";
import { copy } from "../copy";
import { usePerfSample } from "../hooks/use-perf-sample";
import styles from "./DevReadout.module.css";

/** Budgets from docs/04-architecture/tech-stack.md. */
const DRAW_CALL_BUDGET = 150;
const MIN_FPS = 50;

export function DevReadout() {
  const { registered, active } = useEffectsBudgetStatus();
  const perf = usePerfSample();
  const quality = useQualityTier();
  const waiting = registered.filter((id) => !active.includes(id));

  return (
    <Panel padding="sm" as="aside" aria-label={copy.devReadoutLabel}>
      <dl className={styles.list}>
        <Text as="div" size="sm" tone="muted">
          <dt>{copy.devFps}</dt>
          <dd data-over-budget={perf ? perf.fps < MIN_FPS : undefined}>{perf?.fps ?? "…"}</dd>
        </Text>
        <Text as="div" size="sm" tone="muted">
          <dt>{copy.devDrawCalls}</dt>
          <dd data-over-budget={perf ? perf.drawCalls > DRAW_CALL_BUDGET : undefined}>
            {perf ? `${perf.drawCalls} / ${DRAW_CALL_BUDGET}` : "…"}
          </dd>
        </Text>
        <Text as="div" size="sm" tone="muted">
          <dt>{copy.devQuality}</dt>
          <dd>{copy.devQualityTier[quality]}</dd>
        </Text>
        <Text as="div" size="sm" tone="muted">
          <dt>{copy.devActiveEffects}</dt>
          <dd>{active.length > 0 ? active.join(", ") : copy.devNone}</dd>
        </Text>
        <Text as="div" size="sm" tone="muted">
          <dt>{copy.devWaitingEffects}</dt>
          <dd>{waiting.length > 0 ? waiting.join(", ") : copy.devNone}</dd>
        </Text>
      </dl>
    </Panel>
  );
}
