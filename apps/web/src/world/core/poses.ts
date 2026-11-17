/**
 * Pose keys for mannequins (`character.pose`). SHARED (label `ui-kit`).
 * The keys are the schema's `POSES` list, so a scene can only use poses that exist here.
 * A pose is a set of joint rotations (radians, XYZ Euler) applied to the placeholder
 * mannequin. Real rigged models can map the same keys to animation clips later.
 */
import { POSES, type Pose as PoseKey } from "@possessed/scene-schema";

export type { PoseKey };

export type Vec3 = readonly [number, number, number];

/** What the figure sits on. `chair` adds a placeholder chair under the figure. */
export type Seat = "none" | "chair" | "sofa";

/** What the figure holds in its right hand. Phones are scene objects, so they are not props here. */
export type Accessory = "none" | "coat";

export type Pose = {
  seat: Seat;
  /** Forward lean of the whole upper body around the hips (positive = forward). */
  lean: number;
  head: Vec3;
  leftArm: Vec3;
  rightArm: Vec3;
  leftLeg: Vec3;
  rightLeg: Vec3;
  accessory: Accessory;
};

const ZERO: Vec3 = [0, 0, 0];
const SEATED_LEGS = {
  leftLeg: [-Math.PI / 2, 0, 0.05] as Vec3,
  rightLeg: [-Math.PI / 2, 0, -0.05] as Vec3,
};

export const poses = {
  "standing-idle": {
    seat: "none",
    lean: 0,
    head: ZERO,
    leftArm: [0, 0, 0.08],
    rightArm: [0, 0, -0.08],
    leftLeg: ZERO,
    rightLeg: ZERO,
    accessory: "none",
  },
  /** Maya: mid-stride towards the door, coat hanging from her right hand. */
  "walking-coat-in-hand": {
    seat: "none",
    lean: 0.08,
    head: [0.12, 0, 0],
    leftArm: [-0.4, 0, 0.1],
    rightArm: [0.3, 0, -0.12],
    leftLeg: [0.4, 0, 0],
    rightLeg: [-0.35, 0, 0],
    accessory: "coat",
  },
  /** Arjun: right hand holding a phone to the ear, head tilted into the call. */
  "standing-on-phone": {
    seat: "none",
    lean: 0.04,
    head: [0.08, 0, -0.14],
    leftArm: [0, 0, 0.12],
    rightArm: [-2.35, 0, -0.5],
    leftLeg: ZERO,
    rightLeg: [-0.05, 0, 0],
    accessory: "none",
  },
  /** Standing in a doorway, one hand raised to the frame. */
  "standing-doorway": {
    seat: "none",
    lean: 0,
    head: [0, 0.2, 0],
    leftArm: [-0.2, 0, 0.9],
    rightArm: [0, 0, -0.1],
    leftLeg: ZERO,
    rightLeg: [0.12, 0, 0],
    accessory: "none",
  },
  /** Seated, looking down at a phone held in front with both hands. */
  "sitting-phone": {
    seat: "chair",
    lean: 0.18,
    head: [0.45, 0, 0],
    leftArm: [-0.95, 0, 0.22],
    rightArm: [-1.05, 0, -0.22],
    ...SEATED_LEGS,
    accessory: "none",
  },
  /** Kabir: leaning back on the sofa, watching. */
  "sitting-sofa": {
    seat: "sofa",
    lean: -0.18,
    head: [0.05, 0, 0],
    leftArm: [-0.25, 0, 0.35],
    rightArm: [-0.55, 0, -0.1],
    ...SEATED_LEGS,
    accessory: "none",
  },
  /** Riya: seated at the table, head thrown back laughing, phone in her right hand. */
  "sitting-table-laughing": {
    seat: "chair",
    lean: -0.08,
    head: [-0.35, 0, 0.08],
    leftArm: [-0.7, 0, 0.15],
    rightArm: [-1.15, 0, -0.25],
    ...SEATED_LEGS,
    accessory: "none",
  },
  "sitting-desk": {
    seat: "chair",
    lean: 0.1,
    head: [0.15, 0, 0],
    leftArm: [-1.1, 0, 0.12],
    rightArm: [-1.1, 0, -0.12],
    ...SEATED_LEGS,
    accessory: "none",
  },
  /** Zoya: slumped forward over the desk, head down on her arms. */
  "head-down-desk": {
    seat: "chair",
    lean: 0.75,
    head: [0.5, 0, 0],
    leftArm: [-1.55, 0, 0.45],
    rightArm: [-1.55, 0, -0.45],
    ...SEATED_LEGS,
    accessory: "none",
  },
  /** Sam: seated, thumb hovering over a phone held low. */
  "thumb-over-phone": {
    seat: "chair",
    lean: 0.22,
    head: [0.5, 0, 0],
    leftArm: [-0.6, 0, 0.18],
    rightArm: [-0.85, 0, -0.2],
    ...SEATED_LEGS,
    accessory: "none",
  },
} as const satisfies Record<PoseKey, Pose>;

export const DEFAULT_POSE: PoseKey = "standing-idle";

const warnedPoses = new Set<string>();

/** The pose for `key`, or `standing-idle` with a one-time warning. Never throws. */
export function resolvePose(key: string): Pose {
  if ((POSES as readonly string[]).includes(key)) return poses[key as PoseKey];
  if (!warnedPoses.has(key)) {
    warnedPoses.add(key);
    console.warn(`[world/core] Unknown pose key "${key}". Using "${DEFAULT_POSE}".`);
  }
  return poses[DEFAULT_POSE];
}
