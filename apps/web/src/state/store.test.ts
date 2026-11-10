import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import mockScene from "../../public/scenes/mock-scene.json";
import { loadScene } from "../engine/scene-loader";
import { selectCollectedEvidenceIds, selectMode, selectScene } from "./selectors";
import { ALLOWED_TRANSITIONS, type Mode } from "./slices/scene-slice";
import { resetGameStore, useGameStore } from "./store";

const state = () => useGameStore.getState();

// Put the store in `from` through legal steps only.
function enterMode(target: Mode): void {
  const paths: Record<Mode, Mode[]> = {
    title: [],
    ghost: ["ghost"],
    possessed: ["ghost", "possessed"],
    grimoire: ["ghost", "grimoire"],
    "curse-lifted": ["ghost", "grimoire", "curse-lifted"],
    reflection: ["ghost", "grimoire", "curse-lifted", "reflection"],
    "your-story-input": ["your-story-input"],
  };
  for (const step of paths[target]) {
    state().setMode(step);
  }
}

beforeEach(() => {
  resetGameStore();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("mode state machine", () => {
  const pairs = (Object.entries(ALLOWED_TRANSITIONS) as [Mode, readonly Mode[]][]).flatMap(
    ([from, targets]) => targets.map((to) => [from, to] as const),
  );

  it.each(pairs)("allows %s → %s", (from, to) => {
    enterMode(from);
    expect(state().mode).toBe(from);
    state().setMode(to);
    expect(state().mode).toBe(to);
  });

  it("allows ghost ↔ possessed", () => {
    enterMode("possessed");
    state().setMode("ghost");
    expect(state().mode).toBe("ghost");
  });

  it("rejects title → grimoire (throws in dev)", () => {
    expect(() => state().setMode("grimoire")).toThrow(/title → grimoire/);
    expect(state().mode).toBe("title");
  });

  it("ignores an illegal transition in production", () => {
    vi.stubEnv("DEV", false);
    state().setMode("grimoire");
    expect(state().mode).toBe("title");
  });

  it("returns from grimoire to the previous mode (ghost)", () => {
    enterMode("ghost");
    state().setMode("grimoire");
    expect(state().previousMode).toBe("ghost");
    state().setMode("ghost");
    expect(state().mode).toBe("ghost");
  });

  it("returns from grimoire to the previous mode (possessed)", () => {
    enterMode("possessed");
    state().setMode("grimoire");
    expect(state().previousMode).toBe("possessed");
    state().setMode("possessed");
    expect(state().mode).toBe("possessed");
  });

  it("does not let grimoire jump to a mode that is not previousMode", () => {
    enterMode("ghost");
    state().setMode("grimoire");
    expect(() => state().setMode("possessed")).toThrow();
    expect(state().mode).toBe("grimoire");
  });
});

describe("loadSceneFromUrl", () => {
  it("loads a valid scene and enters ghost mode", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => mockScene }));
    await state().loadSceneFromUrl("/scenes/mock-scene.json");
    expect(state().scene?.id).toBe("mock-the-borrowed-umbrella");
    expect(state().sceneId).toBe("mock-the-borrowed-umbrella");
    expect(state().mode).toBe("ghost");
    expect(state().loadError).toBeNull();
  });

  it("sets loadError when the scene is invalid", async () => {
    const broken = { ...mockScene, schemaVersion: "0.9.0" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => broken }));
    await state().loadSceneFromUrl("/scenes/broken.json");
    expect(state().scene).toBeNull();
    expect(state().mode).toBe("title");
    expect(state().loadError).toContain("schema-version");
  });

  it("sets loadError when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }));
    await state().loadSceneFromUrl("/scenes/missing.json");
    expect(state().loadError).toContain("404");
    expect(state().scene).toBeNull();
  });

  it("sets loadError when fetch rejects", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    await state().loadSceneFromUrl("/scenes/mock-scene.json");
    expect(state().loadError).toBe("network down");
  });
});

describe("slices and selectors", () => {
  it("setScene stores an already-validated scene", () => {
    const scene = loadScene(mockScene);
    state().setScene(scene);
    expect(selectScene(state())).toBe(scene);
    expect(state().sceneId).toBe(scene.id);
  });

  it("resetProgress clears collected evidence and exposed assumptions", () => {
    useGameStore.setState({
      collectedEvidenceIds: new Set(["E1"]),
      exposedAssumptionIds: new Set(["A1"]),
    });
    expect(selectCollectedEvidenceIds(state()).size).toBe(1);
    state().resetProgress();
    expect(state().collectedEvidenceIds.size).toBe(0);
    expect(state().exposedAssumptionIds.size).toBe(0);
  });

  it("starts with the documented defaults", () => {
    expect(selectMode(state())).toBe("title");
    expect(state().possessedId).toBeNull();
    expect(state().settings).toEqual({ calmMode: false, muted: false, highContrast: false });
  });
});
