import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SceneCanvas, SceneContent } from "./SceneCanvas";

describe("SceneCanvas", () => {
  it("renders the DOM children and the fallback when WebGL is unavailable", () => {
    // vitest.setup.ts makes getContext return null, like a browser without WebGL.
    render(
      <SceneCanvas fallback={<p>3D is unavailable.</p>}>
        <p>Screen</p>
      </SceneCanvas>,
    );
    expect(screen.getByText("Screen")).toBeInTheDocument();
    expect(screen.getByTestId("scene-canvas")).toHaveTextContent("3D is unavailable.");
  });

  it("accepts SceneContent from anywhere inside it", () => {
    render(
      <SceneCanvas>
        <div>
          <SceneContent>
            <mesh />
          </SceneContent>
        </div>
      </SceneCanvas>,
    );
    expect(screen.getByTestId("scene-canvas")).toBeInTheDocument();
  });

  it("throws a clear error for SceneContent outside SceneCanvas", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() =>
      render(
        <SceneContent>
          <mesh />
        </SceneContent>,
      ),
    ).toThrow(/SceneCanvas/);
    spy.mockRestore();
  });
});
