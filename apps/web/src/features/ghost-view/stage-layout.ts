// Pure layout rules for SceneStage: which way props face, where the ghost camera sits and
// where the lights go. Reads only public scene layout (object positions, asset keys,
// room template), never belief data.
import type { Scene, SceneObject } from "@possessed/scene-schema";
import { ROOM_BOUNDS, type RoomBounds, type Vec3 } from "@/world/core";

/** Props that stand against a wall and face into the room. */
const WALL_PROPS = new Set([
  "door",
  "kitchen-doorway",
  "clock",
  "shelf",
  "sofa",
  "speaker",
  "coat",
]);
/** Props a chair turns towards. */
const SURFACES = new Set(["table", "desk"]);
/** Props that give off light. */
const LIGHT_SOURCES = new Set(["candle", "jack-o-lantern"]);
/** Point lights cost per pixel; keep at most this many from props (AGENTS.md §6 budget). */
export const MAX_PROP_LIGHTS = 3;

const FALLBACK_BOUNDS: RoomBounds = { halfWidth: 3.5, halfDepth: 3 };

export function roomBounds(roomTemplate: string): RoomBounds {
  return Object.hasOwn(ROOM_BOUNDS, roomTemplate)
    ? ROOM_BOUNDS[roomTemplate as keyof typeof ROOM_BOUNDS]
    : FALLBACK_BOUNDS;
}

/** Yaw (radians around +Y, 0 faces +Z) that turns +Z towards (dx, dz). */
function yawTowards(dx: number, dz: number): number {
  return dx === 0 && dz === 0 ? 0 : Math.atan2(dx, dz);
}

/**
 * Which way an object faces.
 * - Wall props face away from their nearest wall, into the room (snapped to 90°).
 * - Chairs face the nearest table or desk.
 * - Everything else keeps the builder's default (+Z).
 */
export function objectYaw(object: SceneObject, scene: Scene): number {
  const [x, , z] = object.position;
  if (WALL_PROPS.has(object.assetKey)) {
    const { halfWidth, halfDepth } = roomBounds(scene.setting.roomTemplate);
    if (Math.abs(x) / halfWidth > Math.abs(z) / halfDepth) {
      return x > 0 ? -Math.PI / 2 : Math.PI / 2;
    }
    return z > 0 ? Math.PI : 0;
  }
  if (object.assetKey === "chair") {
    let nearest: SceneObject | null = null;
    let best = Number.POSITIVE_INFINITY;
    for (const other of scene.objects) {
      if (!SURFACES.has(other.assetKey)) continue;
      const distance = Math.hypot(other.position[0] - x, other.position[2] - z);
      if (distance < best) {
        best = distance;
        nearest = other;
      }
    }
    return nearest ? yawTowards(nearest.position[0] - x, nearest.position[2] - z) : 0;
  }
  return 0;
}

export type CameraPose = { position: Vec3; lookAt: Vec3 };

/** A three-quarter view of the room from the open (+Z) side, high enough to see everyone. */
export function ghostCameraPose(roomTemplate: string): CameraPose {
  const { halfWidth, halfDepth } = roomBounds(roomTemplate);
  return {
    position: [halfWidth * 1.15, 3.4, halfDepth * 2.15],
    lookAt: [-0.3, 0.8, -halfDepth * 0.15],
  };
}

export type PropLight = { objectId: string; position: Vec3 };

/** Warm point lights at the scene's candles and lanterns, capped at MAX_PROP_LIGHTS. */
export function propLights(scene: Scene): PropLight[] {
  return scene.objects
    .filter((object) => LIGHT_SOURCES.has(object.assetKey))
    .slice(0, MAX_PROP_LIGHTS)
    .map((object) => ({
      objectId: object.id,
      position: [object.position[0], object.position[1] + 0.3, object.position[2]],
    }));
}
