import { useState, type DragEvent } from "react";
import { Card, Heading, Stack, Text, cx } from "@/design-system";
import { useCalmMode } from "@/world/core";
import { selectScene, selectVisibleAssumptions } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "../copy";
import type { Feedback } from "../hooks/use-challenge";
import { EVIDENCE_DRAG_TYPE } from "./drag";
import { Shatter } from "./Shatter";
import styles from "./Columns.module.css";

type AssumptionListProps = {
  selectedId: string | null;
  feedback: Readonly<Record<string, Feedback>>;
  shatteringId: string | null;
  onSelect: (assumptionId: string) => void;
  onDropEvidence: (assumptionId: string, evidenceId: string) => void;
};

export function AssumptionList({ selectedId, feedback, shatteringId, onSelect, onDropEvidence }: AssumptionListProps) {
  const scene = useGameStore(selectScene);
  const assumptions = useGameStore(selectVisibleAssumptions);
  const exposedIds = useGameStore((s) => s.exposedAssumptionIds);
  const calm = useCalmMode();
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  if (scene === null) return null;

  const holders = scene.characters.filter((c) => assumptions.some((a) => a.heldBy === c.id));

  const allowDrop = (event: DragEvent<HTMLElement>, assumptionId: string) => {
    if (exposedIds.has(assumptionId) || !event.dataTransfer.types.includes(EVIDENCE_DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "link";
    setDropTarget(assumptionId);
  };

  const drop = (event: DragEvent<HTMLElement>, assumptionId: string) => {
    event.preventDefault();
    setDropTarget(null);
    const evidenceId = event.dataTransfer.getData(EVIDENCE_DRAG_TYPE);
    if (evidenceId !== "") onDropEvidence(assumptionId, evidenceId);
  };

  return (
    <section className={styles.column} aria-labelledby="grimoire-assumptions">
      <Heading level={3} id="grimoire-assumptions">
        {copy.assumptionsHeading}
      </Heading>
      {assumptions.length === 0 ? (
        <Text tone="muted">{copy.emptyAssumptions}</Text>
      ) : (
        holders.map((holder) => (
          <Stack gap={3} key={holder.id} role="list" aria-label={copy.heldBy(holder.name)}>
            {assumptions
              .filter((a) => a.heldBy === holder.id)
              .map((assumption) => {
                const exposed = exposedIds.has(assumption.id);
                const note = feedback[assumption.id];
                return (
                  <div
                    role="listitem"
                    key={assumption.id}
                    className={styles.cardWrap}
                    onDragOver={(event) => allowDrop(event, assumption.id)}
                    onDragLeave={() => setDropTarget(null)}
                    onDrop={(event) => drop(event, assumption.id)}
                  >
                    <Card
                      // Restart the bounce animation on every new hint.
                      key={note?.nonce ?? 0}
                      variant="assumption"
                      meta={copy.heldBy(holder.name)}
                      exposed={exposed}
                      selected={selectedId === assumption.id || dropTarget === assumption.id}
                      disabled={exposed}
                      onClick={() => onSelect(assumption.id)}
                      className={cx(note !== undefined && !calm && styles.bounce)}
                      footer={exposed ? copy.exposed : note?.text}
                    >
                      {assumption.text}
                    </Card>
                    {shatteringId === assumption.id && <Shatter calm={calm} />}
                  </div>
                );
              })}
          </Stack>
        ))
      )}
    </section>
  );
}
