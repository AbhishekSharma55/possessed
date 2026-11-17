import { beforeEach, describe, expect, it } from "vitest";
import { mock, startMockScene } from "../test-utils";
import { selectPerception } from "./selectors";
import { resetGameStore, useGameStore } from "./store";

const s = () => useGameStore.getState();

describe("possession slice", () => {
  beforeEach(() => {
    startMockScene();
  });

  it("possesses a character from ghost view, marks them visited and enters possessed mode", () => {
    s().requestPossession("neha");
    expect(s().possessedId).toBe("neha");
    expect(s().mode).toBe("possessed");
    expect(s().visitedCharacterIds.has("neha")).toBe(true);
  });

  it("switches directly to another character while possessed", () => {
    s().requestPossession("neha");
    s().requestPossession("dev");
    expect(s().possessedId).toBe("dev");
    expect(s().mode).toBe("possessed");
    expect([...s().visitedCharacterIds]).toEqual(["neha", "dev"]);
  });

  it("remembers that the player has possessed someone", () => {
    useGameStore.setState({ hasPossessed: false });
    s().requestPossession("neha");
    expect(s().hasPossessed).toBe(true);
  });

  it("tracks the hovered character and clears it on possession", () => {
    s().setHoveredCharacter("dev");
    expect(s().hoveredCharacterId).toBe("dev");
    s().requestPossession("neha");
    expect(s().hoveredCharacterId).toBeNull();
  });

  it("startPossession queues a dive without possessing yet", () => {
    s().startPossession("neha");
    expect(s().transition).toEqual({ kind: "dive", targetId: "neha" });
    expect(s().possessedId).toBeNull();
    expect(s().mode).toBe("ghost");
  });

  it("ignores new transitions while one is playing, and after it finishes accepts them", () => {
    s().startPossession("neha");
    s().startPossession("dev");
    expect(s().transition).toEqual({ kind: "dive", targetId: "neha" });
    s().requestPossession("neha");
    s().finishTransition();
    expect(s().transition).toBeNull();
    s().startLeave();
    expect(s().transition).toEqual({ kind: "leave", targetId: null });
  });

  it("does not dive into the body it is already in, or leave from ghost view", () => {
    s().startLeave();
    expect(s().transition).toBeNull();
    s().requestPossession("neha");
    s().startPossession("neha");
    expect(s().transition).toBeNull();
  });

  it("does not start a dive for an unknown character or outside ghost/possessed", () => {
    s().startPossession("nobody");
    expect(s().transition).toBeNull();
    s().setMode("grimoire");
    s().startPossession("neha");
    expect(s().transition).toBeNull();
  });

  it("leaves the body back to ghost view", () => {
    s().requestPossession("neha");
    s().leaveBody();
    expect(s().possessedId).toBeNull();
    expect(s().mode).toBe("ghost");
  });

  it("ignores unknown characters and possession outside ghost or possessed mode", () => {
    s().requestPossession("nobody");
    expect(s().possessedId).toBeNull();
    s().setMode("grimoire");
    s().requestPossession("neha");
    expect(s().possessedId).toBeNull();
    expect(s().mode).toBe("grimoire");
  });

  it("does nothing without a scene", () => {
    resetGameStore();
    s().requestPossession("neha");
    expect(s().possessedId).toBeNull();
  });

  it("exposes PerceptionLayers for the possessed character only", () => {
    expect(selectPerception(s())).toBeNull();
    s().requestPossession("dev");
    const layers = selectPerception(s());
    expect(layers?.characterId).toBe("dev");
    expect(layers?.inspectables.map((i) => i.evidenceId)).toEqual(
      mock.evidence.filter((e) => e.visibleTo.includes("dev")).map((e) => e.id),
    );
  });

  it("setScene starts fresh: progress, possession and replay step are reset", () => {
    s().requestPossession("neha");
    s().inspect("E1");
    s().setTimelineStep(2);
    s().setScene(mock);
    expect(s().possessedId).toBeNull();
    expect(s().collectedEvidenceIds.size).toBe(0);
    expect(s().visitedCharacterIds.size).toBe(0);
    expect(s().timelineStep).toBeNull();
  });
});

describe("settings slice", () => {
  beforeEach(() => {
    resetGameStore();
  });

  it("toggles calm mode, mute and high contrast independently", () => {
    s().setCalmMode(true);
    s().setMuted(true);
    expect(s().settings).toEqual({ calmMode: true, muted: true, highContrast: false });
    s().setHighContrast(true);
    s().setCalmMode(false);
    expect(s().settings).toEqual({ calmMode: false, muted: true, highContrast: true });
  });
});
