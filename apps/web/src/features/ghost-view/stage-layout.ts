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

/** Ceiling height the ghost camera must stay under (the lowest room is 3.1 m). */
const CAMERA_CEILING = 2.75;
/** Keep the lens this far from any wall. */
const WALL_MARGIN = 0.3;

export type GhostOrbit = {
  target: Vec3;
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  /** Full turn: the ghost can look at every wall. */
  minAzimuthAngle: number;
  maxAzimuthAngle: number;
};

/**
 * Orbit limits for the ghost view. The ghost circles the middle of the room, all the way
 * round (360°), and stays INSIDE it: every reachable position is under the ceiling and clear
 * of all four walls, so the room always fills the frame instead of floating in the void.
 */
export function ghostOrbit(roomTemplate: string): GhostOrbit {
  const { halfWidth, halfDepth } = roomBounds(roomTemplate);
  const target: Vec3 = [0, 0.9, 0];
  const minPolarAngle = 1.05;
  const maxPolarAngle = 1.42;
  // The horizontal radius is at most the distance, so this clears every wall at any angle.
  const maxDistance = Math.min(
    Math.min(halfWidth, halfDepth) - WALL_MARGIN,
    (CAMERA_CEILING - target[1]) / Math.cos(minPolarAngle),
  );
  return {
    target,
    minDistance: Math.min(1.4, maxDistance * 0.6),
    maxDistance,
    minPolarAngle,
    maxPolarAngle,
    minAzimuthAngle: Number.NEGATIVE_INFINITY,
    maxAzimuthAngle: Number.POSITIVE_INFINITY,
  };
}

/**
 * The starting ghost view: near the front of the room, a little above head height, looking
 * across it the way a film camera would. Drag to turn all the way round.
 */
export function ghostCameraPose(roomTemplate: string): CameraPose {
  const orbit = ghostOrbit(roomTemplate);
  const distance = orbit.maxDistance * 0.97;
  const polar = 1.15;
  const azimuth = 0.35;
  const [tx, ty, tz] = orbit.target;
  const horizontal = distance * Math.sin(polar);
  return {
    position: [
      tx + horizontal * Math.sin(azimuth),
      ty + distance * Math.cos(polar),
      tz + horizontal * Math.cos(azimuth),
    ],
    lookAt: orbit.target,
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
