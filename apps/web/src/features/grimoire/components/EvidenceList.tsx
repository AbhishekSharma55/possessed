import type { DragEvent } from "react";
import { Card, Heading, Stack, Text } from "@/design-system";
import { selectCollectedEvidence } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "../copy";
import { EVIDENCE_DRAG_TYPE } from "./drag";
import styles from "./Columns.module.css";

type EvidenceListProps = {
  selectedIds: ReadonlySet<string>;
  onToggle: (evidenceId: string) => void;
};

export function EvidenceList({ selectedIds, onToggle }: EvidenceListProps) {
  const evidence = useGameStore(selectCollectedEvidence);

  const startDrag = (event: DragEvent<HTMLElement>, evidenceId: string) => {
    event.dataTransfer.setData(EVIDENCE_DRAG_TYPE, evidenceId);
    event.dataTransfer.effectAllowed = "link";
  };

  return (
    <section className={styles.column} aria-labelledby="grimoire-evidence">
      <Heading level={3} id="grimoire-evidence">
        {copy.evidenceHeading}
      </Heading>
      {evidence.length === 0 ? (
        <Text tone="muted">{copy.emptyEvidence}</Text>
      ) : (
        <Stack gap={3} role="list">
          {evidence.map((item) => (
            <div role="listitem" key={item.id}>
              <Card
                variant="evidence"
                title={item.title}
                selected={selectedIds.has(item.id)}
                draggable
                onDragStart={(event) => startDrag(event, item.id)}
                onClick={() => onToggle(item.id)}
              >
                {item.text}
              </Card>
            </div>
          ))}
        </Stack>
      )}
    </section>
  );
}
