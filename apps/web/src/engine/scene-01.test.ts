import { isKnownAsset, validateScene, type Scene } from "@possessed/scene-schema";
import { describe, expect, it } from "vitest";
import scene01 from "../../public/scenes/scene-01-the-empty-chair.json";
import { isCurseLifted } from "./curse";
import { canInspect } from "./evidence";
import { challenge, nextHint, visibleAssumptions } from "./exposure";
import { emptyProgress, markVisited } from "./progress";
import { loadScene } from "./scene-loader";
import { exposeWithExactEvidence, playThrough, visitAndCollectAll } from "./test-helpers";

const scene: Scene = loadScene(scene01);

describe("Scene 1: The Empty Chair", () => {
  it("passes validateScene with no errors", () => {
    const result = validateScene(scene01);
    expect(result.ok, result.ok ? "" : JSON.stringify(result.errors, null, 2)).toBe(true);
  });

  it("has the four characters, six evidence items and six assumptions from the scene doc", () => {
    expect(scene.characters.map((c) => c.id)).toEqual(["maya", "arjun", "riya", "kabir"]);
    expect(scene.evidence.map((e) => e.id)).toEqual(["E1", "E2", "E3", "E4", "E5", "E6"]);
    expect(scene.assumptions.map((a) => a.id)).toEqual(["A1", "A2", "A3", "A4", "A5", "A6"]);
  });

  it("requires A1 to A4 only, and they are all key assumptions", () => {
    expect(scene.curse.requiredAssumptionIds).toEqual(["A1", "A2", "A3", "A4"]);
    for (const id of scene.curse.requiredAssumptionIds) {
      expect(scene.assumptions.find((a) => a.id === id)?.importance).toBe("key");
    }
    expect(scene.assumptions.find((a) => a.id === "A5")?.importance).toBe("optional");
    expect(scene.assumptions.find((a) => a.id === "A6")?.importance).toBe("bonus");
  });

  it("needs two perspectives for A1 (Arjun's E1 plus Kabir's E2) and nobody sees both", () => {
    const a1 = scene.assumptions.find((a) => a.id === "A1");
    expect(a1?.exposedBy).toEqual(["E1", "E2"]);
    expect(scene.evidence.find((e) => e.id === "E1")?.visibleTo).toEqual(["arjun"]);
    expect(scene.evidence.find((e) => e.id === "E2")?.visibleTo).toEqual(["kabir"]);
  });

  it("A6 is exposed by Kabir's own view of the doorway (E2)", () => {
    expect(scene.assumptions.find((a) => a.id === "A6")?.exposedBy).toEqual(["E2"]);
  });

  it("uses only asset keys that exist in the asset registry", () => {
    expect(isKnownAsset("room", scene.setting.roomTemplate)).toBe(true);
    for (const c of scene.characters) {
      expect(isKnownAsset("model", c.modelKey), `${c.id} model`).toBe(true);
      expect(isKnownAsset("pose", c.pose), `${c.id} pose`).toBe(true);
    }
    for (const o of scene.objects) {
      expect(isKnownAsset("object", o.assetKey), `${o.id} asset`).toBe(true);
    }
    for (const e of scene.evidence) {
      expect(isKnownAsset("icon", e.iconKey), `${e.id} icon`).toBe(true);
    }
  });

  it("keeps characters and objects inside the 7 m by 6 m apartment, characters at floor level", () => {
    for (const c of scene.characters) {
      const [x, y, z] = c.position;
      expect(Math.abs(x)).toBeLessThanOrEqual(3.5);
      expect(Math.abs(z)).toBeLessThanOrEqual(3);
      expect(y).toBe(0);
    }
    for (const o of scene.objects) {
      expect(Math.abs(o.position[0]), `${o.id} x`).toBeLessThanOrEqual(3.5);
      expect(Math.abs(o.position[2]), `${o.id} z`).toBeLessThanOrEqual(3);
    }
  });

  it("gives every character a believable eye height (sitting characters lower)", () => {
    const heights = Object.fromEntries(scene.characters.map((c) => [c.id, c.belief.eyeHeight]));
    expect(heights.kabir).toBe(1.2);
    expect(heights.maya).toBeCloseTo(1.6, 1);
    expect(heights.riya).toBeLessThan(1.6);
  });

  it("gives the timeline a camera hint that points at a real object", () => {
    const objectIds = new Set(scene.objects.map((o) => o.id));
    const hinted = scene.trueTimeline.filter((event) => event.cameraHint !== undefined);
    expect(hinted.length).toBeGreaterThan(0);
    for (const event of hinted) {
      expect(objectIds.has(event.cameraHint ?? ""), event.t).toBe(true);
    }
  });
});

