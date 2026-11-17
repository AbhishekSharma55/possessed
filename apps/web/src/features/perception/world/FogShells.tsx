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

/** A soft radial puff, drawn once. */
function createPuffTexture(): CanvasTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.5, "rgba(255,255,255,0.8)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

const DRIFT = 0.03;
const DRIFT_SPEED = 0.2;
const MAX_OPACITY = 0.95;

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
      color: mix("mist", "void", 0.35),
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
