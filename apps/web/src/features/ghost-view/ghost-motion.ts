// Ghost drift (issue #20, item 3). Pure: the CameraDirector steps it every frame.
// The ghost floats at a fixed height, moves at a slow drifting pace, stays inside the room and
// never passes through figures or large furniture. Reads public layout only (positions, asset
// keys and the head direction from characterFacing), never belief data.
import type { Scene } from "@possessed/scene-schema";
import { characterFacing } from "@/engine/perception";
import type { Vec3 } from "@/world/core";
import { ghostCameraPose, roomBounds, type CameraPose } from "./stage-layout";

/** Ghost eye height in metres. */
export const GHOST_HEIGHT = 1.7;
/** Drift speed, metres per second. */
export const GHOST_SPEED = 1.0;
/** Seconds to reach most of the target speed (outside calm mode). */
export const GHOST_EASE_S = 0.35;
/** Keep the ghost this far from every wall. */
export const WALL_MARGIN = 0.4;
/** Look up/down limit while drifting. */
export const GHOST_PITCH_LIMIT = 0.7;
/** Radians of turn per pixel of drag. */
export const DRAG_TURN_PER_PX = 0.005;

/** Possess-by-approach: this close (metres) and within this angle of where the ghost faces. */
export const APPROACH_DISTANCE = 1.5;
export const APPROACH_CONE = (35 * Math.PI) / 180;

export type GhostState = {
  /** x, z on the floor plan; y is always GHOST_HEIGHT. */
  position: Vec3;
  /** Yaw in radians around +Y; 0 looks towards +Z. */
  heading: number;
  /** Pitch in radians; positive looks up. */
  pitch: number;
  /** Horizontal velocity [vx, vz] in m/s. */
  velocity: readonly [number, number];
};

export type Obstacle = { x: number; z: number; radius: number };

/** Footprint radius of furniture the ghost must drift around. Small props are ignored. */
const FURNITURE_RADIUS: Readonly<Record<string, number>> = {
  table: 0.85,
  sofa: 0.95,
  desk: 0.55,
  shelf: 0.7,
  chair: 0.32,
};
/** A standing or seated figure. */
const FIGURE_RADIUS = 0.45;

/** Everything solid on the floor: figures and large furniture (by asset key). */
export function ghostObstacles(scene: Scene): Obstacle[] {
  const obstacles: Obstacle[] = scene.characters.map((c) => ({
    x: c.position[0],
    z: c.position[2],
    radius: FIGURE_RADIUS,
  }));
  for (const object of scene.objects) {
    const radius = FURNITURE_RADIUS[object.assetKey];
    if (radius === undefined || object.position[1] > 0.3) continue;
    obstacles.push({ x: object.position[0], z: object.position[2], radius });
  }
  return obstacles;
}

/** Unit direction the ghost looks in. */
export function lookDirection(heading: number, pitch: number): Vec3 {
  const c = Math.cos(pitch);
  return [Math.sin(heading) * c, Math.sin(pitch), Math.cos(heading) * c];
}

/** The camera pose for a ghost state: at the ghost's eyes, looking 2 m ahead. */
export function ghostPose(state: GhostState): CameraPose {
  const [dx, dy, dz] = lookDirection(state.heading, state.pitch);
  const [x, y, z] = state.position;
  return { position: [x, y, z], lookAt: [x + dx * 2, y + dy * 2, z + dz * 2] };
}

/** Keeps a floor position inside the room and outside every obstacle. */
export function constrain(
  x: number,
  z: number,
  roomTemplate: string,
  obstacles: readonly Obstacle[],
): readonly [number, number] {
  const { halfWidth, halfDepth } = roomBounds(roomTemplate);
  let px = x;
  let pz = z;
  // Two passes: pushing out of one obstacle can push into a neighbour.
  for (let pass = 0; pass < 2; pass += 1) {
    for (const o of obstacles) {
      const dx = px - o.x;
      const dz = pz - o.z;
      const distance = Math.hypot(dx, dz);
      if (distance >= o.radius) continue;
      if (distance < 1e-6) {
        px = o.x + o.radius;
        continue;
      }
      px = o.x + (dx / distance) * o.radius;
      pz = o.z + (dz / distance) * o.radius;
    }
    px = Math.max(-halfWidth + WALL_MARGIN, Math.min(halfWidth - WALL_MARGIN, px));
    pz = Math.max(-halfDepth + WALL_MARGIN, Math.min(halfDepth - WALL_MARGIN, pz));
  }
  return [px, pz];
}

