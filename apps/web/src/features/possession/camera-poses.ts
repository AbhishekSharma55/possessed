// Camera placement for each moment of the experience, as pure functions. The CameraDirector
// samples these every frame. Inputs are PerceptionLayers viewpoints and public scene layout.
import type { PerceptionLayers, Scene } from "@possessed/scene-schema";
import { roomBounds } from "@/features/ghost-view";
import type { Vec3 } from "@/world/core";
import {
  easeInOut,
  easeOut,
  phase,
  transitionPlan,
  type TransitionKind,
} from "./transition-timeline";

export type CameraPose = { position: Vec3; lookAt: Vec3 };

export function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function scale(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function normalize(a: Vec3): Vec3 {
  const length = Math.hypot(a[0], a[1], a[2]);
  return length === 0 ? [0, 0, 1] : scale(a, 1 / length);
}

/**
 * How far behind the eyes the camera sits. A held phone is only ~10 cm from the eyes in the
 * scene data, closer than the camera's near plane; pulling back keeps it in view.
 */
export const EYE_PULLBACK = 0.25;

/** The camera inside the character's head: at eye height, aimed where they looked. */
export function eyePose(viewpoint: PerceptionLayers["viewpoint"]): CameraPose {
  const [x, y, z] = viewpoint.position;
  const eye: Vec3 = [x, y + viewpoint.eyeHeight, z];
  const gaze = normalize(sub(viewpoint.lookAt, eye));
  return { position: sub(eye, scale(gaze, EYE_PULLBACK)), lookAt: viewpoint.lookAt };
}

/** How far outside the head the approach stops, and how far behind the eyes the settle starts. */
const APPROACH_DISTANCE = 0.55;
const SETTLE_DISTANCE = 0.14;

/**
 * The dive (design.md timeline): ease towards the head until the peak, then snap to the
 * eyes and settle forward. In calm mode, hold still until the midpoint, then cut.
 */
export function divePose(
  from: CameraPose,
  to: CameraPose,
  elapsedMs: number,
  calm: boolean,
): CameraPose {
  const { durationMs, peakMs } = transitionPlan("dive", calm);
  if (calm) return elapsedMs < peakMs ? from : to;

  const head = to.position;
  const outward = normalize(sub(from.position, head));
  if (elapsedMs < peakMs) {
    const t = easeInOut(phase(elapsedMs, 0, peakMs));
    const approach = add(head, scale(outward, APPROACH_DISTANCE));
    return { position: lerp3(from.position, approach, t), lookAt: lerp3(from.lookAt, head, t) };
  }
  const gaze = normalize(sub(to.lookAt, head));
  const settleStart = sub(head, scale(gaze, SETTLE_DISTANCE));
  const t = easeOut(phase(elapsedMs, peakMs, durationMs));
  return { position: lerp3(settleStart, head, t), lookAt: to.lookAt };
}

/** Leaving the body: one smooth pull back out to the ghost view. Calm mode cuts at the midpoint. */
export function leavePose(
  from: CameraPose,
  to: CameraPose,
  elapsedMs: number,
  calm: boolean,
): CameraPose {
  const { durationMs, peakMs } = transitionPlan("leave", calm);
  if (calm) return elapsedMs < peakMs ? from : to;
  const t = easeInOut(phase(elapsedMs, 0, durationMs));
  return {
    position: lerp3(from.position, to.position, t),
    lookAt: lerp3(from.lookAt, to.lookAt, t),
  };
}

export function transitionPose(
  kind: TransitionKind,
  from: CameraPose,
  to: CameraPose,
  elapsedMs: number,
  calm: boolean,
): CameraPose {
  return kind === "dive"
    ? divePose(from, to, elapsedMs, calm)
    : leavePose(from, to, elapsedMs, calm);
}

/**
 * A neutral viewpoint for one beat of the true-timeline replay: in front of and above the
 * object named by the event's `cameraHint`. Null when the step has no usable hint.
 */
export function railPose(scene: Scene, step: number): CameraPose | null {
  const objectId = scene.trueTimeline[step]?.cameraHint;
  const object = scene.objects.find((o) => o.id === objectId);
  if (object === undefined) return null;
  const [x, y, z] = object.position;
  // In front of and above the object, but always inside the room (never out in the void).
  const { halfWidth, halfDepth } = roomBounds(scene.setting.roomTemplate);
  const inside = (value: number, half: number) => Math.max(-half + 0.4, Math.min(half - 0.4, value));
  return {
    position: [inside(x * 0.6, halfWidth), 2.3, inside(z + 3.4, halfDepth)],
    lookAt: [x, Math.max(y, 0.8), z],
  };
}
