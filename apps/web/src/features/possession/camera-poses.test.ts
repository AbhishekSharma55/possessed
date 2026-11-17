// @vitest-environment node
import { describe, expect, it } from "vitest";
import sceneOneJson from "../../../public/scenes/scene-01-the-empty-chair.json";
import { characterViewpoint } from "../../engine/perception";
import { loadScene } from "../../engine/scene-loader";
import {
  divePose,
  EYE_PULLBACK,
  eyePose,
  leavePose,
  railPose,
  type CameraPose,
} from "./camera-poses";

const sceneOne = loadScene(sceneOneJson);
const ghost: CameraPose = { position: [4, 3.4, 6.4], lookAt: [-0.3, 0.8, -0.45] };
const maya = eyePose(characterViewpoint(sceneOne, "maya"));

function expectPose(actual: CameraPose, expected: CameraPose) {
  actual.position.forEach((v, i) => expect(v).toBeCloseTo(expected.position[i] ?? Number.NaN, 5));
  actual.lookAt.forEach((v, i) => expect(v).toBeCloseTo(expected.lookAt[i] ?? Number.NaN, 5));
}

describe("eyePose", () => {
  it("puts the camera just behind the eyes, aimed at lookAt", () => {
    const eye = [1.6, 1.6, 0.9] as const;
    const distance = Math.hypot(...maya.position.map((v, i) => v - (eye[i] ?? 0)));
    expect(distance).toBeCloseTo(EYE_PULLBACK, 6);
    // Behind the eyes: further from lookAt than the eyes are.
    const toLook = (p: readonly number[]) =>
      Math.hypot(...p.map((v, i) => v - (maya.lookAt[i] ?? 0)));
    expect(toLook(maya.position)).toBeGreaterThan(toLook(eye));
    expect(maya.lookAt).toEqual([-2, 1.4, -2.6]);
  });

  it("keeps Arjun's phone further away than the near plane", () => {
    const arjun = eyePose(characterViewpoint(sceneOne, "arjun"));
    const phone = sceneOne.objects.find((o) => o.id === "arjun_phone")?.position ?? [0, 0, 0];
    expect(Math.hypot(...arjun.position.map((v, i) => v - (phone[i] ?? 0)))).toBeGreaterThan(0.3);
  });
});

describe("divePose", () => {
  it("starts at the ghost camera and ends inside the eyes", () => {
    expectPose(divePose(ghost, maya, 0, false), ghost);
    expectPose(divePose(ghost, maya, 1800, false), maya);
  });

  it("stops just outside the head before the peak, then settles from behind the eyes", () => {
    const before = divePose(ghost, maya, 899, false);
    const distance = Math.hypot(...before.position.map((v, i) => v - (maya.position[i] ?? 0)));
    expect(distance).toBeGreaterThan(0.4);
    expect(distance).toBeLessThan(0.7);
    const after = divePose(ghost, maya, 900, false);
    expect(after.lookAt).toEqual(maya.lookAt);
  });

  it("cuts at the midpoint in calm mode with no camera move", () => {
    expectPose(divePose(ghost, maya, 299, true), ghost);
    expectPose(divePose(ghost, maya, 300, true), maya);
  });
});

describe("leavePose", () => {
  it("pulls back from the eyes to the ghost camera", () => {
    expectPose(leavePose(maya, ghost, 0, false), maya);
    expectPose(leavePose(maya, ghost, 1200, false), ghost);
  });

  it("cuts at the midpoint in calm mode", () => {
    expectPose(leavePose(maya, ghost, 200, true), maya);
    expectPose(leavePose(maya, ghost, 400, true), ghost);
  });
});

describe("railPose", () => {
  it("frames the object named by each timeline step", () => {
    const pose = railPose(sceneOne, 0);
    // Step 0's cameraHint is the sticky note on the gift.
    expect(pose?.lookAt[0]).toBeCloseTo(3.2);
    expect(pose?.position[2]).toBeGreaterThan(pose?.lookAt[2] ?? 0);
  });

  it("returns null past the end of the timeline", () => {
    expect(railPose(sceneOne, 99)).toBeNull();
  });
});
