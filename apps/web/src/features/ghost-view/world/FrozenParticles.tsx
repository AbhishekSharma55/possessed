import { useFrame } from "@react-three/fiber";
import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { MeshBasicMaterial, Object3D, SphereGeometry } from "three";
import { palette, useCalmMode, type Vec3 } from "@/world/core";

type FrozenParticlesProps = {
  count?: number;
  /** Box the dust fills: [width, height, depth] in metres, centred on `center`. */
  size?: Vec3;
  center?: Vec3;
  /** Deterministic layout (AGENTS.md §8 spirit: no unseeded randomness). */
  seed?: number;
};

/** Small seeded PRNG (mulberry32). */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Drift is almost nothing: a few millimetres over many seconds. Time is frozen.
const DRIFT_AMPLITUDE = 0.006;
const DRIFT_SPEED = 0.15;
const DEFAULT_SIZE: Vec3 = [7.5, 2.6, 5.5];
const DEFAULT_CENTER: Vec3 = [0, 1.35, 0];

/**
 * Dust suspended in the air, one draw call (instanced). Calm mode stops the
 * drift entirely (AGENTS.md §4.3).
 */
export function FrozenParticles({
  count = 320,
  size = DEFAULT_SIZE,
  center = DEFAULT_CENTER,
  seed = 1031,
}: FrozenParticlesProps) {
  const calm = useCalmMode();
  const meshRef = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);

  const motes = useMemo(() => {
    const random = createRandom(seed);
    return Array.from({ length: count }, () => ({
      base: [
        center[0] + (random() - 0.5) * size[0],
        center[1] + (random() - 0.5) * size[1],
        center[2] + (random() - 0.5) * size[2],
      ] as const,
      phase: random() * Math.PI * 2,
      scale: 0.5 + random() * 0.9,
    }));
  }, [count, size, center, seed]);

  const geometry = useMemo(() => new SphereGeometry(0.006, 6, 4), []);
  const material = useMemo(
    () =>
      new MeshBasicMaterial({
        color: palette.bone,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      }),
    [],
  );
  useLayoutEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  const place = useCallback(
    (time: number) => {
      const mesh = meshRef.current;
      if (!mesh) return;
      motes.forEach((mote, index) => {
        const offset = Math.sin(time * DRIFT_SPEED + mote.phase) * DRIFT_AMPLITUDE;
        dummy.position.set(mote.base[0] + offset * 0.5, mote.base[1] + offset, mote.base[2]);
        dummy.scale.setScalar(mote.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    [motes, dummy],
  );

  // Initial layout (and the whole story in calm mode).
  useLayoutEffect(() => {
    place(0);
  }, [place]);

  useFrame(({ clock }) => {
    if (calm) return; // Calm-mode branch: dust stays perfectly still.
    place(clock.elapsedTime);
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
}
