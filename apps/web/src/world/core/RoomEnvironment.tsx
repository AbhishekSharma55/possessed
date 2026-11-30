/**
 * Image-based light for a room, baked once from a handful of glowing panels (windows,
 * chandelier, floor bounce). Gives PBR materials soft reflections and fill without loading
 * any HDR file, and without drei's <Environment> (its loaders cost ~100 KB gzipped).
 * SHARED (label `ui-kit`).
 */
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import {
  BackSide,
  BoxGeometry,
  CircleGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type Color,
} from "three";
import type { V3 } from "./kit";
import { useQualityTier } from "./quality";

export type LightPanel = {
  shape: "rect" | "circle";
  color: Color;
  intensity: number;
  position: V3;
  rotation?: V3;
  /** Width and height (rect) or diameter (circle), metres. */
  size: readonly [number, number];
};

type RoomEnvironmentProps = {
  panels: readonly LightPanel[];
  /** Colour of the dim room box the panels sit in. */
  ambient: Color;
  /** scene.environmentIntensity. */
  intensity: number;
};

export function RoomEnvironment({ panels, ambient, intensity }: RoomEnvironmentProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  // Minimal quality skips image-based light: every lit pixel saves the environment lookups.
  const tier = useQualityTier();

  useLayoutEffect(() => {
    if (tier === 0) return;
    const bake = new Scene();
    const disposables: Array<{ dispose: () => void }> = [];
    const room = new Mesh(
      new BoxGeometry(14, 8, 14),
      new MeshBasicMaterial({ color: ambient, side: BackSide }),
    );
    disposables.push(room.geometry, room.material);
    bake.add(room);
    for (const panel of panels) {
      const geometry =
        panel.shape === "circle"
          ? new CircleGeometry(panel.size[0] / 2, 24)
          : new PlaneGeometry(panel.size[0], panel.size[1]);
      const material = new MeshBasicMaterial({
        color: panel.color.clone().multiplyScalar(panel.intensity),
        side: DoubleSide,
      });
      const mesh = new Mesh(geometry, material);
      mesh.position.set(...panel.position);
      if (panel.rotation) mesh.rotation.set(...panel.rotation);
      disposables.push(geometry, material);
      bake.add(mesh);
    }
    const pmrem = new PMREMGenerator(gl);
    const target = pmrem.fromScene(bake, 0.04);
    pmrem.dispose();
    const previous = scene.environment;
    const previousIntensity = scene.environmentIntensity;
    scene.environment = target.texture;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = previous;
      scene.environmentIntensity = previousIntensity;
      target.dispose();
      for (const item of disposables) item.dispose();
    };
  }, [gl, scene, panels, ambient, intensity, tier]);

  return null;
}
