import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGameStore } from "@/state/store";
import { mock, renderWithProviders, startMockScene } from "../../test-utils";
import { copy } from "./copy";
import { GhostViewScreen } from "./GhostViewScreen";
import { HINT_DELAY_MS } from "./hooks/use-first-time-hint";

const s = () => useGameStore.getState();

describe("GhostViewScreen", () => {
  beforeEach(() => {
    startMockScene();
    useGameStore.setState({ hasPossessed: false });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the scene title and frozen moment", () => {
    renderWithProviders(<GhostViewScreen />);
    expect(screen.getByRole("heading", { name: mock.title })).toBeInTheDocument();
    expect(screen.getByText(mock.frozenMoment)).toBeInTheDocument();
  });

  it("shows the first-time hint within 3 seconds", () => {
    vi.useFakeTimers();
    renderWithProviders(<GhostViewScreen />);
    expect(screen.queryByText(copy.possessHint)).toBeNull();
    expect(HINT_DELAY_MS).toBeLessThanOrEqual(3000);
    act(() => vi.advanceTimersByTime(HINT_DELAY_MS));
    expect(screen.getByRole("status")).toHaveTextContent(copy.possessHint);
  });

  it("never shows the hint once the player has possessed someone", () => {
    vi.useFakeTimers();
    useGameStore.setState({ hasPossessed: true });
    renderWithProviders(<GhostViewScreen />);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.queryByText(copy.possessHint)).toBeNull();
  });

  it("Tab cycles through the people and shows a hover card with name and tagline only", async () => {
    const user = userEvent.setup();
    renderWithProviders(<GhostViewScreen />);
    for (const character of mock.characters) {
      await user.tab();
      expect(screen.getByRole("button", { name: copy.possess(character.name) })).toHaveFocus();
      expect(s().hoveredCharacterId).toBe(character.id);
      const card = screen.getByText(character.tagline).closest("div");
      expect(card).toHaveTextContent(character.name);
    }
  });

  it("Enter on a person starts the possession dive", async () => {
    const user = userEvent.setup();
    renderWithProviders(<GhostViewScreen />);
    const first = mock.characters[0];
    if (!first) throw new Error("mock scene has no characters");
    await user.tab();
    await user.keyboard("{Enter}");
    expect(s().transition).toEqual({ kind: "dive", targetId: first.id });
  });

  it("leak rule: ghost view shows no assumption or evidence text", () => {
    renderWithProviders(<GhostViewScreen />);
    for (const character of mock.characters) act(() => s().setHoveredCharacter(character.id));
    const hud = screen.getByTestId("hud");
    for (const assumption of mock.assumptions) {
      expect(within(hud).queryByText(assumption.text, { exact: false })).toBeNull();
    }
    for (const evidence of mock.evidence) expect(hud).not.toHaveTextContent(evidence.text);
  });
});
