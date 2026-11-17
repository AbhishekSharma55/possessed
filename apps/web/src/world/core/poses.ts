/**
 * Pose keys for mannequins (`character.pose` in the scene schema). SHARED.
 * A pose is a set of joint rotations (radians, XYZ Euler) applied to the
 * placeholder mannequin. Real rigged models can map the same keys to clips later.
 */
export type Vec3 = readonly [number, number, number];

export type Pose = {
  /** Sitting: hips drop to seat height and legs point forward. */
  seated: boolean;
  /** Forward lean of the whole upper body (positive = forward). */
  lean: number;
  head: Vec3;
  leftArm: Vec3;
  rightArm: Vec3;
  leftLeg: Vec3;
  rightLeg: Vec3;
};

const ZERO: Vec3 = [0, 0, 0];

const standing: Pose = {
  seated: false,
  lean: 0,
  head: ZERO,
  leftArm: [0, 0, 0.08],
  rightArm: [0, 0, -0.08],
  leftLeg: ZERO,
  rightLeg: ZERO,
};

export const poses = {
  standing,
  /** Maya: mid-stride towards the door, coat hanging from her right hand. */
  "walking-coat-in-hand": {
    seated: false,
    lean: 0.08,
    head: [0.1, 0, 0],
    leftArm: [-0.35, 0, 0.1],
    rightArm: [0.3, 0, -0.12],
    leftLeg: [0.35, 0, 0],
    rightLeg: [-0.3, 0, 0],
  },
  /** Arjun: right hand holding a phone to the ear. */
  "phone-to-ear": {
    seated: false,
    lean: 0,
    head: [0, 0, -0.12],
    leftArm: [0, 0, 0.1],
    rightArm: [-2.3, 0, -0.55],
    leftLeg: ZERO,
    rightLeg: ZERO,
  },
  seated: {
    seated: true,
    lean: 0,
    head: ZERO,
    leftArm: [-0.5, 0, 0.05],
    rightArm: [-0.5, 0, -0.05],
    leftLeg: [-Math.PI / 2, 0, 0.04],
    rightLeg: [-Math.PI / 2, 0, -0.04],
  },
  /** Riya: seated, looking down at a phone held in front of her. */
  "seated-phone": {
    seated: true,
    lean: 0.15,
    head: [0.4, 0, 0],
    leftArm: [-0.9, 0, 0.2],
    rightArm: [-1.0, 0, -0.2],
    leftLeg: [-Math.PI / 2, 0, 0.04],
    rightLeg: [-Math.PI / 2, 0, -0.04],
  },
} as const satisfies Record<string, Pose>;

export type PoseKey = keyof typeof poses;

const warnedPoses = new Set<string>();

/** The pose for `key`, or `standing` with a one-time warning. Never throws. */
export function resolvePose(key: string): Pose {
  if (Object.hasOwn(poses, key)) return poses[key as PoseKey];
  if (!warnedPoses.has(key)) {
    warnedPoses.add(key);
    console.warn(`[world/core] Unknown pose key "${key}". Using "standing".`);
  }
  return standing;
}
