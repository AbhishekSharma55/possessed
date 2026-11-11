// Dev-only diagnostics for the S3/S4 placeholder. Not rendered in production.
import { Panel, Text } from "@/design-system";
import { useEffectsBudgetStatus } from "@/world/core";
import { copy } from "../copy";
import styles from "./DevReadout.module.css";

export function DevReadout() {
  const { registered, active } = useEffectsBudgetStatus();
  const waiting = registered.filter((id) => !active.includes(id));

  return (
    <Panel padding="sm" as="aside" aria-label={copy.devReadoutLabel}>
      <dl className={styles.list}>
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
