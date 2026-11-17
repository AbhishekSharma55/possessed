// @vitest-environment node
import { describe, expect, it } from "vitest";
import { MIN_FPS, tooSlow } from "./use-focus-quality";

describe("tooSlow", () => {
  it("flags windows under the frame-rate budget", () => {
    expect(MIN_FPS).toBe(50);
    expect(tooSlow(94, 2000)).toBe(true); // 47 fps (Intel UHD 630 with depth of field)
    expect(tooSlow(100, 2000)).toBe(false); // exactly 50 fps
    expect(tooSlow(224, 2000)).toBe(false); // 112 fps
  });
});
