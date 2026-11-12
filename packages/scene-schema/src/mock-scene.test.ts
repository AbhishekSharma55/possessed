// Proves the mock scene handed to Person A is valid and has the shape they rely on.
import { describe, expect, it } from "vitest";
import mockScene from "./__fixtures__/mock-scene.json";
import { validateScene } from "./index";

describe("mock-scene.json", () => {
  it("validates with zero errors", () => {
    const result = validateScene(mockScene);
    expect(result.ok).toBe(true);
  });

  it("has 2 characters inside a 6 m x 6 m room at floor level", () => {
    expect(mockScene.characters).toHaveLength(2);
    for (const character of mockScene.characters) {
      const [x = Infinity, y = Infinity, z = Infinity] = character.position;
      expect(Math.abs(x)).toBeLessThanOrEqual(3);
      expect(Math.abs(z)).toBeLessThanOrEqual(3);
      expect(y).toBe(0);
    }
  });

  it("has 4-5 objects including a sound source", () => {
    expect(mockScene.objects.length).toBeGreaterThanOrEqual(4);
    expect(mockScene.objects.length).toBeLessThanOrEqual(5);
    expect(mockScene.objects.some((o) => o.kind === "sound-source")).toBe(true);
  });

  it("splits evidence: one for each character and one for both", () => {
    const byId = Object.fromEntries(mockScene.evidence.map((e) => [e.id, e.visibleTo]));
    expect(byId["E1"]).toEqual(["neha"]);
    expect(byId["E2"]).toEqual(["dev"]);
    expect(byId["E3"]).toEqual(["neha", "dev"]);
  });

  it("needs both characters to solve the key assumption", () => {
    const key = mockScene.assumptions.find((a) => a.importance === "key");
    expect(key?.exposedBy).toEqual(["E1", "E2"]);
    expect(mockScene.curse.requiredAssumptionIds).toEqual([key?.id]);
  });

  it("gives each character a muffled-or-clear heard entry and a non-neutral emotion", () => {
    for (const character of mockScene.characters) {
      expect(character.belief.emotion).not.toBe("neutral");
      expect(character.belief.heard.length).toBeGreaterThanOrEqual(1);
    }
    const muffled = mockScene.characters
      .flatMap((c) => c.belief.heard)
      .find((h) => h.clarity === "muffled");
    expect(muffled && "fragment" in muffled).toBe(true);
  });
});
