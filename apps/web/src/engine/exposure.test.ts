import { describe, expect, it } from "vitest";
import mockScene from "../../public/scenes/mock-scene.json";
import { collectEvidence } from "./evidence";
import {
  INCOMPLETE_HINT,
  WRONG_HINT,
  challenge,
  nextHint,
  visibleAssumptions,
} from "./exposure";
import { emptyProgress, exposeAssumption, markVisited, type Progress } from "./progress";
import { loadScene } from "./scene-loader";

const scene = loadScene(mockScene);

function progressWith(options: {
  visited?: string[];
  collected?: string[];
  exposed?: string[];
}): Progress {
  let progress = emptyProgress();
  for (const id of options.visited ?? []) progress = markVisited(progress, id);
  for (const id of options.collected ?? []) progress = collectEvidence(progress, id);
  for (const id of options.exposed ?? []) progress = exposeAssumption(progress, id);
  return progress;
}

describe("challenge", () => {
  const collectedAll = progressWith({ collected: ["E1", "E2", "E3"] });

  it("exposes when the provided set contains every exposedBy id", () => {
    expect(challenge(scene, collectedAll, "A1", ["E1", "E2"])).toEqual({ result: "exposed" });
  });

  it("exposes when extra evidence is provided as well", () => {
    expect(challenge(scene, collectedAll, "A1", ["E1", "E2", "E3"])).toEqual({ result: "exposed" });
  });

  it("is incomplete when only part of exposedBy is provided", () => {
    expect(challenge(scene, collectedAll, "A1", ["E1"])).toEqual({
      result: "incomplete",
      hint: INCOMPLETE_HINT,
    });
  });

  it("is incomplete when partial overlap is mixed with unrelated evidence", () => {
    expect(challenge(scene, collectedAll, "A1", ["E1", "E3"]).result).toBe("incomplete");
  });

  it("is wrong when nothing overlaps exposedBy", () => {
    expect(challenge(scene, collectedAll, "A1", ["E3"])).toEqual({
      result: "wrong",
      hint: WRONG_HINT,
    });
  });

  it("is wrong when no evidence is provided", () => {
    expect(challenge(scene, collectedAll, "A1", []).result).toBe("wrong");
  });

  it("ignores evidence that has not been collected", () => {
    const onlyE1 = progressWith({ collected: ["E1"] });
    expect(challenge(scene, onlyE1, "A1", ["E1", "E2"]).result).toBe("incomplete");
  });

  it("treats uncollected evidence as not provided (wrong, not exposed)", () => {
    const none = progressWith({});
    expect(challenge(scene, none, "A1", ["E1", "E2"]).result).toBe("wrong");
  });

  it("reports already-exposed for an assumption that is exposed", () => {
    const exposed = progressWith({ collected: ["E1", "E2"], exposed: ["A1"] });
    expect(challenge(scene, exposed, "A1", ["E1", "E2"])).toEqual({ result: "already-exposed" });
  });

  it("throws a clear error for an unknown assumption", () => {
    expect(() => challenge(scene, collectedAll, "A99", [])).toThrow(/A99.*does not exist/);
  });

  it("does not change the progress it was given", () => {
    challenge(scene, collectedAll, "A1", ["E1", "E2"]);
    expect(collectedAll.exposedAssumptionIds.size).toBe(0);
  });
});

describe("visibleAssumptions (Req 2.3)", () => {
  it("lists nothing before any character is visited", () => {
    expect(visibleAssumptions(scene, emptyProgress())).toEqual([]);
  });

  it("lists only assumptions held by visited characters", () => {
    const ids = visibleAssumptions(scene, progressWith({ visited: ["neha"] })).map((a) => a.id);
    expect(ids).toEqual(["A1"]);
  });

  it("lists every assumption once all holders are visited", () => {
    const ids = visibleAssumptions(scene, progressWith({ visited: ["neha", "dev"] })).map((a) => a.id);
    expect(ids).toEqual(["A1", "A2"]);
  });

  it("does not list another character's assumptions", () => {
    const ids = visibleAssumptions(scene, progressWith({ visited: ["dev"] })).map((a) => a.id);
    expect(ids).not.toContain("A1");
  });
});

describe("nextHint", () => {
  it("points to an unvisited character first", () => {
    expect(nextHint(scene, emptyProgress())).toEqual({ kind: "visit-character", characterId: "neha" });
  });

  it("moves on to the next unvisited character", () => {
    expect(nextHint(scene, progressWith({ visited: ["neha"] }))).toEqual({
      kind: "visit-character",
      characterId: "dev",
    });
  });

  it("points to the first uncollected evidence needed for the first unexposed key assumption", () => {
    expect(nextHint(scene, progressWith({ visited: ["neha", "dev"] }))).toEqual({
      kind: "find-evidence",
      objectId: "sticky_note",
      characterId: "neha",
    });
  });

  it("skips evidence that is already collected", () => {
    expect(nextHint(scene, progressWith({ visited: ["neha", "dev"], collected: ["E1"] }))).toEqual({
      kind: "find-evidence",
      objectId: "phone",
      characterId: "dev",
    });
  });

  it("suggests a challenge once all needed evidence is collected", () => {
    expect(
      nextHint(scene, progressWith({ visited: ["neha", "dev"], collected: ["E1", "E2"] })),
    ).toEqual({ kind: "try-challenge", assumptionId: "A1" });
  });

  it("returns null when the curse is lifted", () => {
    expect(
      nextHint(scene, progressWith({ visited: ["neha"], collected: ["E1", "E2"], exposed: ["A1"] })),
    ).toBeNull();
  });
});
