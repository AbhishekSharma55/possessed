import { describe, expect, it } from "vitest";
import mockScene from "../../public/scenes/mock-scene.json";
import { canInspect, collectEvidence } from "./evidence";
import { emptyProgress, exposeAssumption, markVisited } from "./progress";
import { loadScene } from "./scene-loader";

const scene = loadScene(mockScene);

describe("canInspect", () => {
  it("is true for a character listed in visibleTo", () => {
    expect(canInspect(scene, "neha", "E1")).toBe(true);
  });

  it("is false for a character not listed in visibleTo", () => {
    expect(canInspect(scene, "dev", "E1")).toBe(false);
  });

  it("is false for evidence that does not exist", () => {
    expect(canInspect(scene, "neha", "E99")).toBe(false);
  });

  it("is false for a character that does not exist", () => {
    expect(canInspect(scene, "nobody", "E1")).toBe(false);
  });

  it("leak rule: matches visibleTo for every character and evidence pair", () => {
    for (const character of scene.characters) {
      for (const evidence of scene.evidence) {
        expect(
          canInspect(scene, character.id, evidence.id),
          `${character.id} × ${evidence.id}`,
        ).toBe(evidence.visibleTo.includes(character.id));
      }
    }
  });
});

describe("collectEvidence", () => {
  it("adds the evidence id", () => {
    const next = collectEvidence(emptyProgress(), "E1");
    expect(next.collectedEvidenceIds.has("E1")).toBe(true);
  });

  it("is idempotent: collecting twice keeps one entry", () => {
    const once = collectEvidence(emptyProgress(), "E1");
    const twice = collectEvidence(once, "E1");
    expect(twice.collectedEvidenceIds.size).toBe(1);
    expect(twice).toBe(once);
  });

  it("does not mutate the input", () => {
    const before = emptyProgress();
    collectEvidence(before, "E1");
    expect(before.collectedEvidenceIds.size).toBe(0);
  });

  it("keeps the other progress fields", () => {
    const start = exposeAssumption(markVisited(emptyProgress(), "neha"), "A1");
    const next = collectEvidence(start, "E1");
    expect(next.visitedCharacterIds.has("neha")).toBe(true);
    expect(next.exposedAssumptionIds.has("A1")).toBe(true);
  });
});

describe("progress helpers", () => {
  it("markVisited is idempotent and immutable", () => {
    const start = emptyProgress();
    const once = markVisited(start, "neha");
    expect(start.visitedCharacterIds.size).toBe(0);
    expect(markVisited(once, "neha")).toBe(once);
  });

  it("exposeAssumption is idempotent and immutable", () => {
    const start = emptyProgress();
    const once = exposeAssumption(start, "A1");
    expect(start.exposedAssumptionIds.size).toBe(0);
    expect(exposeAssumption(once, "A1")).toBe(once);
  });
});
