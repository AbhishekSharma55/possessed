// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  cubicBezier,
  distortionStrength,
  easeInOut,
  phase,
  transitionPlan,
  veilOpacity,
} from "./transition-timeline";

describe("transitionPlan", () => {
  it("dives in 1.8 s with the peak at 0.9 s", () => {
    expect(transitionPlan("dive", false)).toEqual({ durationMs: 1800, peakMs: 900 });
  });

  it("leaves in 1.2 s", () => {
    expect(transitionPlan("leave", false).durationMs).toBe(1200);
  });

  it("replaces both with a 0.6 s crossfade in calm mode, swapping at the midpoint", () => {
    expect(transitionPlan("dive", true)).toEqual({ durationMs: 600, peakMs: 300 });
    expect(transitionPlan("leave", true)).toEqual({ durationMs: 600, peakMs: 300 });
  });
});

describe("easing", () => {
  it("phase clamps to 0..1", () => {
    expect(phase(-10, 0, 100)).toBe(0);
    expect(phase(50, 0, 100)).toBe(0.5);
    expect(phase(500, 0, 100)).toBe(1);
  });

  it("cubicBezier matches linear for linear control points", () => {
    const linear = cubicBezier(0, 0, 1, 1);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) expect(linear(t)).toBeCloseTo(t, 4);
  });

  it("easeInOut starts slow, ends slow and is symmetric", () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.1)).toBeLessThan(0.1);
    expect(easeInOut(0.9)).toBeGreaterThan(0.9);
    expect(easeInOut(0.5)).toBeCloseTo(0.5, 2);
  });
});

describe("veilOpacity", () => {
  it("is clear at the start and end of every transition", () => {
    for (const kind of ["dive", "leave"] as const) {
      for (const calm of [false, true]) {
        const { durationMs } = transitionPlan(kind, calm);
        expect(veilOpacity(kind, calm, 0)).toBe(0);
        expect(veilOpacity(kind, calm, durationMs)).toBe(0);
      }
    }
  });

  it("is darkest at the peak of the dive, hiding the camera snap", () => {
    expect(veilOpacity("dive", false, 900)).toBeCloseTo(0.85);
    expect(veilOpacity("dive", false, 300)).toBe(0);
    expect(veilOpacity("dive", false, 1600)).toBe(0);
  });

  it("fades fully to void at the calm-mode midpoint", () => {
    expect(veilOpacity("dive", true, 300)).toBe(1);
  });

  it("rises once and falls once (no flashing)", () => {
    for (const [kind, calm] of [
      ["dive", false],
      ["leave", false],
      ["dive", true],
    ] as const) {
      const { durationMs } = transitionPlan(kind, calm);
      let direction = 0;
      let changes = 0;
      let previous = veilOpacity(kind, calm, 0);
      for (let t = 10; t <= durationMs; t += 10) {
        const value = veilOpacity(kind, calm, t);
        const next = Math.sign(value - previous);
        if (next !== 0 && next !== direction) {
          changes += 1;
          direction = next;
        }
        previous = value;
      }
      expect(changes, `${kind} calm=${calm}`).toBeLessThanOrEqual(2);
    }
  });
});

describe("distortionStrength", () => {
  it("peaks at the dive's 0.9 s peak and is clear before 0.6 s and after 1.5 s", () => {
    expect(distortionStrength("dive", false, 500)).toBe(0);
    expect(distortionStrength("dive", false, 900)).toBeCloseTo(1);
    expect(distortionStrength("dive", false, 1500)).toBeCloseTo(0);
  });

  it("is a weaker pulse when leaving", () => {
    expect(distortionStrength("leave", false, 480)).toBeCloseTo(0.5);
  });

  it("is always 0 in calm mode", () => {
    for (const t of [0, 300, 600]) expect(distortionStrength("dive", true, t)).toBe(0);
  });
});