export type StepContext = {
  roomTemplate: string;
  obstacles: readonly Obstacle[];
  /** Calm mode: no easing, movement stops the moment keys are released. */
  calm: boolean;
};

/**
 * Advances the ghost by `dt` seconds. `input.y` moves forward/back along the heading,
 * `input.x` strafes right/left. `turn` adds yaw and pitch (radians) from a drag.
 */
export function stepGhost(
  state: GhostState,
  input: { x: number; y: number },
  turn: { yaw: number; pitch: number },
  dt: number,
  context: StepContext,
): GhostState {
  const heading = state.heading + turn.yaw;
  const pitch = Math.max(-GHOST_PITCH_LIMIT, Math.min(GHOST_PITCH_LIMIT, state.pitch + turn.pitch));
  const forward: readonly [number, number] = [Math.sin(heading), Math.cos(heading)];
  // Looking along +Z with +Y up, the right-hand side is -X.
  const right: readonly [number, number] = [-Math.cos(heading), Math.sin(heading)];
  let wx = forward[0] * input.y + right[0] * input.x;
  let wz = forward[1] * input.y + right[1] * input.x;
  const length = Math.hypot(wx, wz);
  if (length > 1) {
    wx /= length;
    wz /= length;
  }
  const target: readonly [number, number] = [wx * GHOST_SPEED, wz * GHOST_SPEED];
  const step = Math.min(Math.max(dt, 0), 0.1);
  const t = context.calm ? 1 : 1 - Math.exp(-step / GHOST_EASE_S);
  const velocity: readonly [number, number] = [
    state.velocity[0] + (target[0] - state.velocity[0]) * t,
    state.velocity[1] + (target[1] - state.velocity[1]) * t,
  ];
  const [x, z] = constrain(
    state.position[0] + velocity[0] * step,
    state.position[2] + velocity[1] * step,
    context.roomTemplate,
    context.obstacles,
  );
  return { position: [x, GHOST_HEIGHT, z], heading, pitch, velocity };
}

/** Where the ghost starts in a new scene: the existing three-quarter view, at ghost height. */
export function ghostStart(scene: Scene): GhostState {
  const pose = ghostCameraPose(scene.setting.roomTemplate);
  const [px, , pz] = pose.position;
  const [lx, ly, lz] = pose.lookAt;
  const [x, z] = constrain(px, pz, scene.setting.roomTemplate, ghostObstacles(scene));
  const heading = Math.atan2(lx - x, lz - z);
  const pitch = Math.max(
    -GHOST_PITCH_LIMIT,
    Math.atan2(ly - GHOST_HEIGHT, Math.hypot(lx - x, lz - z)),
  );
  return { position: [x, GHOST_HEIGHT, z], heading, pitch, velocity: [0, 0] };
}

/** Leaving a body: a step behind that character, facing where they were looking. */
export function behindCharacter(scene: Scene, characterId: string): GhostState {
  const character = scene.characters.find((c) => c.id === characterId);
  if (character === undefined) return ghostStart(scene);
  const heading = characterFacing(scene)[characterId] ?? 0;
  const back = 0.95;
  const [cx, , cz] = character.position;
  const [x, z] = constrain(
    cx - Math.sin(heading) * back,
    cz - Math.cos(heading) * back,
    scene.setting.roomTemplate,
    ghostObstacles(scene),
  );
  return { position: [x, GHOST_HEIGHT, z], heading, pitch: -0.2, velocity: [0, 0] };
}

/**
 * The character the ghost has drifted up to: within APPROACH_DISTANCE and roughly in front
 * (within APPROACH_CONE of the heading). The nearest wins. Null if nobody.
 */
export function approachTarget(state: GhostState, scene: Scene): string | null {
  let best: { id: string; distance: number } | null = null;
  const [fx, fz] = [Math.sin(state.heading), Math.cos(state.heading)];
  for (const character of scene.characters) {
    const dx = character.position[0] - state.position[0];
    const dz = character.position[2] - state.position[2];
    const distance = Math.hypot(dx, dz);
    if (distance > APPROACH_DISTANCE || distance < 1e-6) continue;
    const cos = (dx * fx + dz * fz) / distance;
    if (Math.acos(Math.max(-1, Math.min(1, cos))) > APPROACH_CONE) continue;
    if (best === null || distance < best.distance) best = { id: character.id, distance };
  }
  return best?.id ?? null;
}
