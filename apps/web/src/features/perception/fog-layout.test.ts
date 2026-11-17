// @vitest-environment node
import { describe, expect, it } from "vitest";
import sceneOneJson from "../../../public/scenes/scene-01-the-empty-chair.json";
import { resolvePerception } from "../../engine/perception";
import { emptyProgress } from "../../engine/progress";
import { loadScene } from "../../engine/scene-loader";
import { mistPuffs, puffCount } from "./fog-layout";

const sceneOne = loadScene(sceneOneJson);

describe("mistPuffs", () => {
  it("covers every blind-spot object and nothing the character noticed", () => {
    for (const character of sceneOne.characters) {
      const layers = resolvePerception(sceneOne, character.id, emptyProgress());
      const puffs = mistPuffs(sceneOne.objects, layers.blindSpots);
      const covered = new Set(puffs.map((p) => p.objectId));
      expect([...covered].sort()).toEqual([...layers.blindSpots].sort());
      for (const seen of [...layers.focus, ...layers.peripheral])
        expect(covered.has(seen)).toBe(false);
    }
  });

  it("keeps puffs near their object", () => {
    const layers = resolvePerception(sceneOne, "maya", emptyProgress());
    for (const puff of mistPuffs(sceneOne.objects, layers.blindSpots)) {
      const object = sceneOne.objects.find((o) => o.id === puff.objectId);
      const dx = puff.position[0] - (object?.position[0] ?? 0);
      const dz = puff.position[2] - (object?.position[2] ?? 0);
      expect(Math.hypot(dx, dz)).toBeLessThan(1.2);
    }
  });

  it("is deterministic for the same input", () => {
    const blind = resolvePerception(sceneOne, "arjun", emptyProgress()).blindSpots;
    expect(mistPuffs(sceneOne.objects, blind)).toEqual(mistPuffs(sceneOne.objects, blind));
  });

  it("returns nothing when there are no blind spots", () => {
    expect(mistPuffs(sceneOne.objects, [])).toEqual([]);
  });

  it("scales the puff count with object size, within 4..12", () => {
    expect(puffCount(0.1, 0.1)).toBe(4);
    expect(puffCount(1, 2.2)).toBe(12);
  });
});
