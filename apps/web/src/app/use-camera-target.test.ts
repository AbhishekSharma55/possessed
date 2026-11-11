import { describe, expect, it } from "vitest";
import { resolvePerception } from "@/engine/perception";
import { emptyProgress } from "@/engine/progress";
import { mock } from "../test-utils";
import { cameraTarget, EYE_PULL_BACK, pullBack } from "./use-camera-target";

describe("cameraTarget", () => {
  it("is free (null) in ghost view", () => {
    expect(cameraTarget(mock, null, null)).toBeNull();
  });

  it("sits just behind the possessed character's eyes and looks where they look", () => {
    const layers = resolvePerception(mock, "neha", emptyProgress());
    const target = cameraTarget(mock, layers, null);
    const [x, , z] = layers.viewpoint.position;
    const eye = [x, layers.viewpoint.eyeHeight, z];
    expect(target?.lookAt).toEqual(layers.viewpoint.lookAt);
    const distance = Math.hypot(...(target?.position ?? [0, 0, 0]).map((v, i) => v - (eye[i] ?? 0)));
    expect(distance).toBeCloseTo(EYE_PULL_BACK, 5);
  });

  it("follows the timeline step's camera hint, and stays free when there is none", () => {
    const hinted = mock.trueTimeline.findIndex((t) => t.cameraHint !== undefined);
    const unhinted = mock.trueTimeline.findIndex((t) => t.cameraHint === undefined);
    const object = mock.objects.find((o) => o.id === mock.trueTimeline[hinted]?.cameraHint);
    expect(cameraTarget(mock, null, hinted)?.lookAt[0]).toBe(object?.position[0]);
    expect(cameraTarget(mock, null, unhinted)).toBeNull();
  });
});

describe("pullBack", () => {
  it("moves away from the target along the line", () => {
    expect(pullBack([0, 0, 0], [0, 0, -2], 0.5)).toEqual([0, 0, 0.5]);
  });

  it("returns the point unchanged when both points are the same", () => {
    expect(pullBack([1, 2, 3], [1, 2, 3], 1)).toEqual([1, 2, 3]);
  });
});
