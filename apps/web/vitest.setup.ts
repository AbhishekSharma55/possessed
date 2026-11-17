import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom has no WebGL and logs "Not implemented" for getContext. Returning null
// makes <SceneCanvas> take its no-WebGL fallback path quietly in tests.
// Guarded because some tests run in the plain Node environment.
if (typeof HTMLCanvasElement !== "undefined") {
  HTMLCanvasElement.prototype.getContext = (() =>
    null) as typeof HTMLCanvasElement.prototype.getContext;
}

afterEach(() => {
  cleanup();
});
