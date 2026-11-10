import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Hud, HudProvider, HudSlot } from "./Hud";
import { ScreenShell } from "./ScreenShell";

function region(name: string): HTMLElement {
  const element = screen.getByTestId("hud").querySelector<HTMLElement>(`[data-hud-slot="${name}"]`);
  if (!element) throw new Error(`Missing HUD region ${name}`);
  return element;
}

describe("Hud and HudSlot", () => {
  it("renders the five named regions", () => {
    render(
      <HudProvider>
        <Hud />
      </HudProvider>,
    );
    for (const name of ["topLeft", "topRight", "bottomLeft", "bottomCenter", "bottomRight"]) {
      expect(region(name)).toBeInTheDocument();
    }
  });

  it("renders slot content inside the matching region", () => {
    render(
      <HudProvider>
        <HudSlot name="bottomRight">
          <button>Grimoire</button>
        </HudSlot>
        <Hud />
      </HudProvider>,
    );
    const button = screen.getByRole("button", { name: "Grimoire" });
    expect(region("bottomRight")).toContainElement(button);
    expect(region("topLeft")).not.toContainElement(button);
  });

  it("renders several slots for the same region in order", () => {
    render(
      <HudProvider>
        <HudSlot name="topRight">
          <button>Mute</button>
        </HudSlot>
        <HudSlot name="topRight">
          <button>Calm mode</button>
        </HudSlot>
        <HudSlot name="topRight">
          <button>Help</button>
        </HudSlot>
        <Hud />
      </HudProvider>,
    );
    const names = within(region("topRight"))
      .getAllByRole("button")
      .map((button) => button.textContent);
    expect(names).toEqual(["Mute", "Calm mode", "Help"]);
  });

  it("throws a clear error outside the provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<HudSlot name="topLeft">x</HudSlot>)).toThrow(/HudProvider/);
    spy.mockRestore();
  });
});

describe("ScreenShell", () => {
  it("is the screen's labelled main landmark", () => {
    render(
      <ScreenShell label="Title">
        <p>Content</p>
      </ScreenShell>,
    );
    expect(screen.getByRole("main", { name: "Title" })).toHaveTextContent("Content");
  });
});
