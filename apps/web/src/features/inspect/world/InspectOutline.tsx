// A candle-glow ring around the clue at the centre of the possessed character's gaze.
// Clicking the canvas (CameraDirector) or pressing Enter inspects it; the ring itself only
// glows. No new draw calls: at most one ring is ever mounted.
// Reads PerceptionLayers.inspectables only, never visibleTo (leak rule).
// The rings are plain meshes, not a postprocessing effect, so they do not take an EffectsBudget slot.
import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";
import { palette, SceneContent, useCalmMode } from "@/world/core";
import { selectGazeTargetObjectId, selectPerception, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";

/** Hand-held props get a small ring; furniture and doorways a wider one. */
const SMALL_PROPS = new Set(["phone", "note", "teacher-note", "sticky-note", "gift", "gift-box", "candle", "laptop", "clock"]);

function ringRadius(assetKey: string): number {
  return SMALL_PROPS.has(assetKey) ? 0.18 : 0.42;
}

type RingProps = {
  position: [number, number, number];
  /** Ring radius in metres, a little wider than the object it surrounds. */
  radius: number;
  collected: boolean;
  calm: boolean;
};

function Ring({ position, radius, collected, calm }: RingProps) {
  const mesh = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (mesh.current === null || calm || collected) return;
    // A slow breath (well under 3 Hz).
    const s = 1 + Math.sin(clock.elapsedTime * 1.6) * 0.08;
    mesh.current.scale.set(s, s, s);
  });

  // The canvas click (CameraDirector) inspects the gazed clue; stop the event here so a
  // character behind the ring is not possessed by the same click.
  const handleClick = (event: ThreeEvent<MouseEvent>) => event.stopPropagation();

  return (
    <mesh
      ref={mesh}
      position={position}
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={handleClick}
      onPointerOver={() => {
        if (!collected) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
    >
      <torusGeometry args={[radius, Math.max(radius * 0.06, 0.008), 12, 48]} />
      <meshBasicMaterial
        color={collected ? palette.mist : palette.candle}
        transparent
        opacity={collected ? 0.25 : 0.95}
        toneMapped={false}
      />
    </mesh>
  );
}

export function InspectOutline() {
  const scene = useGameStore(selectScene);
  const layers = useGameStore(selectPerception);
  const gazeTarget = useGameStore(selectGazeTargetObjectId);
  const calm = useCalmMode();

  if (scene === null || layers === null) return null;

  const byObject = new Map<string, boolean>();
  for (const item of layers.inspectables) {
    // An object stays "uncollected" while any of its evidence is still to find.
    byObject.set(item.objectId, (byObject.get(item.objectId) ?? true) && item.collected);
  }

  // Issue #20: clues are found by looking. Only the one at the centre of the view glows;
  // every other clue stays dark until the player turns towards it.
  return (
    <SceneContent>
      {[...byObject.entries()].filter(([objectId]) => objectId === gazeTarget).map(([objectId, collected]) => {
        const object = scene.objects.find((o) => o.id === objectId);
        if (object === undefined) return null;
        const [x, y, z] = object.position;
        return (
          <Ring
            key={objectId}
            position={[x, Math.max(y, 0.02) + 0.05, z]}
            radius={ringRadius(object.assetKey)}
            collected={collected}
            calm={calm}
          />
        );
      })}
    </SceneContent>
  );
}
