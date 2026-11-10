import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders without crashing and starts on the title mode", () => {
    const { container } = render(<App />);
    expect(container.querySelector('[data-mode="title"]')).toBeInTheDocument();
  });
});
