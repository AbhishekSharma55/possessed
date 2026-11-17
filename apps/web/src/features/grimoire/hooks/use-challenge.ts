// The Grimoire's interaction state: selection (non-drag flow), per-assumption feedback, shatter.
// Game rules stay in the engine; this only tracks what the player has picked on screen.
import { useCallback, useState } from "react";
import { useGameStore } from "@/state/store";
import { copy } from "../copy";

export type Feedback = { text: string; nonce: number };

export type ChallengeUi = {
  selectedEvidenceIds: ReadonlySet<string>;
  selectedAssumptionId: string | null;
  feedback: Readonly<Record<string, Feedback>>;
  shatteringId: string | null;
  /** The assumption exposed most recently, for a polite status line. */
  lastExposed: string | null;
  toggleEvidence: (evidenceId: string) => void;
  selectAssumption: (assumptionId: string) => void;
  /** Challenges with the current selection plus any dragged card. */
  challengeWith: (assumptionId: string, extraEvidenceId?: string) => void;
  /** The non-drag flow: challenge the selected assumption with the selected evidence. */
  challengeSelected: () => void;
};

export function useChallenge(): ChallengeUi {
  const challenge = useGameStore((s) => s.challenge);
  const [selectedEvidenceIds, setSelectedEvidence] = useState<ReadonlySet<string>>(new Set());
  const [selectedAssumptionId, setSelectedAssumption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, Feedback>>({});
  const [shatteringId, setShattering] = useState<string | null>(null);

  const toggleEvidence = useCallback((evidenceId: string) => {
    setSelectedEvidence((current) => {
      const next = new Set(current);
      if (next.has(evidenceId)) next.delete(evidenceId);
      else next.add(evidenceId);
      return next;
    });
  }, []);

  const selectAssumption = useCallback((assumptionId: string) => {
    setSelectedAssumption((current) => (current === assumptionId ? null : assumptionId));
  }, []);

  const challengeWith = useCallback(
    (assumptionId: string, extraEvidenceId?: string) => {
      const ids = new Set(selectedEvidenceIds);
      if (extraEvidenceId !== undefined) ids.add(extraEvidenceId);
      const say = (text: string) =>
        setFeedback((current) => ({ ...current, [assumptionId]: { text, nonce: (current[assumptionId]?.nonce ?? 0) + 1 } }));

      if (ids.size === 0) {
        say(copy.selectEvidenceFirst);
        return;
      }
      const outcome = challenge(assumptionId, [...ids]);
      if (outcome.result === "exposed") {
        setShattering(assumptionId);
        setSelectedEvidence(new Set());
        setSelectedAssumption(null);
        setFeedback((current) => {
          const next = { ...current };
          delete next[assumptionId];
          return next;
        });
      } else if (outcome.result === "incomplete" || outcome.result === "wrong") {
        // Gentle bounce: nothing is lost, the cards stay selected, a hint appears.
        say(outcome.hint);
      }
    },
    [challenge, selectedEvidenceIds],
  );

  const challengeSelected = useCallback(() => {
    if (selectedAssumptionId !== null) challengeWith(selectedAssumptionId);
  }, [challengeWith, selectedAssumptionId]);

  return {
    selectedEvidenceIds,
    selectedAssumptionId,
    feedback,
    shatteringId,
    lastExposed: shatteringId,
    toggleEvidence,
    selectAssumption,
    challengeWith,
    challengeSelected,
  };
}
