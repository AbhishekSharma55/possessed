import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./App";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("App", () => {
  it("renders without crashing and starts on the title mode", () => {
    const { container } = render(<App />);
    expect(container.querySelector('[data-mode="title"]')).toBeInTheDocument();
    expect(screen.getByRole("main", { name: "Title" })).toBeInTheDocument();
  });

  it("mounts the HUD once", () => {
    render(<App />);
    expect(screen.getAllByTestId("hud")).toHaveLength(1);
  });

  it("picks the screen from ?mode= in dev (TODO(S8) stub)", () => {
    window.history.replaceState(null, "", "/?mode=ghost");
    const { container } = render(<App />);
    expect(container.querySelector('[data-mode="ghost"]')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Grimoire/ })).toBeInTheDocument();
  });
});
