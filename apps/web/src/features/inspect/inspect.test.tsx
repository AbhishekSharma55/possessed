// @vitest-environment jsdom
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useGameStore } from "@/state/store";
import { renderWithProviders, startMockScene } from "../../test-utils";
import { copy } from "./copy";
import { combineOutcomes } from "./hooks/use-inspect";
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

describe("inspect (F4)", () => {
  beforeEach(() => {
    startMockScene();
  });

  it("shows nothing in ghost view", () => {
    renderInspect();
    expect(screen.queryByText(copy.heading)).toBeNull();
  });

  it("lists only objects with evidence this character can see (leak rule)", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    expect(screen.getByRole("button", { name: copy.inspect("Sticky note") })).toBeTruthy();
    expect(screen.getByRole("button", { name: copy.inspect("Wall clock") })).toBeTruthy();
    expect(screen.queryByRole("button", { name: copy.inspect("Dev's phone") })).toBeNull();
  });

  it("inspecting collects the evidence, announces it, and removes the button (Req 1.1, 1.2)", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    fireEvent.click(screen.getByRole("button", { name: copy.inspect("Sticky note") }));
    expect(s().collectedEvidenceIds.has("E1")).toBe(true);
    expect(screen.getByRole("status").textContent).toContain(copy.collected("The sticky note"));
    expect(screen.queryByRole("button", { name: copy.inspect("Sticky note") })).toBeNull();
  });

  it("evidence collected by one character stays collected for everyone", () => {
    act(() => s().requestPossession("neha"));
    renderInspect();
    fireEvent.click(screen.getByRole("button", { name: copy.inspect("Wall clock") }));
    act(() => s().requestPossession("dev"));
    expect(screen.queryByRole("button", { name: copy.inspect("Wall clock") })).toBeNull();
    expect(screen.getByRole("button", { name: copy.inspect("Dev's phone") })).toBeTruthy();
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
