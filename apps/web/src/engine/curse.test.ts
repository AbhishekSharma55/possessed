import { describe, expect, it } from "vitest";
import mockScene from "../../public/scenes/mock-scene.json";
import { exposureReport, isCurseLifted } from "./curse";
import { emptyProgress, exposeAssumption } from "./progress";
import { loadScene } from "./scene-loader";

const scene = loadScene(mockScene);

describe("isCurseLifted", () => {
  it("is false at the start", () => {
    expect(isCurseLifted(scene, emptyProgress())).toBe(false);
  });

  it("is false when only a non-required assumption is exposed", () => {
    expect(isCurseLifted(scene, exposeAssumption(emptyProgress(), "A2"))).toBe(false);
  });

  it("is true once every required assumption is exposed", () => {
    expect(isCurseLifted(scene, exposeAssumption(emptyProgress(), "A1"))).toBe(true);
  });

  it("needs all required assumptions when there are several", () => {
    const two = {
      ...scene,
      curse: { requiredAssumptionIds: ["A1", "A2"] },
    };
    expect(isCurseLifted(two, exposeAssumption(emptyProgress(), "A1"))).toBe(false);
    const both = exposeAssumption(exposeAssumption(emptyProgress(), "A1"), "A2");
    expect(isCurseLifted(two, both)).toBe(true);
  });
});

describe("exposureReport", () => {
  it("is empty when nothing is exposed", () => {
    expect(exposureReport(scene, emptyProgress())).toEqual([]);
  });

  it("lists the assumption, its evidence and its reflection", () => {
    const report = exposureReport(scene, exposeAssumption(emptyProgress(), "A1"));
    expect(report).toHaveLength(1);
    const entry = report[0];
    expect(entry?.assumption.id).toBe("A1");
    expect(entry?.evidence.map((e) => e.id)).toEqual(["E1", "E2"]);
    expect(entry?.reflection).toBe(scene.assumptions[0]?.reflection);
  });

  it("keeps scene order regardless of exposure order", () => {
    const progress = exposeAssumption(exposeAssumption(emptyProgress(), "A2"), "A1");
    expect(exposureReport(scene, progress).map((r) => r.assumption.id)).toEqual(["A1", "A2"]);
  });

  it("does not list assumptions that are not exposed", () => {
    const ids = exposureReport(scene, exposeAssumption(emptyProgress(), "A2")).map((r) => r.assumption.id);
    expect(ids).toEqual(["A2"]);
  });
});