describe("Scene 1: leak rule", () => {
  it("lets each character inspect only the evidence listed for them", () => {
    for (const character of scene.characters) {
      for (const evidence of scene.evidence) {
        expect(canInspect(scene, character.id, evidence.id)).toBe(evidence.visibleTo.includes(character.id));
      }
    }
  });

  it("lets every viewer perceive the object their evidence sits on", () => {
    for (const evidence of scene.evidence) {
      for (const viewerId of evidence.visibleTo) {
        const viewer = scene.characters.find((c) => c.id === viewerId);
        const seen = viewer?.belief.saw.map((s) => s.objectId) ?? [];
        expect(seen, `${viewerId} should see ${evidence.objectId} for ${evidence.id}`).toContain(
          evidence.objectId,
        );
      }
    }
  });

  it("keeps assumptions hidden until their holder has been possessed", () => {
    expect(visibleAssumptions(scene, emptyProgress())).toEqual([]);
    const afterKabir = visibleAssumptions(scene, markVisited(emptyProgress(), "kabir"));
    expect(afterKabir.map((a) => a.id)).toEqual(["A6"]);
  });
});

describe("Scene 1: playthrough", () => {
  it("lifts the curse after visiting all four, collecting each item as the right character and exposing A1 to A4", () => {
    const { progress, lifted } = playThrough(scene, ["A1", "A2", "A3", "A4"]);
    expect(progress.visitedCharacterIds.size).toBe(4);
    expect(progress.collectedEvidenceIds.size).toBe(6);
    expect(lifted).toBe(true);
  });

  it("does not lift the curse until the fourth required assumption is exposed", () => {
    let progress = visitAndCollectAll(scene);
    for (const id of ["A1", "A2", "A3"]) {
      progress = exposeWithExactEvidence(scene, progress, id);
      expect(isCurseLifted(scene, progress)).toBe(false);
    }
    progress = exposeWithExactEvidence(scene, progress, "A4");
    expect(isCurseLifted(scene, progress)).toBe(true);
  });

  it("does not need A5 or A6 to lift the curse", () => {
    const { progress, lifted } = playThrough(scene, ["A1", "A2", "A3", "A4"]);
    expect(lifted).toBe(true);
    expect(progress.exposedAssumptionIds.has("A5")).toBe(false);
    expect(progress.exposedAssumptionIds.has("A6")).toBe(false);
  });

  it("still lets the player expose the optional and bonus assumptions", () => {
    const { progress } = playThrough(scene, ["A1", "A2", "A3", "A4", "A5", "A6"]);
    expect(progress.exposedAssumptionIds.size).toBe(6);
  });

  it("answers A1 with Arjun's phone alone as incomplete (the combine-perspectives core)", () => {
    const progress = visitAndCollectAll(scene);
    expect(challenge(scene, progress, "A1", ["E1"]).result).toBe("incomplete");
    expect(challenge(scene, progress, "A1", ["E2"]).result).toBe("incomplete");
    expect(challenge(scene, progress, "A1", ["E1", "E2"]).result).toBe("exposed");
  });

  it("answers the wrong evidence for A2 with a gentle hint", () => {
    const progress = visitAndCollectAll(scene);
    const outcome = challenge(scene, progress, "A2", ["E4"]);
    expect(outcome.result).toBe("wrong");
  });

  it("guides a stuck player from the first visit to the final challenge and then stops", () => {
    let progress = emptyProgress();
    expect(nextHint(scene, progress)).toEqual({ kind: "visit-character", characterId: "maya" });
    progress = visitAndCollectAll(scene);
    expect(nextHint(scene, progress)).toEqual({ kind: "try-challenge", assumptionId: "A1" });
    for (const id of ["A1", "A2", "A3", "A4"]) {
      progress = exposeWithExactEvidence(scene, progress, id);
    }
    expect(nextHint(scene, progress)).toBeNull();
  });
});
