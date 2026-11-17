// TODO(S7): use mock-scene.json (then Scene 1 JSON) via the store once Person B's
// schema and scene-loader land. These hardcoded values mirror
// docs/02-product/scenes/scene-01-the-empty-chair.md.
import type { Vec3 } from "@/world/core";

export type PlaceholderCharacter = {
  id: string;
  name: string;
  tagline: string;
  modelKey: string;
  pose: string;
  position: Vec3;
  /** Facing. The schema has no facing field yet (open item for S6). */
  rotationY: number;
};

export const placeholderScene = {
  roomTemplate: "apartment-living",
  characters: [
    {
      id: "maya",
      name: "Maya",
      tagline: "The one leaving",
      modelKey: "mannequin-f-coat",
      pose: "walking-coat-in-hand",
      position: [3.1, 0, 1.6],
      rotationY: Math.PI / 2,
    },
    {
      id: "arjun",
      name: "Arjun",
      tagline: "The one on the phone",
      modelKey: "mannequin-m-phone",
      pose: "phone-to-ear",
      position: [-2.5, 0, -2.45],
      rotationY: Math.PI,
    },
    {
      id: "riya",
      name: "Riya",
      tagline: "The birthday girl",
      modelKey: "mannequin-f-phone",
      pose: "seated-phone",
      position: [0.6, 0, -0.08],
      rotationY: Math.PI,
    },
    {
      id: "kabir",
      name: "Kabir",
      tagline: "The quiet observer",
      modelKey: "mannequin-m-casual",
      pose: "seated",
      position: [-2.6, 0, 1.62],
      rotationY: Math.PI,
    },
  ] satisfies PlaceholderCharacter[],
  camera: {
    position: [4.2, 3.4, 6.4] as Vec3,
    lookAt: [-0.3, 0.8, -0.6] as Vec3,
  },
} as const;
