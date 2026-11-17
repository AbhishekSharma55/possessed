// Perception layers (F3), mounted once by App.tsx. While possessing someone, the world is
// re-rendered through their PerceptionLayers: fog over blind spots, focus on what held their
// attention, an emotion grade, their assumptions as ghost text, and a HUD with their inner
// thought, what they heard and a text fallback for the ghost text.
//
// Leak rule: everything here comes from `selectPerception` (PerceptionLayers) plus public
// object labels and positions. Nothing reads belief data, visibleTo or heldBy.
import { HudSlot, Panel, Text } from "@/design-system";
import { selectMode, selectPerception, selectScene, selectTransition } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { SceneContent, type Vec3 } from "@/world/core";
import { copy } from "./copy";
import styles from "./PerceptionLayer.module.css";
import { EmotionGrade } from "./world/EmotionGrade";
import { FocusPass } from "./world/FocusPass";
import { FogShells } from "./world/FogShells";
import { GhostText } from "./world/GhostText";

/** A heard line that starts or ends mid-sentence glitches at that edge. */
function partialEdges(fragment: string): string {
  const start = fragment.startsWith("…");
  const end = fragment.endsWith("…");
  return [start && styles.cutStart, end && styles.cutEnd].filter(Boolean).join(" ");
}

export function PerceptionLayer() {
  const scene = useGameStore(selectScene);
  const mode = useGameStore(selectMode);
  const layers = useGameStore(selectPerception);
  const transition = useGameStore(selectTransition);

  if (scene === null || layers === null) return null;

  const focusObject = scene.objects.find((o) => o.id === layers.focus[0]);
  const focusTarget: Vec3 | null = focusObject ? focusObject.position : null;
  const labelOf = (objectId: string) =>
    scene.objects.find((o) => o.id === objectId)?.label ?? objectId;
  // The HUD appears once the dive has settled, and stays hidden behind overlays.
  const showHud = mode === "possessed" && transition === null;

  return (
    <>
      <SceneContent>
        <FogShells objects={scene.objects} blindSpots={layers.blindSpots} />
        <GhostText assumptions={layers.assumptions} objects={scene.objects} />
        {focusTarget ? <FocusPass target={focusTarget} /> : null}
        <EmotionGrade emotion={layers.emotion} />
      </SceneContent>

      {showHud ? (
        <>
          <HudSlot name="topLeft">
            <Panel padding="sm">
              <Text size="sm" tone="muted">
                {copy.emotion[layers.emotion]}
              </Text>
            </Panel>
          </HudSlot>

          <HudSlot name="bottomLeft">
            <Panel padding="sm" as="aside" aria-label={copy.innerThoughtLabel}>
              <p className={styles.innerThought}>{layers.innerThought}</p>
            </Panel>

            <Panel padding="sm" as="section" aria-label={copy.heardLabel}>
              <Text size="sm" tone="muted">
                {copy.heardLabel}
              </Text>
              <ul className={styles.list}>
                {layers.hearing.map((sound) => (
                  <li key={sound.objectId} className={styles.caption} data-clarity={sound.clarity}>
                    {sound.fragment ? (
                      <q className={partialEdges(sound.fragment)}>{sound.fragment}</q>
                    ) : (
                      <span>[{copy.sound(labelOf(sound.objectId), copy[sound.clarity])}]</span>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>

            {layers.assumptions.length > 0 ? (
              <Panel padding="sm" as="section" aria-label={copy.assumptionsLabel}>
                <Text size="sm" tone="muted">
                  {copy.assumptionsLabel}
                </Text>
                <ul className={styles.list}>
                  {layers.assumptions.map((assumption) => (
                    <li
                      key={assumption.id}
                      className={styles.assumption}
                      data-exposed={assumption.exposed || undefined}
                    >
                      {assumption.text}
                      {assumption.exposed ? (
                        <span className={styles.exposedTag}> ({copy.exposed})</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </Panel>
            ) : null}
          </HudSlot>
        </>
      ) : null}
    </>
  );
}
