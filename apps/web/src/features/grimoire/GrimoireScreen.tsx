// The Grimoire (F5): evidence on the left, visible assumptions on the right, in the shared
// Overlay (focus trap + close button). G opens it, Esc closes it (keys live in app/).
import { Overlay, Text } from "@/design-system";
import { useGameStore } from "@/state/store";
import { AssumptionList } from "./components/AssumptionList";
import { ChallengeBar } from "./components/ChallengeBar";
import { EvidenceList } from "./components/EvidenceList";
import { copy } from "./copy";
import { useChallenge } from "./hooks/use-challenge";
import { useIdleHint } from "./hooks/use-idle-hint";
import styles from "./GrimoireScreen.module.css";

export function GrimoireScreen() {
  const previousMode = useGameStore((s) => s.previousMode);
  const setMode = useGameStore((s) => s.setMode);
  const ui = useChallenge();
  const hint = useIdleHint();

  const close = () => {
    if (previousMode !== null) setMode(previousMode);
  };

  return (
    <Overlay open onClose={close} title={copy.title} closeLabel={copy.close} size="fullscreen">
      <div className={styles.layout}>
        {hint !== null && (
          <div role="status" className={styles.hint}>
            <Text>{hint.text}</Text>
          </div>
        )}
        {ui.lastExposed !== null && (
          <div role="status" className={styles.hint}>
            <Text>{copy.exposedStatus}</Text>
          </div>
        )}
        <div className={styles.columns}>
          <EvidenceList selectedIds={ui.selectedEvidenceIds} onToggle={ui.toggleEvidence} />
          <AssumptionList
            selectedId={ui.selectedAssumptionId}
            feedback={ui.feedback}
            shatteringId={ui.shatteringId}
            onSelect={ui.selectAssumption}
            onDropEvidence={ui.challengeWith}
          />
        </div>
        <div className={styles.footer}>
          <ChallengeBar
            selectedEvidenceCount={ui.selectedEvidenceIds.size}
            selectedAssumptionId={ui.selectedAssumptionId}
            onChallenge={ui.challengeSelected}
          />
        </div>
      </div>
    </Overlay>
  );
}
