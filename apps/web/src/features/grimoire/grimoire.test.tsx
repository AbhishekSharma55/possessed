// @vitest-environment jsdom
import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isSceneCompleted } from "@/state/completion-storage";
import { useGameStore } from "@/state/store";
import { renderWithProviders, startMockScene, visitAllAndCollect } from "../../test-utils";
import { EVIDENCE_DRAG_TYPE } from "./components/drag";
import { copy } from "./copy";
import { GrimoireButton } from "./GrimoireButton";
import { GrimoireScreen } from "./GrimoireScreen";

const s = () => useGameStore.getState();

function openGrimoire() {
  s().setMode("grimoire");
  return renderWithProviders(<GrimoireScreen />);
}

function evidenceCard(title: string) {
  return screen.getByRole("button", { name: new RegExp(title) });
}

function assumptionCard(text: string) {
  return screen.getByRole("button", { name: new RegExp(text) });
}

/** A minimal DataTransfer for jsdom drag events. */
function dataTransfer() {
  const data = new Map<string, string>();
  return {
    setData: (type: string, value: string) => data.set(type, value),
    getData: (type: string) => data.get(type) ?? "",
    get types() {
      return [...data.keys()];
    },
    dropEffect: "none",
    effectAllowed: "all",
  };
}

describe("Grimoire", () => {
  beforeEach(() => {
    startMockScene();
  });

  it("shows empty states before anything is collected or anyone possessed", () => {
    openGrimoire();
    expect(screen.getByText(copy.emptyEvidence)).toBeTruthy();
    expect(screen.getByText(copy.emptyAssumptions)).toBeTruthy();
  });

  it("lists only assumptions of characters the player has possessed (Req 2.3)", () => {
    s().requestPossession("neha");
    s().leaveBody();
    openGrimoire();
    expect(screen.getByText("Dev lost my umbrella and is hiding it.")).toBeTruthy();
    expect(screen.queryByText("Neha is annoyed that I am late.")).toBeNull();
  });

  it("non-drag flow: select evidence, select assumption, Challenge → exposed and curse lifted (Req 2.1, 2.4, 3.1)", () => {
    visitAllAndCollect();
    openGrimoire();
    fireEvent.click(evidenceCard("The sticky note"));
    fireEvent.click(evidenceCard("The shop message"));
    fireEvent.click(assumptionCard("Dev lost my umbrella"));
    fireEvent.click(screen.getByRole("button", { name: copy.challengeButton }));
    expect(s().exposedAssumptionIds.has("A1")).toBe(true);
    expect(s().mode).toBe("curse-lifted");
    expect(isSceneCompleted("mock-the-borrowed-umbrella")).toBe(true);
  });

  it("an incomplete set bounces back with a hint and no penalty (Req 2.2)", () => {
    visitAllAndCollect();
    openGrimoire();
    fireEvent.click(evidenceCard("The sticky note"));
    fireEvent.click(assumptionCard("Dev lost my umbrella"));
    fireEvent.click(screen.getByRole("button", { name: copy.challengeButton }));
    expect(screen.getByText("Someone else saw more of this…")).toBeTruthy();
    expect(s().exposedAssumptionIds.size).toBe(0);
    expect(s().collectedEvidenceIds.size).toBe(3);
    expect(s().mode).toBe("grimoire");
  });

  it("a wrong set shows the 'does not touch' hint", () => {
    visitAllAndCollect();
    openGrimoire();
    fireEvent.click(evidenceCard("The wall clock"));
    fireEvent.click(assumptionCard("Dev lost my umbrella"));
    fireEvent.click(screen.getByRole("button", { name: copy.challengeButton }));
    expect(screen.getByText("This doesn't touch that belief.")).toBeTruthy();
  });

  it("drag flow: dropping evidence (plus the selection) onto an assumption exposes it", () => {
    visitAllAndCollect();
    openGrimoire();
    fireEvent.click(evidenceCard("The wall clock"));
    const transfer = dataTransfer();
    fireEvent.dragStart(evidenceCard("The wall clock"), { dataTransfer: transfer });
    const target = assumptionCard("Neha is annoyed").closest("[role=listitem]");
    expect(target).not.toBeNull();
    fireEvent.dragOver(target as Element, { dataTransfer: transfer });
    fireEvent.drop(target as Element, { dataTransfer: transfer });
    expect(transfer.getData(EVIDENCE_DRAG_TYPE)).toBe("E3");
    expect(s().exposedAssumptionIds.has("A2")).toBe(true);
    expect(within(target as HTMLElement).getByText(copy.exposed)).toBeTruthy();
    expect(s().mode).toBe("grimoire");
  });

  it("asks for evidence when challenging with nothing selected", () => {
    visitAllAndCollect();
    openGrimoire();
    const transfer = dataTransfer();
    const target = assumptionCard("Neha is annoyed").closest("[role=listitem]") as Element;
    fireEvent.drop(target, { dataTransfer: transfer });
    expect(s().exposedAssumptionIds.size).toBe(0);
  });

  it("the close button returns to the previous mode", () => {
    s().requestPossession("neha");
    s().setMode("grimoire");
    renderWithProviders(<GrimoireScreen />);
    fireEvent.click(screen.getByRole("button", { name: copy.close }));
    expect(s().mode).toBe("possessed");
  });
});

describe("GrimoireButton and the idle hint (Req 4.1)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    startMockScene();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the evidence count and opens the Grimoire", () => {
    s().requestPossession("neha");
    s().inspect("E1");
    renderWithProviders(<GrimoireButton />);
    const button = screen.getByRole("button", { name: copy.open });
    expect(button.textContent).toContain("1");
    fireEvent.click(button);
    expect(s().mode).toBe("grimoire");
  });

  it("offers a hint after 90 s without progress, and progress resets the timer", () => {
    renderWithProviders(<GrimoireButton />);
    act(() => {
      vi.advanceTimersByTime(89_000);
    });
    expect(screen.queryByText(/eyes/)).toBeNull();
    act(() => {
      vi.advanceTimersByTime(2_000);
    });
    expect(screen.getByText("Maybe see this through Neha's eyes.")).toBeTruthy();

    act(() => {
      s().requestPossession("neha");
    });
    expect(screen.queryByText("Maybe see this through Neha's eyes.")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(90_001);
    });
    expect(screen.getByText("Maybe see this through Dev's eyes.")).toBeTruthy();
  });
});
