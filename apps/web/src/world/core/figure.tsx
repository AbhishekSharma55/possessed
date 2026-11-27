/**
 * Clothed human figures, built from the same pose keys as before. SHARED (label `ui-kit`).
 *
 * Anatomy: pelvis, two-segment legs with knees, shoes, waist and chest, neck, a head with
 * face details and hair, two-segment arms with hands. Parts are merged per material, so a
 * figure is about seven draw calls. Clothing and hair differ per model key so the cast is
 * easy to tell apart; perspectives never depend on looks (ADR-0003).
 *
 * A real rigged `.glb` can replace any model key later in asset-registry.ts.
 */
import {
  CapsuleGeometry,
  CylinderGeometry,
  SphereGeometry,
  type Material,
} from "three";
import { figureMaterials, type OutfitName } from "./interior-materials";
import { cachedKit, type Kit, type V3 } from "./kit";
import type { Pose } from "./poses";
import { addDiningChair } from "./props";

export type FigureBuild = "f" | "m";
export type FigureVariant = "coat" | "casual" | "hoodie" | "student";

export type FigureOptions = {
  /** Uniform scale. 1 = about 1.75 m tall. */
  scale: number;
  variant: FigureVariant;
  build: FigureBuild;
  outfit: OutfitName;
};

const STAND_HIP = 0.87;
const CHAIR_SEAT = 0.47;
const SOFA_SEAT = 0.44;
const THIGH = 0.42;
const SHIN = 0.39;
const UPPER_ARM = 0.29;
const FOREARM = 0.25;

function tuple(v: V3): [number, number, number] {
  return [v[0], v[1], v[2]];
}

function capsule(kit: Kit, material: Material, radius: number, length: number, position: V3, rotation: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
  kit.add(material, new CapsuleGeometry(radius, Math.max(0.001, length), 6, 14), position, rotation, { scale });
}

function sphere(kit: Kit, material: Material, radius: number, position: V3, scale: V3 = [1, 1, 1], rotation: V3 = [0, 0, 0]) {
  kit.add(material, new SphereGeometry(radius, 20, 14), position, rotation, { scale });
}

/** Knee bend from the hip angle: seated shins hang down, a trailing leg bends a little. */
function kneeBend(pose: Pose, legX: number): number {
  if (pose.seat !== "none") return -legX;
  return legX > 0.1 ? 0.45 : 0.08;
}

function addLeg(kit: Kit, pose: Pose, side: -1 | 1, mats: ReturnType<typeof figureMaterials>, build: FigureBuild) {
  const rotation = side < 0 ? pose.leftLeg : pose.rightLeg;
  const hipX = side * (build === "f" ? 0.088 : 0.095);
  kit.at([hipX, 0, 0], tuple(rotation), () => {
    capsule(kit, mats.bottom, build === "f" ? 0.07 : 0.074, THIGH - 0.12, [0, -THIGH / 2, 0], [0, 0, 0], [1, 1, 1.05]);
    kit.at([0, -THIGH, 0], [kneeBend(pose, rotation[0]), 0, 0], () => {
      capsule(kit, mats.bottom, 0.054, SHIN - 0.08, [0, -SHIN / 2 + 0.01, 0]);
      // Shoe: a rounded toe box in front of the ankle.
      kit.at([0, -SHIN, 0], [-kneeBend(pose, rotation[0]) - rotation[0], 0, 0], () => {
        capsule(kit, mats.shoes, 0.045, 0.16, [0, -0.028, 0.05], [Math.PI / 2, 0, 0], [1.05, 1, 0.75]);
      });
    });
  });
}

