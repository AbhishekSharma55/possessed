// Assumptions written onto the world in handwritten ghost text, near their anchor objects.
// Exposed ones render cracked and dimmed. The HUD shows the same text as a readable fallback.
import { Html } from "@react-three/drei";
import { cx } from "@/design-system";
import { EFFECT_PRIORITY, useEffectSlot } from "@/world/core";
import { selectPerception, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import styles from "./GhostText.module.css";

export function GhostText() {
  const scene = useGameStore(selectScene);
  const layers = useGameStore(selectPerception);
  const allowed = useEffectSlot("ghostText", EFFECT_PRIORITY.ghostText, layers !== null);

  if (scene === null || layers === null || !allowed) return null;

  return (
    <>
      {layers.assumptions.map((assumption, index) => {
        const anchor = scene.objects.find((o) => o.id === assumption.anchorObjectId);
        if (anchor === undefined) return null;
        const [x, y, z] = anchor.position;
        return (
          <Html
            key={assumption.id}
            position={[x, y + 0.9 + index * 0.35, z]}
            center
            // No distanceFactor: a fixed, readable size. Scaling by distance made text near the
            // camera fill the screen.
            zIndexRange={[15, 5]}
          >
            {/* aria-hidden goes on the DOM node: on <Html> it would reach the R3F group and crash.
                Screen readers get the same text from the HUD fallback. */}
            <span aria-hidden="true" className={cx(styles.ghost, assumption.exposed && styles.exposed)}>
              {assumption.text}
            </span>
          </Html>
        );
      })}
    </>
  );
}
