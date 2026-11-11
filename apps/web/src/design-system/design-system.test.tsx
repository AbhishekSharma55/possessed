// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { activeEffects, MAX_ACTIVE_EFFECTS } from "@/world/core/EffectsBudget";
import { Button, Card, Hud, HudProvider, HudSlot, IconButton, Toggle, BookIcon } from "./index";

describe("design system", () => {
  it("HudSlot renders into its named region and nothing without a mounted Hud", () => {
    const { container } = render(
      <HudProvider>
        <Hud />
        <HudSlot name="bottomRight">
          <span>count</span>
        </HudSlot>
      </HudProvider>,
    );
    const region = container.querySelector('[data-hud-slot="bottomRight"]');
    expect(region?.textContent).toBe("count");

    const { container: without } = render(
      <HudProvider>
        <HudSlot name="topLeft">
          <span>lost</span>
        </HudSlot>
      </HudProvider>,
    );
    expect(without.textContent).toBe("");
  });

  it("Button defaults to type=button and the secondary variant", () => {
    render(<Button>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.className).toContain("secondary");
  });

  it("IconButton requires and exposes an accessible name", () => {
    render(<IconButton label="Open the Grimoire" icon={<BookIcon />} badge="2" />);
    expect(screen.getByRole("button", { name: "Open the Grimoire" })).toBeTruthy();
  });

  it("Card is a pressed-state button only when clickable", () => {
    const onClick = vi.fn();
    const { rerender } = render(<Card variant="evidence" title="Note">text</Card>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <Card variant="evidence" title="Note" selected onClick={onClick}>
        text
      </Card>,
    );
    const card = screen.getByRole("button", { name: /Note/ });
    expect(card.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("Toggle is a labelled switch", () => {
    const onChange = vi.fn();
    render(<Toggle label="Calm mode" checked={false} onChange={onChange} />);
    const toggle = screen.getByRole("switch", { name: "Calm mode" });
    fireEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("the effects budget keeps the 4 highest-priority effects", () => {
    const active = activeEffects([
      { name: "shatter", priority: 5 },
      { name: "emotionGrade", priority: 3 },
      { name: "fog", priority: 0 },
      { name: "inspectOutline", priority: 4 },
      { name: "focus", priority: 1 },
      { name: "ghostText", priority: 2 },
    ]);
    expect(active.size).toBe(MAX_ACTIVE_EFFECTS);
    expect([...active].sort()).toEqual(["emotionGrade", "focus", "fog", "ghostText"]);
  });
});
