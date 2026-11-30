import { describe, expect, it } from "vitest";
import { makeScene } from "./__fixtures__/make-scene";
import type { Scene } from "./index";
import {
  assumptionNotExposable,
  curseNonKey,
  evidenceNotVisible,
  noMultiPerspectiveKey,
  overheardLines,
  refMissing,
  semanticRules,
} from "./rules";

/** Rule IDs that fire for a scene, across all semantic rules. */
function firedRules(scene: Scene): string[] {
  return [...new Set(semanticRules.flatMap((rule) => rule(scene)).map((e) => e.rule))];
}

describe("ref-missing", () => {
  it("passes a valid scene", () => {
    expect(refMissing(makeScene())).toEqual([]);
  });

  it.each([
    ["saw objectId", (s: Scene) => (s.characters[0]!.belief.saw[0]!.objectId = "ghost_obj"), "characters[0].belief.saw[0].objectId", "ghost_obj"],
    ["heard objectId", (s: Scene) => (s.characters[0]!.belief.heard[0]!.objectId = "ghost_obj"), "characters[0].belief.heard[0].objectId", "ghost_obj"],
    ["evidence objectId", (s: Scene) => (s.evidence[0]!.objectId = "ghost_obj"), "evidence[0].objectId", "ghost_obj"],
    ["evidence visibleTo", (s: Scene) => (s.evidence[2]!.visibleTo = ["riya", "nobody"]), "evidence[2].visibleTo[1]", "nobody"],
    ["assumption heldBy", (s: Scene) => (s.assumptions[0]!.heldBy = "nobody"), "assumptions[0].heldBy", "nobody"],
    ["assumption anchorObjectId", (s: Scene) => (s.assumptions[1]!.anchorObjectId = "ghost_obj"), "assumptions[1].anchorObjectId", "ghost_obj"],
    ["assumption exposedBy", (s: Scene) => (s.assumptions[1]!.exposedBy = ["E9"]), "assumptions[1].exposedBy[0]", "E9"],
    ["curse requiredAssumptionIds", (s: Scene) => (s.curse.requiredAssumptionIds = ["A1", "A7"]), "curse.requiredAssumptionIds[1]", "A7"],
  ])("flags a missing reference in %s", (_name, mutate, path, badId) => {
    const scene = makeScene();
    mutate(scene);
    const errors = refMissing(scene);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ rule: "ref-missing", path });
    expect(errors[0]!.message).toContain(badId);
  });

  it("names the kind of the missing reference", () => {
    const scene = makeScene();
    scene.assumptions[0]!.heldBy = "riyaa";
    expect(refMissing(scene)[0]!.message).toBe('character "riyaa" does not exist');
  });
});

describe("evidence-not-visible", () => {
  it("passes a valid scene", () => {
    expect(evidenceNotVisible(makeScene())).toEqual([]);
  });

  it("flags evidence with an empty visibleTo", () => {
    const scene = makeScene();
    scene.evidence[1]!.visibleTo = [];
    const errors = evidenceNotVisible(scene);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ rule: "evidence-not-visible", path: "evidence[1].visibleTo" });
    expect(errors[0]!.message).toContain("E2");
  });
});

describe("assumption-not-exposable", () => {
  it("passes a valid scene", () => {
    expect(assumptionNotExposable(makeScene())).toEqual([]);
  });

  it("flags an assumption whose evidence nobody can collect, naming the evidence", () => {
    const scene = makeScene();
    scene.evidence[1]!.visibleTo = [];
    const errors = assumptionNotExposable(scene);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ rule: "assumption-not-exposable", path: "assumptions[0].exposedBy[1]" });
    expect(errors[0]!.message).toContain("E2");
    expect(errors[0]!.message).toContain("A1");
  });

  it("flags evidence visible only to characters that do not exist", () => {
    const scene = makeScene();
    scene.evidence[1]!.visibleTo = ["nobody"];
    expect(assumptionNotExposable(scene)).toHaveLength(1);
  });

  it("does not repeat unknown evidence IDs that ref-missing reports", () => {
    const scene = makeScene();
    scene.assumptions[1]!.exposedBy = ["E9"];
    expect(assumptionNotExposable(scene)).toEqual([]);
    expect(refMissing(scene)).toHaveLength(1);
  });

  it("accepts evidence that only the holder can see", () => {
    const scene = makeScene();
    scene.evidence[2]!.visibleTo = ["arjun"];
    scene.assumptions[1]!.heldBy = "arjun";
    expect(assumptionNotExposable(scene)).toEqual([]);
  });
});

