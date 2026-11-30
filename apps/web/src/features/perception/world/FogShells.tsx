// Fog over blind spots (perspective-system.md "Blind spot"): soft mist puffs gathered around
// every object the possessed character did not notice. One instanced draw call.
// Fog hides, it does not delete: the objects stay mounted underneath.
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  CanvasTexture,
  DoubleSide,
  type InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
} from "three";
import { duration } from "@/design-system";
import { mix, useCalmMode } from "@/world/core";
import type { SceneObject } from "@possessed/scene-schema";
import { mistPuffs } from "../fog-layout";

/**
 * A soft puff with a Gaussian falloff (no visible rim), drawn once. The alpha stays low even
 * at the centre, so overlapping puffs build up into haze instead of solid blobs.
 */
function createPuffTexture(): CanvasTexture | null {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const half = size / 2;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    gradient.addColorStop(t, `rgba(255,255,255,${Math.exp(-t * t * 4.5) * (1 - t)})`);
  }
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

const DRIFT = 0.03;
const DRIFT_SPEED = 0.2;
/** Enough to veil what they missed, never a solid wall: the room still reads around it. */
const MAX_OPACITY = 0.7;

type FogShellsProps = {
  objects: readonly SceneObject[];
  blindSpots: readonly string[];
};

export function FogShells({ objects, blindSpots }: FogShellsProps) {
  const calm = useCalmMode();
  const meshRef = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const puffs = useMemo(() => mistPuffs(objects, blindSpots), [objects, blindSpots]);
  const geometry = useMemo(() => new PlaneGeometry(1, 1), []);
  const material = useMemo(() => {
    const texture = createPuffTexture();
    return new MeshBasicMaterial({
      // Pale, slightly cool haze: reads as mist in a lit room, not as dirty grey smoke.
      color: mix("mist", "bone", 0.55),
      map: texture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: DoubleSide,
      fog: false,
    });
  }, []);
  useEffect(
    () => () => {
      geometry.dispose();
      material.map?.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  // Fade in when the blind spots change (a new possession). Calm mode uses the crossfade.
  const fadeStart = useRef(0);
  useLayoutEffect(() => {
    fadeStart.current = performance.now();
    material.opacity = 0;
  }, [puffs, material]);

  useFrame(({ camera, clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    // The fog fades in with the crossfade duration; in calm mode it does not drift.
    material.opacity =
      MAX_OPACITY * Math.min(1, (performance.now() - fadeStart.current) / duration.crossfade);
    const time = calm ? 0 : clock.elapsedTime;
    puffs.forEach((puff, index) => {
      const drift = Math.sin(time * DRIFT_SPEED + puff.phase) * DRIFT;
      dummy.position.set(puff.position[0] + drift, puff.position[1], puff.position[2] - drift);
      // Billboard: every puff faces the camera.
      dummy.quaternion.copy(camera.quaternion);
      dummy.scale.setScalar(puff.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (puffs.length === 0) return null;
  return (
    <instancedMesh
      key={puffs.length}
      ref={meshRef}
      args={[geometry, material, puffs.length]}
      frustumCulled={false}
      renderOrder={2}
    />
  );
}
