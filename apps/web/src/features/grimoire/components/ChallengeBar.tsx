// The non-drag flow (Req 2.4): select evidence, select an assumption, then press Challenge.
import { Button, Panel, Text } from "@/design-system";
import { selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "../copy";
import styles from "./ChallengeBar.module.css";

type ChallengeBarProps = {
  selectedEvidenceCount: number;
  selectedAssumptionId: string | null;
  onChallenge: () => void;
};

export function ChallengeBar({ selectedEvidenceCount, selectedAssumptionId, onChallenge }: ChallengeBarProps) {
  const scene = useGameStore(selectScene);
  const belief = scene?.assumptions.find((a) => a.id === selectedAssumptionId)?.text;
  const ready = selectedEvidenceCount > 0 && belief !== undefined;

  const status =
    selectedEvidenceCount === 0
      ? copy.howTo
      : belief === undefined
        ? copy.selectAssumption
        : copy.ready(selectedEvidenceCount, belief);

  return (
    <Panel padding="sm">
      <div className={styles.bar}>
        <div aria-live="polite">
          <Text>{status}</Text>
        </div>
        <Button variant="primary" disabled={!ready} onClick={onChallenge}>
          {copy.challengeButton}
        </Button>
      </div>
    </Panel>
  );
}
