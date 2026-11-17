import { act, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useGameStore } from "@/state/store";
import { mock, renderWithProviders, startMockScene } from "../../test-utils";
import { copy } from "./copy";
import { PerceptionLayer } from "./PerceptionLayer";

const s = () => useGameStore.getState();

function possess(characterId: string) {
  act(() => s().requestPossession(characterId));
}

describe("PerceptionLayer HUD", () => {
  beforeEach(() => {
    startMockScene();
  });

  it("renders nothing in ghost view", () => {
    renderWithProviders(<PerceptionLayer />);
    expect(screen.queryByRole("complementary", { name: copy.innerThoughtLabel })).toBeNull();
  });

  it("shows the possessed character's inner thought and emotion", () => {
    renderWithProviders(<PerceptionLayer />);
    const neha = mock.characters.find((c) => c.id === "neha");
    possess("neha");
    expect(screen.getByRole("complementary", { name: copy.innerThoughtLabel })).toHaveTextContent(
      neha?.belief.innerThought ?? "",
    );
    expect(screen.getByText(copy.emotion[neha?.belief.emotion ?? "neutral"])).toBeInTheDocument();
  });

  it("captions every heard line, keeping fragments exactly", () => {
    renderWithProviders(<PerceptionLayer />);
    for (const character of mock.characters) {
      possess(character.id);
      const heard = screen.getByRole("region", { name: copy.heardLabel });
      for (const sound of character.belief.heard) {
        if (sound.fragment) expect(heard).toHaveTextContent(sound.fragment);
      }
    }
  });

  it("leak rule: lists only the possessed character's assumptions and never any evidence", () => {
    renderWithProviders(<PerceptionLayer />);
    for (const character of mock.characters) {
      possess(character.id);
      const hud = screen.getByTestId("hud");
      for (const assumption of mock.assumptions) {
        const shown = within(hud).queryByText(assumption.text, { exact: false }) !== null;
        expect(shown, `${assumption.id} while possessing ${character.id}`).toBe(
          assumption.heldBy === character.id,
        );
      }
      for (const evidence of mock.evidence) {
        expect(hud).not.toHaveTextContent(evidence.text);
      }
    }
  });

  it("marks exposed assumptions", () => {
    const assumption = mock.assumptions[0];
    if (!assumption) throw new Error("mock scene has no assumptions");
    useGameStore.setState({ exposedAssumptionIds: new Set([assumption.id]) });
    renderWithProviders(<PerceptionLayer />);
    possess(assumption.heldBy);
    const item = screen.getByText(assumption.text, { exact: false }).closest("li");
    expect(item).toHaveAttribute("data-exposed", "true");
    expect(item).toHaveTextContent(copy.exposed);
  });

  it("hides the HUD while a transition plays", () => {
    renderWithProviders(<PerceptionLayer />);
    possess("neha");
    act(() => useGameStore.setState({ transition: { kind: "leave", targetId: null } }));
    expect(screen.queryByRole("complementary", { name: copy.innerThoughtLabel })).toBeNull();
  });
});
