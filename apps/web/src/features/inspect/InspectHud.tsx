// Inspect HUD while possessed (issue #20). Clues are found by looking:
// - the clue at the centre of the view gets the one primary action ("Inspect …", Enter);
// - clues already looked at stay listed under "You noticed:", so they can be reached again;
// - "List everything" lists every clue this character could inspect, for keyboard and
//   screen-reader players (AGENTS.md §10). Tab and Enter reach every clue through it.
// Lists objects (not evidence titles), so the clue itself is only revealed by inspecting.
// Reads PerceptionLayers.inspectables only (leak rule).
import { useState } from "react";
import { Button, HudSlot, Kbd, Panel, Reticle, Text } from "@/design-system";
import {
  selectGazeTargetObjectId,
  selectMode,
  selectNoticedObjectIds,
  selectPerception,
  selectScene,
  selectTransition,
} from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import { useInspect } from "./hooks/use-inspect";
import styles from "./InspectHud.module.css";

export function InspectHud() {
  const mode = useGameStore(selectMode);
  const scene = useGameStore(selectScene);
  const layers = useGameStore(selectPerception);
  const transition = useGameStore(selectTransition);
  const gazeTarget = useGameStore(selectGazeTargetObjectId);
  const noticed = useGameStore(selectNoticedObjectIds);
  const inspectObject = useInspect();
  // View state only (which list is shown), not game state.
  const [listAll, setListAll] = useState(false);

  if (mode !== "possessed" || scene === null || layers === null || transition !== null) return null;

  const open = [...new Set(layers.inspectables.filter((i) => !i.collected).map((i) => i.objectId))];
  const labelOf = (objectId: string) => scene.objects.find((o) => o.id === objectId)?.label ?? objectId;
  const target = gazeTarget !== null && open.includes(gazeTarget) ? gazeTarget : null;
  const listed = open.filter((id) => id !== target && (listAll || noticed.has(id)));

  return (
    <>
      <Reticle active={target !== null} />
      {open.length === 0 ? null : (
        <HudSlot name="bottomCenter">
          <Panel padding="sm">
            <div className={styles.stack}>
              {target !== null ? (
                <div className={styles.row} aria-live="polite">
                  <Button variant="primary" onClick={() => inspectObject(target)}>
                    {copy.inspect(labelOf(target))} <Kbd>{copy.enter}</Kbd>
                  </Button>
                </div>
              ) : (
                <Text size="sm" tone="muted">
                  {copy.lookHint}
                </Text>
              )}

              {listed.length > 0 ? (
                <>
                  <Text size="sm" tone="muted">
                    {listAll ? copy.heading : copy.noticed}
                  </Text>
                  <ul className={styles.row} aria-label={listAll ? copy.heading : copy.noticed}>
                    {listed.map((objectId) => (
                      <li key={objectId}>
                        <Button onClick={() => inspectObject(objectId)}>{copy.inspect(labelOf(objectId))}</Button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              <div className={styles.row}>
                <Button variant="ghost" aria-pressed={listAll} onClick={() => setListAll((v) => !v)}>
                  {listAll ? copy.listFewer : copy.listEverything}
                </Button>
              </div>
            </div>
          </Panel>
        </HudSlot>
      )}
    </>
  );
}