function addArm(
  kit: Kit,
  pose: Pose,
  side: -1 | 1,
  sleeve: Material,
  mats: ReturnType<typeof figureMaterials>,
  shoulderX: number,
  holdsCoat: boolean,
) {
  const rotation = side < 0 ? pose.leftArm : pose.rightArm;
  // Raised arms (phone to ear) fold more at the elbow; relaxed ones a little.
  const elbow = rotation[0] < -1.8 ? -1.6 : rotation[0] < -0.5 ? -0.55 : -0.18;
  kit.at([side * shoulderX, 0.5, 0], tuple(rotation), () => {
    sphere(kit, sleeve, 0.058, [0, -0.01, 0]);
    capsule(kit, sleeve, 0.047, UPPER_ARM - 0.08, [0, -UPPER_ARM / 2, 0]);
    kit.at([0, -UPPER_ARM, 0], [elbow, 0, 0], () => {
      capsule(kit, sleeve, 0.04, FOREARM - 0.08, [0, -FOREARM / 2, 0]);
      kit.at([0, -FOREARM, 0], [0, 0, 0], () => {
        sphere(kit, mats.skin, 0.032, [0, -0.01, 0], [0.9, 1, 0.75]);
        capsule(kit, mats.skin, 0.03, 0.05, [0, -0.06, 0.005], [0, 0, 0], [1.25, 1, 0.55]);
        capsule(kit, mats.skin, 0.012, 0.03, [side * -0.03, -0.045, 0.02], [0.3, 0, side * 0.5]);
        if (holdsCoat) {
          // The coat she carries, folded over the hand.
          capsule(kit, mats.outer, 0.13, 0.32, [0, -0.27, 0.03], [0, 0, 0], [1.05, 1, 0.38]);
        }
      });
    });
  });
}

