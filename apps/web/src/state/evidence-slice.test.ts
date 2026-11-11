import { afterEach, beforeEach, describe, expect, it } from "vitest";
import mockScene from "../../public/scenes/mock-scene.json";
import { loadScene } from "../engine/scene-loader";
import {
  createMemoryStorage,
  isSceneCompleted,
  markSceneCompleted,
  setCompletionStorage,
  type KeyValueStorage,
} from "./completion-storage";
import {
  selectCollectedEvidence,
  selectExposureReport,
  selectIsCurseLifted,
  selectVisibleAssumptions,
} from "./selectors";
import { setClock } from "./slices/evidence-slice";
import { resetGameStore, useGameStore } from "./store";

const state = () => useGameStore.getState();
const scene = loadScene(mockScene);

let now = 1000;
let storage: KeyValueStorage;

function startInGhostMode(): void {
  state().setScene(scene);
  state().setMode("ghost");
}

function possess(characterId: string): void {
  useGameStore.setState({ possessedId: characterId });
  state().markVisited(characterId);
}

beforeEach(() => {
  resetGameStore();
  now = 1000;
  setClock(() => now);
  storage = createMemoryStorage();
  setCompletionStorage(storage);
});

afterEach(() => {
  setClock(() => Date.now());
  setCompletionStorage(undefined);
});

describe("inspect", () => {
  it("collects evidence visible to the possessed character", () => {
    startInGhostMode();
    possess("neha");
    expect(state().inspect("E1")).toBe("collected");
    expect(state().collectedEvidenceIds.has("E1")).toBe(true);
  });

  it("reports already-collected and does not add twice", () => {
    startInGhostMode();
    possess("neha");
    state().inspect("E1");
    expect(state().inspect("E1")).toBe("already-collected");
    expect(state().collectedEvidenceIds.size).toBe(1);
  });

  it("refuses evidence the possessed character cannot see (leak rule)", () => {
    startInGhostMode();
    possess("neha");
    expect(state().inspect("E2")).toBe("not-visible");
    expect(state().collectedEvidenceIds.size).toBe(0);
  });

  it("refuses when nobody is possessed", () => {
    startInGhostMode();
    expect(state().inspect("E1")).toBe("not-visible");
  });

  it("refuses when no scene is loaded", () => {
    useGameStore.setState({ possessedId: "neha" });
    expect(state().inspect("E1")).toBe("not-visible");
  });
});

describe("markVisited and lastProgressAt", () => {
  it("records the visit and the clock reading", () => {
    now = 2000;
    state().markVisited("neha");
    expect(state().visitedCharacterIds.has("neha")).toBe(true);
    expect(state().lastProgressAt).toBe(2000);
  });

  it("does not move lastProgressAt on a repeat visit", () => {
    now = 2000;
    state().markVisited("neha");
    now = 3000;
    state().markVisited("neha");
    expect(state().lastProgressAt).toBe(2000);
  });

  it("moves lastProgressAt when evidence is collected", () => {
    startInGhostMode();
    possess("neha");
    now = 4000;
    state().inspect("E1");
    expect(state().lastProgressAt).toBe(4000);
  });

  it("does not move lastProgressAt when inspect finds nothing new", () => {
    startInGhostMode();
    possess("neha");
    state().inspect("E1");
    now = 9000;
    state().inspect("E1");
    state().inspect("E2");
    expect(state().lastProgressAt).toBe(1000);
  });
});

describe("challenge", () => {
  function collectBoth(): void {
    startInGhostMode();
    possess("neha");
    state().inspect("E1");
    possess("dev");
    state().inspect("E2");
    state().setMode("grimoire");
  }

  it("returns wrong with a hint and changes nothing", () => {
    collectBoth();
    const outcome = state().challenge("A1", []);
    expect(outcome.result).toBe("wrong");
    expect(state().exposedAssumptionIds.size).toBe(0);
    expect(state().mode).toBe("grimoire");
  });

  it("returns incomplete with a hint and changes nothing", () => {
    collectBoth();
    const outcome = state().challenge("A1", ["E1"]);
    expect(outcome.result).toBe("incomplete");
    expect(state().exposedAssumptionIds.size).toBe(0);
  });

  it("exposes the assumption, lifts the curse, switches mode and saves the flag", () => {
    collectBoth();
    now = 7000;
    expect(isSceneCompleted(scene.id)).toBe(false);
    const outcome = state().challenge("A1", ["E1", "E2"]);
    expect(outcome).toEqual({ result: "exposed" });
    expect(state().exposedAssumptionIds.has("A1")).toBe(true);
    expect(state().mode).toBe("curse-lifted");
    expect(isSceneCompleted(scene.id)).toBe(true);
    expect(state().lastProgressAt).toBe(7000);
  });

  it("reports already-exposed for a repeat challenge", () => {
    collectBoth();
    useGameStore.setState({ exposedAssumptionIds: new Set(["A2"]) });
    expect(state().challenge("A2", ["E3"]).result).toBe("already-exposed");
  });

  it("exposes a non-required assumption without lifting the curse", () => {
    startInGhostMode();
    possess("neha");
    possess("dev");
    useGameStore.setState({ collectedEvidenceIds: new Set(["E3"]) });
    state().setMode("grimoire");
    expect(state().challenge("A2", ["E3"])).toEqual({ result: "exposed" });
    expect(state().mode).toBe("grimoire");
    expect(isSceneCompleted(scene.id)).toBe(false);
  });

  it("saves the completion flag but keeps the mode when the curse lifts outside the Grimoire", () => {
    startInGhostMode();
    possess("neha");
    state().inspect("E1");
    possess("dev");
    state().inspect("E2");
    expect(state().challenge("A1", ["E1", "E2"])).toEqual({ result: "exposed" });
    expect(isSceneCompleted(scene.id)).toBe(true);
    expect(state().mode).toBe("ghost");
  });

  it("throws a clear error when no scene is loaded", () => {
    expect(() => state().challenge("A1", [])).toThrow(/no scene is loaded/);
  });
});

