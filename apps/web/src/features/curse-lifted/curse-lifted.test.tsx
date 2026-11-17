// @vitest-environment jsdom
import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { duration } from "@/design-system";
import { TIMELINE_STEP_MS } from "./hooks/use-timeline-rail";
import { useGameStore } from "@/state/store";
import { mock, renderWithProviders, startMockScene, visitAllAndCollect } from "../../test-utils";
import { copy } from "./copy";
import { CurseLiftedScreen } from "./CurseLiftedScreen";
import { ReflectionScreen } from "./ReflectionScreen";

const s = () => useGameStore.getState();

function liftCurse() {
  visitAllAndCollect();
  s().setMode("grimoire");
  s().challenge("A2", ["E3"]);
  s().challenge("A1", ["E1", "E2"]);
}

describe("curse-lifted sequence (Req 3.1)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    startMockScene();
    liftCurse();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("floods, walks every timeline event in order, then opens the reflection", () => {
    expect(s().mode).toBe("curse-lifted");
    renderWithProviders(<CurseLiftedScreen />);
    expect(s().timelineStep).toBeNull();

    act(() => {
      vi.advanceTimersByTime(duration.curseFlood);
    });
    for (let i = 0; i < mock.trueTimeline.length; i++) {
      expect(s().timelineStep).toBe(i);
      expect(screen.getByText(mock.trueTimeline[i]?.description ?? "")).toBeTruthy();
      act(() => {
        vi.advanceTimersByTime(TIMELINE_STEP_MS);
      });
    }
    expect(s().mode).toBe("reflection");
    expect(s().timelineStep).toBeNull();
  });

  it("calm mode uses a short crossfade instead of the 3 s flood", () => {
    s().setCalmMode(true);
    renderWithProviders(<CurseLiftedScreen />);
    act(() => {
      vi.advanceTimersByTime(duration.crossfade);
    });
    expect(s().timelineStep).toBe(0);
  });

  it("skip goes straight to the reflection", () => {
    renderWithProviders(<CurseLiftedScreen />);
    fireEvent.click(screen.getByRole("button", { name: copy.skip }));
    expect(s().mode).toBe("reflection");
    expect(s().timelineStep).toBeNull();
  });
});

describe("ReflectionScreen (Req 3.2)", () => {
  beforeEach(() => {
    startMockScene();
    liftCurse();
    s().setMode("reflection");
  });

  it("shows intro, each exposed assumption in scene order with its evidence and reflection, then closing", () => {
    renderWithProviders(<ReflectionScreen />);
    expect(screen.getByText(mock.reflection.intro)).toBeTruthy();
    expect(screen.getByText(mock.reflection.closing)).toBeTruthy();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]?.textContent).toContain("Dev lost my umbrella and is hiding it.");
    expect(items[0]?.textContent).toContain("The sticky note");
    expect(items[0]?.textContent).toContain("The shop message");
    expect(items[1]?.textContent).toContain("Neha is annoyed that I am late.");
    for (const assumption of mock.assumptions) {
      expect(screen.getByText(assumption.reflection)).toBeTruthy();
    }
  });

  it("replay resets progress and returns to ghost view", () => {
    renderWithProviders(<ReflectionScreen />);
    fireEvent.click(screen.getByRole("button", { name: copy.replay }));
    expect(s().mode).toBe("ghost");
    expect(s().exposedAssumptionIds.size).toBe(0);
    expect(s().collectedEvidenceIds.size).toBe(0);
  });

  it("offers Your Story at the end of the story scenes", () => {
    renderWithProviders(<ReflectionScreen />);
    fireEvent.click(screen.getByRole("button", { name: copy.yourStory }));
    expect(s().mode).toBe("your-story-input");
  });

  it("labels generated scenes as imagined by AI (Req 4.2)", () => {
    useGameStore.setState({ scene: { ...mock, source: "generated" } });
    renderWithProviders(<ReflectionScreen />);
    expect(screen.getByText(copy.aiLabel)).toBeTruthy();
  });
});
