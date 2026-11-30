// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import {
  belowBudget,
  consumeShadowRefresh,
  getQualityTier,
  lowerQuality,
  refreshShadows,
  setQualityTier,
} from "./quality";

afterEach(() => setQualityTier(2));

describe("adaptive quality", () => {
  it("starts at full quality and steps down one tier at a time, never below 0", () => {
    expect(getQualityTier()).toBe(2);
    expect(lowerQuality()).toBe(1);
    expect(lowerQuality()).toBe(0);
    expect(lowerQuality()).toBe(0);
  });

  it("flags a window under the frame-rate budget", () => {
    expect(belowBudget(100, 2500)).toBe(true); // 40 fps
    expect(belowBudget(150, 2500)).toBe(false); // 60 fps
    expect(belowBudget(10, 0)).toBe(false);
  });

  it("redraws the static shadow map only for the requested frames", () => {
    refreshShadows(2);
    expect(consumeShadowRefresh()).toBe(true);
    expect(consumeShadowRefresh()).toBe(true);
    expect(consumeShadowRefresh()).toBe(false);
  });
});
