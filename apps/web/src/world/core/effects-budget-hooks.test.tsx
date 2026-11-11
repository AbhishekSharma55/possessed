import { render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import type { EffectPriority } from "./effects-budget";
import { useEffectsBudgetStatus, useEffectSlot } from "./EffectsBudget";
import { SceneCanvas } from "./SceneCanvas";

function Effect({ id, priority }: { id: string; priority: EffectPriority }) {
  useEffectSlot(id, priority, <group />);
  return null;
}

function Status() {
  const { registered, active } = useEffectsBudgetStatus();
  return (
    <>
      <p data-testid="registered">{registered.join(",")}</p>
      <p data-testid="active">{active.join(",")}</p>
    </>
  );
}

describe("useEffectSlot + useEffectsBudgetStatus", () => {
  it("activates only the top 4 of 5 registered effects", () => {
    render(
      <SceneCanvas>
        <Effect id="extra" priority="other" />
        <Effect id="grade" priority="emotion-grade" />
        <Effect id="text" priority="ghost-text" />
        <Effect id="focus" priority="focus" />
        <Effect id="fog" priority="fog" />
        <Status />
      </SceneCanvas>,
    );
    expect(screen.getByTestId("registered")).toHaveTextContent("extra,grade,text,focus,fog");
    expect(screen.getByTestId("active")).toHaveTextContent("fog,focus,text,grade");
  });

  it("unregisters on unmount and promotes the waiting effect", async () => {
    function Harness() {
      const [showFog, setShowFog] = useState(true);
      return (
        <SceneCanvas>
          {showFog ? <Effect id="fog" priority="fog" /> : null}
          <Effect id="focus" priority="focus" />
          <Effect id="text" priority="ghost-text" />
          <Effect id="grade" priority="emotion-grade" />
          <Effect id="extra" priority="other" />
          <button onClick={() => setShowFog(false)}>Remove fog</button>
          <Status />
        </SceneCanvas>
      );
    }
    render(<Harness />);
    expect(screen.getByTestId("active")).not.toHaveTextContent("extra");
    screen.getByRole("button", { name: "Remove fog" }).click();
    expect(await screen.findByTestId("active")).toHaveTextContent("focus,text,grade,extra");
    expect(screen.getByTestId("registered")).not.toHaveTextContent("fog");
  });
});
