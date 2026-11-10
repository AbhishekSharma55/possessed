import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MuteIcon } from "../icons";
import { Button } from "./Button";
import { Heading } from "./Heading";
import { IconButton } from "./IconButton";
import { Kbd } from "./Kbd";
import { Text } from "./Text";
import { VisuallyHidden } from "./VisuallyHidden";

describe("Button", () => {
  it.each(["primary", "secondary", "ghost", "danger"] as const)(
    "applies the %s variant class",
    (variant) => {
      render(<Button variant={variant}>Possess</Button>);
      expect(screen.getByRole("button", { name: "Possess" })).toHaveClass("button", variant);
    },
  );

  it("defaults to secondary, md and type=button", () => {
    render(<Button>Leave body</Button>);
    const button = screen.getByRole("button", { name: "Leave body" });
    expect(button).toHaveClass("secondary", "md");
    expect(button).toHaveAttribute("type", "button");
  });

  it("applies the lg size class", () => {
    render(<Button size="lg">Begin</Button>);
    expect(screen.getByRole("button", { name: "Begin" })).toHaveClass("lg");
  });

  it("activates with Enter and Space", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Inspect</Button>);
    const button = screen.getByRole("button", { name: "Inspect" });

    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("does not fire onClick when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Challenge
      </Button>,
    );
    await user.click(screen.getByRole("button", { name: "Challenge" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("IconButton", () => {
  it("exposes its label as the accessible name and hides the icon", () => {
    render(<IconButton label="Mute sound" icon={<MuteIcon />} />);
    const button = screen.getByRole("button", { name: "Mute sound" });
    expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("reflects the pressed state for toggles", () => {
    render(<IconButton label="Mute sound" icon={<MuteIcon />} pressed />);
    expect(screen.getByRole("button", { name: "Mute sound" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

describe("Text, Heading, Kbd, VisuallyHidden", () => {
  it("renders text with tone and size classes", () => {
    render(
      <Text tone="muted" size="sm">
        A hint
      </Text>,
    );
    expect(screen.getByText("A hint")).toHaveClass("muted", "sm");
  });

  it("renders the requested heading level and the title variant", () => {
    render(
      <Heading level={1} variant="title">
        POSSESSED
      </Heading>,
    );
    const heading = screen.getByRole("heading", { level: 1, name: "POSSESSED" });
    expect(heading).toHaveClass("title", "level1");
  });

  it("renders a kbd element", () => {
    render(<Kbd>Esc</Kbd>);
    expect(screen.getByText("Esc").tagName).toBe("KBD");
  });

  it("keeps visually hidden text in the accessibility tree", () => {
    render(
      <button>
        <VisuallyHidden>Open the Grimoire</VisuallyHidden>
      </button>,
    );
    expect(screen.getByRole("button", { name: "Open the Grimoire" })).toBeInTheDocument();
  });
});
