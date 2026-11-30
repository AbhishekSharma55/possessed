// @vitest-environment jsdom
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useGameStore } from "@/state/store";
import { renderWithProviders, startMockScene } from "../../test-utils";
import { copy } from "./copy";
import { combineOutcomes, inspectObject } from "./hooks/use-inspect";
import { InspectFeedback } from "./InspectFeedback";
import { InspectHud } from "./InspectHud";

const s = () => useGameStore.getState();

function renderInspect() {
  return renderWithProviders(
    <>
      <InspectHud />
      <InspectFeedback />
    </>,
  );
}

const inspectButton = (label: string) =>
  screen.queryByRole("button", { name: new RegExp(`^${copy.inspect(label)}`) });

describe("inspect (F4, issue #20 look-around)", () => {
  beforeEach(() => {
    startMockScene();
  });

  it("shows nothing in ghost view", () => {
    renderInspect();
    expect(screen.queryByText(copy.lookHint)).toBeNull();
  });

  it("asks the player to look around before any clue is in view", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    expect(screen.getByText(copy.lookHint)).toBeTruthy();
    expect(inspectButton("Sticky note")).toBeNull();
    expect(inspectButton("Wall clock")).toBeNull();
  });

  it("offers to inspect only the clue being looked at", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    act(() => s().setGazeTarget("sticky_note"));
    expect(inspectButton("Sticky note")).toBeTruthy();
    expect(inspectButton("Wall clock")).toBeNull();
  });

  it("keeps clues already looked at under 'You noticed'", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    act(() => s().setGazeTarget("wall_clock"));
    act(() => s().setGazeTarget(null));
    expect(screen.getByText(copy.noticed)).toBeTruthy();
    expect(inspectButton("Wall clock")).toBeTruthy();
    expect(inspectButton("Sticky note")).toBeNull();
  });

  it("'List everything' reaches every clue by keyboard, and only this character's (leak rule)", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    fireEvent.click(screen.getByRole("button", { name: copy.listEverything }));
    expect(inspectButton("Sticky note")).toBeTruthy();
    expect(inspectButton("Wall clock")).toBeTruthy();
    expect(inspectButton("Dev's phone")).toBeNull();
  });

  it("inspecting collects the evidence, announces it, and removes the button (Req 1.1, 1.2)", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    act(() => s().setGazeTarget("sticky_note"));
    fireEvent.click(inspectButton("Sticky note")!);
    expect(s().collectedEvidenceIds.has("E1")).toBe(true);
    expect(screen.getByRole("status").textContent).toContain(copy.collected("The sticky note"));
    expect(inspectButton("Sticky note")).toBeNull();
  });

  it("evidence collected by one character stays collected for everyone", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    fireEvent.click(screen.getByRole("button", { name: copy.listEverything }));
    fireEvent.click(inspectButton("Wall clock")!);
    act(() => s().requestPossession("dev"));
    expect(inspectButton("Wall clock")).toBeNull();
    expect(inspectButton("Dev's phone")).toBeTruthy();
  });

  it("inspectObject never collects evidence the possessed character cannot see", () => {
    act(() => s().requestPossession("neha"));
    expect(inspectObject("phone")).toBe("not-visible");
    expect(s().collectedEvidenceIds.size).toBe(0);
  });

  it("does not announce anything when a new scene starts", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    act(() => {
      s().inspect("E1");
    });
    const before = screen.getByRole("status").textContent;
    act(() => {
      startMockScene();
    });
    expect(screen.getByRole("status").textContent).toBe(before);
  });
});

describe("combineOutcomes", () => {
  it("prefers collected, then already-collected, then not-visible", () => {
    expect(combineOutcomes(["already-collected", "collected"])).toBe("collected");
    expect(combineOutcomes(["already-collected", "not-visible"])).toBe("already-collected");
    expect(combineOutcomes([])).toBe("not-visible");
  });
});