describe("requestHint", () => {
  it("returns null without a scene", () => {
    expect(state().requestHint()).toBeNull();
  });

  it("asks the player to visit a character first", () => {
    startInGhostMode();
    expect(state().requestHint()).toEqual({ kind: "visit-character", characterId: "neha" });
  });

  it("returns null once the curse is lifted", () => {
    startInGhostMode();
    useGameStore.setState({ exposedAssumptionIds: new Set(["A1"]) });
    expect(state().requestHint()).toBeNull();
  });
});

describe("resetProgress", () => {
  it("clears collected, exposed and visited and restamps the clock", () => {
    startInGhostMode();
    possess("neha");
    state().inspect("E1");
    useGameStore.setState({ exposedAssumptionIds: new Set(["A1"]) });
    now = 5000;
    state().resetProgress();
    expect(state().collectedEvidenceIds.size).toBe(0);
    expect(state().exposedAssumptionIds.size).toBe(0);
    expect(state().visitedCharacterIds.size).toBe(0);
    expect(state().lastProgressAt).toBe(5000);
  });

  it("keeps the completion flag so a replay still shows as completed", () => {
    markSceneCompleted(scene.id);
    state().resetProgress();
    expect(isSceneCompleted(scene.id)).toBe(true);
  });
});

describe("completion storage", () => {
  it("uses the documented key", () => {
    markSceneCompleted("the-empty-chair");
    expect(storage.getItem("possessed:completed:the-empty-chair")).toBe("true");
  });

  it("does not throw when storage throws", () => {
    setCompletionStorage({
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    });
    expect(() => markSceneCompleted("x")).not.toThrow();
    expect(isSceneCompleted("x")).toBe(false);
  });

  it("works with no storage at all", () => {
    setCompletionStorage(null);
    expect(() => markSceneCompleted("x")).not.toThrow();
    expect(isSceneCompleted("x")).toBe(false);
  });
});

describe("selectors", () => {
  it("selectCollectedEvidence returns full Evidence objects in scene order", () => {
    startInGhostMode();
    useGameStore.setState({ collectedEvidenceIds: new Set(["E2", "E1"]) });
    expect(selectCollectedEvidence(state()).map((e) => e.id)).toEqual(["E1", "E2"]);
  });

  it("selectCollectedEvidence keeps the same reference while inputs are unchanged", () => {
    startInGhostMode();
    useGameStore.setState({ collectedEvidenceIds: new Set(["E1"]) });
    expect(selectCollectedEvidence(state())).toBe(selectCollectedEvidence(state()));
  });

  it("selectCollectedEvidence is empty without a scene", () => {
    expect(selectCollectedEvidence(state())).toEqual([]);
  });

  it("selectVisibleAssumptions follows visited characters", () => {
    startInGhostMode();
    expect(selectVisibleAssumptions(state())).toEqual([]);
    state().markVisited("dev");
    expect(selectVisibleAssumptions(state()).map((a) => a.id)).toEqual(["A2"]);
  });

  it("selectIsCurseLifted follows exposed assumptions", () => {
    startInGhostMode();
    expect(selectIsCurseLifted(state())).toBe(false);
    useGameStore.setState({ exposedAssumptionIds: new Set(["A1"]) });
    expect(selectIsCurseLifted(state())).toBe(true);
  });

  it("selectIsCurseLifted is false without a scene", () => {
    expect(selectIsCurseLifted(state())).toBe(false);
  });

  it("selectExposureReport lists exposed assumptions with evidence", () => {
    startInGhostMode();
    useGameStore.setState({ exposedAssumptionIds: new Set(["A1"]) });
    const report = selectExposureReport(state());
    expect(report.map((r) => r.assumption.id)).toEqual(["A1"]);
    expect(report[0]?.evidence.map((e) => e.id)).toEqual(["E1", "E2"]);
  });
});
