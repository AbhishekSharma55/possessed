import { beforeEach, describe, expect, it } from "vitest";
import { controlAxes, resetControls } from "@/features/ghost-view";
import { useGameStore } from "@/state/store";
import { startMockScene } from "../test-utils";
import { handleGlobalKey } from "./use-global-keys";

const s = () => useGameStore.getState();

describe("global keys", () => {
  beforeEach(() => {
    startMockScene();
  });

  it("G opens the Grimoire from ghost view and closes it again", () => {
    expect(handleGlobalKey("g")).toBe(true);
    expect(s().mode).toBe("grimoire");
    expect(handleGlobalKey("G")).toBe(true);
    expect(s().mode).toBe("ghost");
  });

  it("Esc closes the Grimoire back to the possessed view", () => {
    s().requestPossession("neha");
    handleGlobalKey("g");
    expect(handleGlobalKey("Escape")).toBe(true);
    expect(s().mode).toBe("possessed");
    expect(s().possessedId).toBe("neha");
  });

  it("Esc starts the leave-body transition", () => {
    s().requestPossession("dev");
    expect(handleGlobalKey("Escape")).toBe(true);
    expect(s().transition).toEqual({ kind: "leave", targetId: null });
    // The CameraDirector leaves the body at the transition's peak.
    s().leaveBody();
    s().finishTransition();
    expect(s().mode).toBe("ghost");
  });

  it("G and Esc are ignored while a transition plays", () => {
    s().startPossession("neha");
    expect(handleGlobalKey("g")).toBe(false);
    expect(handleGlobalKey("Escape")).toBe(false);
    expect(s().mode).toBe("ghost");
  });

  it("M toggles mute in any mode", () => {
    expect(handleGlobalKey("m")).toBe(true);
    expect(s().settings.muted).toBe(true);
    handleGlobalKey("M");
    expect(s().settings.muted).toBe(false);
  });

  it("G and Esc do nothing on the title screen", () => {
    useGameStore.setState({ mode: "title" });
    expect(handleGlobalKey("g")).toBe(false);
    expect(handleGlobalKey("Escape")).toBe(false);
    expect(s().mode).toBe("title");
  });

  it("ignores other keys", () => {
    expect(handleGlobalKey("x")).toBe(false);
  });

  it("WASD and arrow keys drive movement only in the 3D views, never on the title", () => {
    resetControls();
    expect(handleGlobalKey("w")).toBe(true);
    expect(handleGlobalKey("ArrowLeft")).toBe(true);
    expect(controlAxes()).toEqual({ x: -1, y: 1 });
    resetControls();
    useGameStore.setState({ mode: "title" });
    expect(handleGlobalKey("w")).toBe(false);
    expect(controlAxes()).toEqual({ x: 0, y: 0 });
  });

  it("Enter possesses the person the ghost has drifted up to", () => {
    s().setApproachedCharacter("dev");
    expect(handleGlobalKey("Enter")).toBe(true);
    expect(s().transition).toEqual({ kind: "dive", targetId: "dev" });
  });

  it("Enter inspects the clue being looked at, and only that one", () => {
    s().requestPossession("neha");
    s().setGazeTarget("sticky_note");
    expect(handleGlobalKey("Enter")).toBe(true);
    expect(s().collectedEvidenceIds.has("E1")).toBe(true);
    expect(s().collectedEvidenceIds.has("E3")).toBe(false);
  });

  it("Enter on a focused button is left to the button", () => {
    s().setApproachedCharacter("dev");
    expect(handleGlobalKey("Enter", { onInteractive: true })).toBe(false);
    expect(s().transition).toBeNull();
  });

  it("Enter with nothing approached or looked at does nothing", () => {
    expect(handleGlobalKey("Enter")).toBe(false);
  });
});
