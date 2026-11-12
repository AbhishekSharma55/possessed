// A candle-glow ring around each object the possessed character can inspect. Collected ones dim.
// Reads PerceptionLayers.inspectables only, never visibleTo (leak rule).
import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";
import { EFFECT_PRIORITY, assetFor, palette, useCalmMode, useEffectSlot } from "@/world/core";
import { selectPerception, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { useInspect } from "../hooks/use-inspect";

/** A ring a little wider than the object, so small props get small rings. */
function ringRadius(assetKey: string): number {
  const [w, , d] = assetFor(assetKey).size;
  return Math.min(Math.max(Math.max(w, d) / 2 + 0.06, 0.1), 0.6);
}

type RingProps = {
  position: [number, number, number];
  /** Ring radius in metres, a little wider than the object it surrounds. */
  radius: number;
  collected: boolean;
  calm: boolean;
  onInspect: () => void;
};

function Ring({ position, radius, collected, calm, onInspect }: RingProps) {
  const mesh = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (mesh.current === null || calm || collected) return;
    // A slow breath (well under 3 Hz).
    const s = 1 + Math.sin(clock.elapsedTime * 1.6) * 0.08;
    mesh.current.scale.set(s, s, s);
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (!collected) onInspect();
  };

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
  const calm = useCalmMode();
  const inspectObject = useInspect();
  const allowed = useEffectSlot("inspectOutline", EFFECT_PRIORITY.inspectOutline, layers !== null);

  if (scene === null || layers === null || !allowed) return null;

  const byObject = new Map<string, boolean>();
  for (const item of layers.inspectables) {
    // An object stays "uncollected" while any of its evidence is still to find.
    byObject.set(item.objectId, (byObject.get(item.objectId) ?? true) && item.collected);
  }

  return (
    <>
      {[...byObject.entries()].map(([objectId, collected]) => {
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
            onInspect={() => inspectObject(objectId)}
          />
        );
      })}
    </>
  );
}
