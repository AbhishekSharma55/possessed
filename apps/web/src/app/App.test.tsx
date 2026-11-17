import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { resetGameStore, useGameStore } from "@/state/store";
import { startMockScene } from "../test-utils";
import { App } from "./App";

beforeEach(() => {
  resetGameStore();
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

  it("follows the store's mode", () => {
    const { container } = render(<App />);
    act(() => {
      startMockScene();
    });
    expect(container.querySelector('[data-mode="ghost"]')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Open the Grimoire/ })).toBeInTheDocument();
    act(() => {
      useGameStore.getState().setMode("grimoire");
    });
    expect(screen.getByRole("dialog", { name: "Grimoire" })).toBeInTheDocument();
  });
});
