// TODO(A2): replaced by GhostCamera (free orbit/fly).
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import type { Vec3 } from "@/world/core";

type PlaceholderCameraProps = {
  position: Vec3;
  lookAt: Vec3;
};

/** Holds the shared camera still at a three-quarter view of the room. */
export function PlaceholderCamera({ position, lookAt }: PlaceholderCameraProps) {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    camera.position.set(...position);
    camera.lookAt(...lookAt);
    camera.updateProjectionMatrix();
  }, [camera, position, lookAt]);
  return null;
}
