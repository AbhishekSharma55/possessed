import { isKnownAsset, validateScene, type Scene } from "@possessed/scene-schema";
import { describe, expect, it } from "vitest";
import scene02 from "../../public/scenes/scene-02-the-group-project.json";
import { isCurseLifted } from "./curse";
import { canInspect } from "./evidence";
import { challenge, nextHint, visibleAssumptions } from "./exposure";
import { overheardProgress } from "./perception";
import { emptyProgress, markVisited } from "./progress";
import { loadScene } from "./scene-loader";
import { exposeWithExactEvidence, playThrough, visitAndCollectAll } from "./test-helpers";

const scene: Scene = loadScene(scene02);

describe("Scene 2: The Group Project", () => {
  it("passes validateScene with no errors", () => {
    const result = validateScene(scene02);
    expect(result.ok, result.ok ? "" : JSON.stringify(result.errors, null, 2)).toBe(true);
  });

  it("is a classroom at 3:15 PM with three characters and the frozen moment from the doc", () => {
    expect(scene.setting.roomTemplate).toBe("classroom");
    expect(scene.setting.timeLabel).toBe("3:15 PM");
    expect(scene.characters.map((c) => c.id)).toEqual(["zoya", "dev", "sam"]);
    expect(scene.frozenMoment).toBe("Sam's thumb is above the send button.");
  });

  it("has evidence E1 to E4 and three key assumptions that all lift the curse", () => {
    expect(scene.evidence.map((e) => e.id)).toEqual(["E1", "E2", "E3", "E4"]);
    expect(scene.assumptions.every((a) => a.importance === "key")).toBe(true);
    expect(scene.curse.requiredAssumptionIds).toEqual(["A1", "A2", "A3"]);
  });

  it("needs two perspectives for A1 (Dev's E1 plus Sam's E2) and nobody sees both", () => {
    expect(scene.assumptions.find((a) => a.id === "A1")?.exposedBy).toEqual(["E1", "E2"]);
    expect(scene.evidence.find((e) => e.id === "E1")?.visibleTo).toEqual(["dev"]);
    expect(scene.evidence.find((e) => e.id === "E2")?.visibleTo).toEqual(["sam"]);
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

  it("keeps everything inside the classroom floor plan", () => {
    for (const c of scene.characters) {
      expect(Math.abs(c.position[0])).toBeLessThanOrEqual(4);
      expect(Math.abs(c.position[2])).toBeLessThanOrEqual(3);
      expect(c.position[1]).toBe(0);
    }
    for (const o of scene.objects) {
      expect(Math.abs(o.position[0]), `${o.id} x`).toBeLessThanOrEqual(4);
      expect(Math.abs(o.position[2]), `${o.id} z`).toBeLessThanOrEqual(3);
    }
  });

  it("points every timeline camera hint at a real object", () => {
    const objectIds = new Set(scene.objects.map((o) => o.id));
    for (const event of scene.trueTimeline) {
      if (event.cameraHint !== undefined) {
        expect(objectIds.has(event.cameraHint), event.t).toBe(true);
      }
    }
  });

  it("ends the timeline with Sam's kinder message", () => {
    const last = scene.trueTimeline[scene.trueTimeline.length - 1];
    expect(last?.description).toContain("Zoya's research was insane");
  });
});

describe("Scene 2: leak rule", () => {
  it("lets each character inspect only the evidence listed for them", () => {
    for (const character of scene.characters) {
      for (const evidence of scene.evidence) {
        expect(canInspect(scene, character.id, evidence.id)).toBe(evidence.visibleTo.includes(character.id));
      }
    }
  });

  it("never lists an inspectable object outside what its viewer perceives as a blind spot", () => {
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

  it("lists assumptions only for characters the player has possessed", () => {
    expect(visibleAssumptions(scene, emptyProgress())).toEqual([]);
    const afterSam = visibleAssumptions(scene, markVisited(emptyProgress(), "sam"));
    expect(afterSam.map((a) => a.id)).toEqual(["A3"]);
  });
});

describe("Scene 2: playthrough", () => {
  it("lifts the curse after visiting all three and exposing A1 to A3", () => {
    const { progress, lifted } = playThrough(scene, ["A1", "A2", "A3"]);
    expect(progress.visitedCharacterIds.size).toBe(3);
    expect(progress.collectedEvidenceIds.size).toBe(4);
    expect(lifted).toBe(true);
  });

  it("does not lift the curse while one assumption is still hidden", () => {
    let progress = visitAndCollectAll(scene);
    for (const id of ["A1", "A2"]) {
      progress = exposeWithExactEvidence(scene, progress, id);
    }
    expect(isCurseLifted(scene, progress)).toBe(false);
  });

  it("treats Dev's credits slide alone as incomplete", () => {
    const progress = visitAndCollectAll(scene);
    expect(challenge(scene, progress, "A1", ["E1"]).result).toBe("incomplete");
    expect(challenge(scene, progress, "A1", ["E2"]).result).toBe("incomplete");
  });

  it("treats Sam's unsent message as the wrong evidence for A2", () => {
    const progress = visitAndCollectAll(scene);
    expect(challenge(scene, progress, "A2", ["E4"]).result).toBe("wrong");
  });

  it("guides the player from the first visit to the end", () => {
    let progress = emptyProgress();
    expect(nextHint(scene, progress)).toEqual({ kind: "visit-character", characterId: "zoya" });
    progress = visitAndCollectAll(scene);
    expect(nextHint(scene, progress)).toEqual({ kind: "try-challenge", assumptionId: "A1" });
    for (const id of ["A1", "A2", "A3"]) {
      progress = exposeWithExactEvidence(scene, progress, id);
    }
    expect(nextHint(scene, progress)).toBeNull();
  });
});

describe("Scene 2 overheard line (issue #20)", () => {
  it("needs Dev and one listener in the room to piece the teacher's praise together", () => {
    const words = (visited: string[]) => overheardProgress(scene, new Set(visited))[0];
    expect(words(["dev"])?.complete).toBe(false);
    expect(words(["zoya"])?.complete).toBe(false);
    expect(words(["dev", "sam"])?.complete).toBe(true);
    expect(words(["zoya", "dev"])?.words.join(" ")).toBe(
      "Well presented, Dev. Four minutes, right on time. Top grade for the group.",
    );
  });
});
