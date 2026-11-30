// Look around inside someone's head (issue #20, item 1). Pure maths, tested in gaze.test.ts.
// The head turns within a cone around the character's lookAt; a clue lights up only when it is
// near the centre of the view. Candidates come from PerceptionLayers.inspectables plus public
// object positions, never from visibleTo (leak rule).
import type { Vec3 } from "@/world/core";

const DEG = Math.PI / 180;

/** Default head-turn limits around the character's lookAt. */
export const GAZE_YAW_LIMIT = 50 * DEG;
export const GAZE_PITCH_LIMIT = 25 * DEG;
/** A clue counts as looked at within this angle of the centre of the view. */
export const GAZE_CONE = 12 * DEG;
/** Extra turn allowed past the furthest clue, so it can sit in the middle of the view. */
const REACH_MARGIN = 4 * DEG;
/** Hard limits, even when a clue sits behind the character. */
const MAX_YAW = 175 * DEG;
const MAX_PITCH = 75 * DEG;
/** Never look straight up or down (the camera would flip). */
const MAX_ABSOLUTE_PITCH = 85 * DEG;
/** Radians of head turn per pixel of drag, and per second while an arrow key is held. */
export const GAZE_DRAG_PER_PX = 0.004;
export const GAZE_KEY_SPEED = 1.1;
/** Ease-back rate (1/s) towards the character's own gaze, and the pause before it starts. */
export const GAZE_RETURN_RATE = 1.2;
export const GAZE_RETURN_DELAY_S = 1.2;

export type GazeOffset = { yaw: number; pitch: number };
export type GazeLimits = { yaw: number; pitch: number };
export type GazeCandidate = { objectId: string; point: Vec3 };

export const NO_OFFSET: GazeOffset = { yaw: 0, pitch: 0 };

/** Yaw (0 looks towards +Z) and pitch (positive up) of the direction from `from` to `to`. */
export function directionAngles(from: Vec3, to: Vec3): { yaw: number; pitch: number } {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  return { yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

/** Angle wrapped into (-π, π]. */
function wrap(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a <= -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * How far this head may turn. At least the default cone, widened just enough that every clue
 * the character could notice can be brought to the centre of the view, so no clue is ever
 * out of reach (no fail state), whatever scene the AI generates.
 */
export function gazeLimits(eye: Vec3, lookAt: Vec3, targets: readonly Vec3[]): GazeLimits {
  const base = directionAngles(eye, lookAt);
  let yaw = GAZE_YAW_LIMIT;
  let pitch = GAZE_PITCH_LIMIT;
  for (const target of targets) {
    const angles = directionAngles(eye, target);
    yaw = Math.max(yaw, Math.abs(wrap(angles.yaw - base.yaw)) + REACH_MARGIN);
    pitch = Math.max(pitch, Math.abs(angles.pitch - base.pitch) + REACH_MARGIN);
  }
  return { yaw: Math.min(yaw, MAX_YAW), pitch: Math.min(pitch, MAX_PITCH) };
}

export function clampGaze(offset: GazeOffset, limits: GazeLimits): GazeOffset {
  return {
    yaw: Math.max(-limits.yaw, Math.min(limits.yaw, offset.yaw)),
    pitch: Math.max(-limits.pitch, Math.min(limits.pitch, offset.pitch)),
  };
}

/** The point the turned head looks at: lookAt rotated by `offset` around the eye. */
export function gazeLookAt(eye: Vec3, lookAt: Vec3, offset: GazeOffset): Vec3 {
  const base = directionAngles(eye, lookAt);
  const distance = Math.max(0.5, Math.hypot(lookAt[0] - eye[0], lookAt[1] - eye[1], lookAt[2] - eye[2]));
  const yaw = base.yaw + offset.yaw;
  const pitch = Math.max(-MAX_ABSOLUTE_PITCH, Math.min(MAX_ABSOLUTE_PITCH, base.pitch + offset.pitch));
  const c = Math.cos(pitch);
  return [
    eye[0] + Math.sin(yaw) * c * distance,
    eye[1] + Math.sin(pitch) * distance,
    eye[2] + Math.cos(yaw) * c * distance,
  ];
}

/** Angle between the view direction (eye → gazePoint) and the direction to `point`. */
export function angleToTarget(eye: Vec3, gazePoint: Vec3, point: Vec3): number {
  const a: Vec3 = [gazePoint[0] - eye[0], gazePoint[1] - eye[1], gazePoint[2] - eye[2]];
  const b: Vec3 = [point[0] - eye[0], point[1] - eye[1], point[2] - eye[2]];
  const la = Math.hypot(...a);
  const lb = Math.hypot(...b);
  if (la < 1e-9 || lb < 1e-9) return 0;
  const cos = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb);
  return Math.acos(Math.max(-1, Math.min(1, cos)));
}

export function inCone(eye: Vec3, gazePoint: Vec3, point: Vec3, cone = GAZE_CONE): boolean {
  return angleToTarget(eye, gazePoint, point) <= cone;
}

/** The candidate nearest the centre of the view, if any is inside the cone. */
export function pickGazeTarget(
  eye: Vec3,
  gazePoint: Vec3,
  candidates: readonly GazeCandidate[],
  cone = GAZE_CONE,
): string | null {
  let best: { id: string; angle: number } | null = null;
  for (const candidate of candidates) {
    const angle = angleToTarget(eye, gazePoint, candidate.point);
    if (angle > cone) continue;
    if (best === null || angle < best.angle) best = { id: candidate.objectId, angle };
  }
  return best?.id ?? null;
}

/** Eases the offset back towards the character's own gaze by `dt` seconds. */
export function easeGazeBack(offset: GazeOffset, dt: number): GazeOffset {
  const k = Math.exp(-GAZE_RETURN_RATE * Math.min(Math.max(dt, 0), 0.1));
  const yaw = offset.yaw * k;
  const pitch = offset.pitch * k;
  return {
    yaw: Math.abs(yaw) < 1e-4 ? 0 : yaw,
    pitch: Math.abs(pitch) < 1e-4 ? 0 : pitch,
  };
}

/**
 * Height to aim at for objects that stand on the floor (their position is their base): the
 * middle of a doorway, the seat of a sofa. Props that already sit on a surface use their point.
 */
const AIM_HEIGHT: Readonly<Record<string, number>> = {
  door: 1.05,
  "kitchen-doorway": 1.1,
  sofa: 0.5,
  table: 0.77,
  desk: 0.75,
  chair: 0.5,
  shelf: 1.0,
  speaker: 0.2,
};

export function aimPoint(assetKey: string, position: Vec3): Vec3 {
  const lift = position[1] < 0.05 ? (AIM_HEIGHT[assetKey] ?? 0.5) : 0.03;
  return [position[0], position[1] + lift, position[2]];
}
