import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { HelpIcon } from "../icons";
import { Button } from "./Button";
import { Card } from "./Card";
import { IconButton } from "./IconButton";
import { Overlay } from "./Overlay";
import { Panel } from "./Panel";
import { Toast } from "./Toast";
import { Toggle } from "./Toggle";
import { Tooltip } from "./Tooltip";

function OverlayHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open the Grimoire</Button>
      <Overlay open={open} onClose={() => setOpen(false)} title="Grimoire">
        <Button>First evidence</Button>
        <Button>Second evidence</Button>
      </Overlay>
    </>
  );
}

describe("Overlay", () => {
  it("is a labelled modal dialog that takes initial focus", async () => {
    const user = userEvent.setup();
    render(<OverlayHarness />);
    await user.click(screen.getByRole("button", { name: "Open the Grimoire" }));

    const dialog = screen.getByRole("dialog", { name: "Grimoire" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    // First focusable is the close button in the header.
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  it("traps Tab and Shift+Tab inside the dialog", async () => {
    const user = userEvent.setup();
    render(<OverlayHarness />);
    await user.click(screen.getByRole("button", { name: "Open the Grimoire" }));

    const close = screen.getByRole("button", { name: "Close" });
    const last = screen.getByRole("button", { name: "Second evidence" });

    await user.tab(); // → First evidence
    await user.tab(); // → Second evidence
    expect(last).toHaveFocus();
    await user.tab(); // wraps → Close
    expect(close).toHaveFocus();
    await user.tab({ shift: true }); // wraps back → Second evidence
    expect(last).toHaveFocus();
  });

  it("restores focus to the trigger and unmounts after closing", async () => {
    const user = userEvent.setup();
    render(<OverlayHarness />);
    const trigger = screen.getByRole("button", { name: "Open the Grimoire" });
    await user.click(trigger);
    // Keyboard path: the close button has initial focus, Enter activates it.
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(trigger).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});

describe("Toggle", () => {
  it("is a switch that flips aria-checked", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [on, setOn] = useState(false);
      return <Toggle label="Calm mode" checked={on} onChange={setOn} />;
    }
    render(<Harness />);
    const toggle = screen.getByRole("switch", { name: "Calm mode" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("links its description", () => {
    render(
      <Toggle
        label="Calm mode"
        description="Replaces camera moves with fades."
        checked={false}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("switch")).toHaveAccessibleDescription(
      "Replaces camera moves with fades.",
    );
  });
});

describe("Card", () => {
  it.each(["evidence", "assumption", "character"] as const)("renders the %s variant", (variant) => {
    render(
      <Card variant={variant} title="The phone screen">
        Didi, still on the call
      </Card>,
    );
    expect(screen.getByText("The phone screen").parentElement).toHaveClass("card", variant);
  });

  it("renders the exposed state for assumption cards only", () => {
    render(
      <>
        <Card variant="assumption" title="A1" exposed />
        <Card variant="evidence" title="E1" exposed />
      </>,
    );
    expect(screen.getByText("A1").parentElement).toHaveClass("exposed");
    expect(screen.getByText("E1").parentElement).not.toHaveClass("exposed");
  });

  it("renders as a button when clickable", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Card variant="evidence" title="The sticky note" onClick={onClick} />);
    await user.click(screen.getByRole("button", { name: "The sticky note" }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("Tooltip", () => {
  it("appears on focus and describes its trigger", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Open help">
        <IconButton label="Help" icon={<HelpIcon />} />
      </Tooltip>,
    );
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    expect(tooltip).toHaveAttribute("data-visible", "false");

    await user.tab();
    expect(screen.getByRole("button", { name: "Help" })).toHaveAccessibleDescription("Open help");
    expect(tooltip).toHaveAttribute("data-visible", "true");

    await user.keyboard("{Escape}");
    expect(tooltip).toHaveAttribute("data-visible", "false");
  });
});

describe("Panel and Toast", () => {
  it("renders a panel with the requested element", () => {
    render(
      <Panel as="aside" aria-label="Inner thought">
        I should go.
      </Panel>,
    );
    expect(screen.getByRole("complementary", { name: "Inner thought" })).toHaveClass("panel");
  });

  it("announces toasts politely", () => {
    render(<Toast>Evidence collected.</Toast>);
    expect(screen.getByRole("status")).toHaveTextContent("Evidence collected.");
  });
});