describe("no-multi-perspective-key", () => {
  it("passes when a key assumption needs two characters (A1 needs E1 from arjun and E2 from riya)", () => {
    expect(noMultiPerspectiveKey(makeScene())).toEqual([]);
  });

  it("fails when there is no key assumption", () => {
    const scene = makeScene();
    scene.assumptions[0]!.importance = "optional";
    scene.curse.requiredAssumptionIds = ["A1"];
    const errors = noMultiPerspectiveKey(scene);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ rule: "no-multi-perspective-key" });
  });

  it("fails when the key assumption needs evidence from one character only", () => {
    const scene = makeScene();
    scene.assumptions[0]!.exposedBy = ["E1"];
    expect(noMultiPerspectiveKey(scene)).toHaveLength(1);
  });

  it("fails when a single character can see all evidence of every key assumption", () => {
    const scene = makeScene();
    // Riya now sees E1 as well, so she alone can expose A1 (E1 + E2).
    scene.evidence[0]!.visibleTo = ["arjun", "riya"];
    const errors = noMultiPerspectiveKey(scene);
    expect(errors).toHaveLength(1);
    expect(errors[0]!.message).toContain("alone");
  });

  it("passes when a second key assumption provides the multi-perspective need", () => {
    const scene = makeScene();
    scene.evidence[0]!.visibleTo = ["arjun", "riya"];
    scene.assumptions[1]!.importance = "key";
    scene.assumptions[1]!.exposedBy = ["E1", "E3"];
    scene.evidence[2]!.visibleTo = ["arjun"];
    scene.evidence[0]!.visibleTo = ["arjun", "riya"];
    // A2 needs E1 (arjun, riya) and E3 (arjun): arjun sees both, so it does not qualify.
    expect(noMultiPerspectiveKey(scene)).toHaveLength(1);
    scene.evidence[2]!.visibleTo = ["riya"];
    scene.evidence[0]!.visibleTo = ["arjun"];
    // A2 now needs E1 (arjun) and E3 (riya): qualifies.
    expect(noMultiPerspectiveKey(scene)).toEqual([]);
  });
});

describe("curse-non-key", () => {
  it("passes when the curse requires only key assumptions", () => {
    expect(curseNonKey(makeScene())).toEqual([]);
  });

  it("flags an optional assumption in the curse", () => {
    const scene = makeScene();
    scene.curse.requiredAssumptionIds = ["A1", "A2"];
    const errors = curseNonKey(scene);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ rule: "curse-non-key", path: "curse.requiredAssumptionIds[1]" });
    expect(errors[0]!.message).toContain("A2");
  });

  it("flags a bonus assumption in the curse", () => {
    const scene = makeScene();
    scene.assumptions[1]!.importance = "bonus";
    scene.curse.requiredAssumptionIds = ["A2"];
    expect(curseNonKey(scene)).toHaveLength(1);
  });

  it("leaves unknown assumption IDs to ref-missing", () => {
    const scene = makeScene();
    scene.curse.requiredAssumptionIds = ["A1", "A7"];
    expect(curseNonKey(scene)).toEqual([]);
  });
});

describe("semanticRules together", () => {
  it("fires nothing for a valid scene", () => {
    expect(firedRules(makeScene())).toEqual([]);
  });

  it("fires only ref-missing for a bad heldBy", () => {
    const scene = makeScene();
    scene.assumptions[0]!.heldBy = "nobody";
    expect(firedRules(scene)).toEqual(["ref-missing"]);
  });

  it("fires only curse-non-key for an optional assumption in the curse", () => {
    const scene = makeScene();
    scene.curse.requiredAssumptionIds = ["A1", "A2"];
    expect(firedRules(scene)).toEqual(["curse-non-key"]);
  });
});

describe("overheard lines (rules 8a–8c)", () => {
  const withLine = (heardBy: Record<string, number[]>, sourceObjectId = "phone"): Scene =>
    makeScene({
      overheardLines: [{ id: "call", sourceObjectId, words: ["Not", "you,", "her."], heardBy }],
    });

  it("passes scenes with and without overheard lines", () => {
    expect(firedRules(makeScene())).toEqual([]);
    expect(firedRules(withLine({ riya: [2], arjun: [0, 1, 2] }))).toEqual([]);
  });

  it("flags a listener that is not a character", () => {
    const errors = overheardLines(withLine({ riya: [0, 1, 2], ghost: [1] }));
    expect(errors).toEqual([
      expect.objectContaining({ rule: "overheard-bad-listener", path: "overheardLines[0].heardBy.ghost" }),
    ]);
  });

  it("flags a word index outside the sentence", () => {
    const errors = overheardLines(withLine({ riya: [0, 1, 2, 3] }));
    expect(errors).toEqual([
      expect.objectContaining({ rule: "overheard-index-range", path: "overheardLines[0].heardBy.riya[3]" }),
    ]);
  });

  it("flags a line nobody heard in full, so it could never be completed", () => {
    const errors = overheardLines(withLine({ riya: [0], arjun: [2] }));
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ rule: "overheard-incomplete", path: "overheardLines[0].heardBy" });
    expect(errors[0]!.message).toContain("1");
  });

  it("checks the source object exists (ref-missing)", () => {
    expect(refMissing(withLine({ riya: [0, 1, 2] }, "ghost_obj"))).toEqual([
      expect.objectContaining({ rule: "ref-missing", path: "overheardLines[0].sourceObjectId" }),
    ]);
  });
});
