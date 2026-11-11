// The Grimoire (F5): evidence on the left, visible assumptions on the right. Translucent, so the
// frozen world stays visible behind it. G opens it, Esc closes it (keys live in app/).
import { useEffect, useRef } from "react";
import { CloseIcon, Heading, IconButton, Overlay, Stack, Text } from "@/design-system";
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
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const close = () => {
    if (previousMode !== null) setMode(previousMode);
  };

  return (
    <Overlay label={copy.title} translucent>
      <div className={styles.layout}>
        <Stack direction="row" gap={4} className={styles.header}>
          <Heading level={2} display>
            {copy.title}
          </Heading>
          <IconButton ref={closeRef} label={copy.close} icon={<CloseIcon />} onClick={close} />
        </Stack>
        {hint !== null && (
          <Text tone="accent" role="status">
            {hint.text}
          </Text>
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
