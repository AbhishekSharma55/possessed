import { describe, expect, it } from "vitest";
import invalidScene from "../../../../packages/scene-schema/src/__fixtures__/invalid/ref-missing.json";
import mockScene from "../../public/scenes/mock-scene.json";
import { SceneLoadError, loadScene } from "./scene-loader";

describe("loadScene", () => {
  it("returns the typed scene for mock-scene.json", () => {
    const scene = loadScene(mockScene);
    expect(scene.id).toBe("mock-the-borrowed-umbrella");
    expect(scene.characters.length).toBeGreaterThanOrEqual(2);
  });

  it("throws SceneLoadError with rule IDs in the message for an invalid scene", () => {
    expect(() => loadScene(invalidScene)).toThrow(SceneLoadError);
    try {
      loadScene(invalidScene);
    } catch (error) {
      expect(error).toBeInstanceOf(SceneLoadError);
      const loadError = error as SceneLoadError;
      expect(loadError.message).toContain("ref-missing");
      expect(loadError.errors.some((e) => e.rule === "ref-missing")).toBe(true);
    }
  });

  it("throws SceneLoadError for input that is not an object", () => {
    expect(() => loadScene(null)).toThrow(SceneLoadError);
  });
});