function addHead(kit: Kit, pose: Pose, mats: ReturnType<typeof figureMaterials>, build: FigureBuild) {
  kit.at([0, 0.64, 0.01], tuple(pose.head), () => {
    // Skull and jaw.
    sphere(kit, mats.skin, 0.1, [0, 0.115, 0], [0.86, 1.08, 0.95]);
    sphere(kit, mats.skin, 0.07, [0, 0.055, 0.025], [0.95, 0.85, 0.95]);
    // Nose, ears, eyes, brows, lips.
    capsule(kit, mats.skin, 0.013, 0.025, [0, 0.105, 0.093], [-0.35, 0, 0]);
    for (const side of [-1, 1]) {
      sphere(kit, mats.skin, 0.022, [side * 0.085, 0.11, -0.005], [0.45, 1, 0.8]);
      sphere(kit, mats.eyes, 0.012, [side * 0.033, 0.128, 0.083], [1.1, 0.8, 0.6]);
      kit.box(mats.hair, [0.036, 0.008, 0.012], [side * 0.034, 0.152, 0.086], [0.2, 0, side * -0.12]);
    }
    capsule(kit, mats.eyes, 0.006, 0.026, [0, 0.062, 0.088], [0, 0, Math.PI / 2], [1, 1, 0.6]);
    // Hair: a cap over the crown, longer at the back.
    kit.add(
      mats.hair,
      new SphereGeometry(0.107, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      [0, 0.125, -0.008],
      [-0.42, 0, 0],
      { scale: [0.92, 1.06, 1.02] },
    );
    if (build === "f") {
      capsule(kit, mats.hair, 0.095, 0.2, [0, -0.0, -0.05], [0.12, 0, 0], [1.08, 1, 0.55]);
      for (const side of [-1, 1]) {
        capsule(kit, mats.hair, 0.03, 0.18, [side * 0.075, 0.03, 0.0], [0.05, 0, side * 0.08], [1, 1, 1]);
      }
    } else {
      sphere(kit, mats.hair, 0.09, [0, 0.12, -0.035], [1.02, 0.95, 0.95]);
    }
  });
}

function addTorso(kit: Kit, options: FigureOptions, mats: ReturnType<typeof figureMaterials>) {
  const { build, variant } = options;
  const wide = build === "m" ? 1.12 : 1;
  const torsoMat = variant === "student" && build === "f" ? mats.outer : mats.top;
  // Waist and chest.
  capsule(kit, mats.top, 0.13, 0.1, [0, 0.13, 0], [0, 0, 0], [1.05 * wide, 1, 0.78]);
  capsule(kit, torsoMat, 0.15, 0.16, [0, 0.36, -0.005], [0, 0, 0], [1.12 * wide, 1, 0.75]);
  // Shoulders: a soft yoke that joins the arms.
  capsule(kit, torsoMat, 0.07, 0.24 * wide, [0, 0.49, -0.01], [0, 0, Math.PI / 2], [1, 1, 0.9]);
  // Neck.
  kit.add(mats.skin, new CylinderGeometry(0.042, 0.048, 0.11, 14), [0, 0.6, 0.005]);
  if (variant === "student" && build === "f") {
    // Open cardigan: the shirt shows down the front.
    kit.box(mats.top, [0.09, 0.32, 0.02], [0, 0.32, 0.112]);
  }
  if (variant === "hoodie") {
    capsule(kit, mats.top, 0.075, 0.14, [0, 0.55, -0.1], [0, 0, Math.PI / 2], [1, 1, 0.9]);
    sphere(kit, mats.top, 0.11, [0, 0.6, -0.12], [1.05, 0.8, 0.6]);
    kit.box(mats.top, [0.2, 0.1, 0.03], [0, 0.18, 0.1]);
    for (const side of [-1, 1]) {
      kit.add(mats.shoes, new CylinderGeometry(0.004, 0.004, 0.14, 6), [side * 0.035, 0.46, 0.115]);
    }
  }
  if (variant === "student") {
    // Backpack.
    capsule(kit, mats.bottom, 0.12, 0.14, [0, 0.32, -0.19], [0, 0, 0], [1.05, 1, 0.55]);
    for (const side of [-1, 1]) {
      kit.box(mats.bottom, [0.035, 0.34, 0.02], [side * 0.09, 0.36, 0.115], [-0.05, 0, 0]);
    }
  }
  if (variant === "casual" && build === "m") {
    // Collar.
    kit.box(mats.top, [0.17, 0.035, 0.08], [0, 0.55, 0.06], [0.4, 0, 0]);
  }
}

/**
 * Builds a posed, clothed figure facing +Z. Seated poses include their chair.
 * Cached per model and pose: identical figures share geometry.
 */
export function buildFigure(pose: Pose, options: FigureOptions) {
  const key = `figure:${options.outfit}:${options.build}:${options.variant}:${options.scale}:${JSON.stringify(pose)}`;
  return cachedKit(key, (kit) => {
    const mats = figureMaterials(options.outfit);
    const hip = pose.seat === "chair" ? CHAIR_SEAT : pose.seat === "sofa" ? SOFA_SEAT : STAND_HIP;
    if (pose.seat === "chair") kit.at([0, 0, -0.1], [0, 0, 0], () => addDiningChair(kit));
    const s = options.scale;
    kit.at([0, 0, 0], [0, 0, 0], () => {
      kit.at([0, hip / s, 0], [0, 0, 0], () => {
        // Pelvis.
        sphere(kit, mats.bottom, 0.15, [0, 0.02, 0], [options.build === "f" ? 1.15 : 1.08, 0.72, 0.8]);
        addLeg(kit, pose, -1, mats, options.build);
        addLeg(kit, pose, 1, mats, options.build);
        kit.at([0, 0, 0], [pose.lean, 0, 0], () => {
          addTorso(kit, options, mats);
          addHead(kit, pose, mats, options.build);
          const shoulderX = options.build === "m" ? 0.215 : 0.19;
          const sleeve = options.variant === "student" && options.build === "f" ? mats.outer : mats.top;
          addArm(kit, pose, -1, sleeve, mats, shoulderX, false);
          addArm(kit, pose, 1, sleeve, mats, shoulderX, pose.accessory === "coat");
        });
      });
    }, [s, s, s]);
  });
}
