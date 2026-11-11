// Moves the camera. With no target the player orbits freely (ghost view); with a target the camera
// eases to it (possession dive, timeline rail). Calm mode jumps instead of moving (AGENTS.md §4.3).
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { Vec3 } from "@possessed/scene-schema";
import { useEffect, useRef, useState } from "react";
import { Vector3 } from "three";
import { smoothing } from "@/design-system/motion";

export type CameraTarget = { position: Vec3; lookAt: Vec3 };

export type CameraRigProps = {
  target: CameraTarget | null;
  /** Time constant of the ease, in ms. About a third of the visible move duration. */
  easeMs: number;
  calm: boolean;
};

const GHOST_HOME: CameraTarget = { position: [0, 4.5, 7.5], lookAt: [0, 0.8, -0.5] };

export function CameraRig({ target, easeMs, calm }: CameraRigProps) {
  const { camera } = useThree();
  const goalPosition = useRef(new Vector3(...GHOST_HOME.position));
  const goalLookAt = useRef(new Vector3(...GHOST_HOME.lookAt));
  const currentLookAt = useRef(new Vector3(...GHOST_HOME.lookAt));
  // True while easing back to the ghost home view; orbit controls take over once it arrives.
  const [homing, setHoming] = useState(false);

  useEffect(() => {
    const next = target ?? GHOST_HOME;
    goalPosition.current.set(...next.position);
    goalLookAt.current.set(...next.lookAt);
    if (calm) {
      camera.position.copy(goalPosition.current);
      currentLookAt.current.copy(goalLookAt.current);
      camera.lookAt(currentLookAt.current);
      setHoming(false);
    } else {
      setHoming(target === null);
    }
  }, [target, calm, camera]);

  useFrame((_, delta) => {
    if (target === null && !homing) return;
    const k = calm ? 1 : smoothing(delta, easeMs);
    camera.position.lerp(goalPosition.current, k);
    currentLookAt.current.lerp(goalLookAt.current, k);
    camera.lookAt(currentLookAt.current);
    if (homing && camera.position.distanceTo(goalPosition.current) < 0.05) {
      setHoming(false);
    }
  });

  return target === null && !homing ? (
    <OrbitControls
      target={GHOST_HOME.lookAt}
      enablePan={false}
      minDistance={3}
      maxDistance={11}
      maxPolarAngle={Math.PI / 2.1}
    />
  ) : null;
}
