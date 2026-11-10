import { describe, expect, it } from "vitest";
import { cloneJson, makeScene } from "./__fixtures__/make-scene";
import { ICON_KEYS, MODEL_KEYS, OBJECT_ASSET_KEYS, POSES, ROOM_TEMPLATES, isKnownAsset } from "./asset-registry";
import type { Scene } from "./index";
import {
  generatedCharacterCount,
  generatedKeyCount,
  generatedTextLength,
  generatedUnknownAsset,
} from "./rules";
import { validateScene } from "./validate";

/** A valid generated scene: 2 characters, 2 key assumptions, registry keys only. */
function makeGeneratedScene(): Scene {
  const scene = makeScene({ source: "generated" });
  scene.assumptions[1]!.importance = "key";
  scene.curse.requiredAssumptionIds = ["A1", "A2"];
  // A2 needs E1 (arjun) and E3 (riya) so both key assumptions stay multi-perspective-friendly.
  scene.evidence[2]!.visibleTo = ["riya"];
  scene.assumptions[1]!.exposedBy = ["E1", "E3"];
  return scene;
}

function withCharacters(scene: Scene, count: number): Scene {
  const base = scene.characters[0]!;
  scene.characters = Array.from({ length: count }, (_, i) => ({ ...cloneJson(base), id: `c${i}` }));
  return scene;
}

function withKeyCount(scene: Scene, count: number): Scene {
  const base = scene.assumptions[0]!;
  scene.assumptions = Array.from({ length: count }, (_, i) => ({
    ...cloneJson(base),
    id: `K${i}`,
    importance: "key" as const,
  }));
  return scene;
}

describe("asset registry", () => {
  it("includes generic-room and the keys used by the test scene", () => {
    expect(ROOM_TEMPLATES).toContain("generic-room");
    expect(isKnownAsset("room", "generic-room")).toBe(true);
    expect(isKnownAsset("model", "mannequin-f-coat")).toBe(true);
    expect(isKnownAsset("pose", "walking-coat-in-hand")).toBe(true);
    expect(isKnownAsset("icon", "sticky-note")).toBe(true);
    expect(isKnownAsset("object", "jack-o-lantern")).toBe(true);
  });

  it("rejects unknown keys and keys of the wrong kind", () => {
    expect(isKnownAsset("model", "dragon")).toBe(false);
    expect(isKnownAsset("room", "mannequin-f-coat")).toBe(false);
  });

  it("uses kebab-case keys without duplicates", () => {
    for (const list of [ROOM_TEMPLATES, MODEL_KEYS, POSES, ICON_KEYS, OBJECT_ASSET_KEYS]) {
      expect(new Set(list).size).toBe(list.length);
      for (const key of list) {
        expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      }
    }
  });
});

describe("generated scenes", () => {
  it("a valid generated scene passes validateScene", () => {
    const result = validateScene(makeGeneratedScene());
    expect(result).toMatchObject({ ok: true });
  });

  describe("generated-character-count", () => {
    it.each([2, 3, 4])("accepts %i characters", (count) => {
      expect(generatedCharacterCount(withCharacters(makeGeneratedScene(), count))).toEqual([]);
    });

    it.each([1, 5])("rejects %i characters", (count) => {
      const errors = generatedCharacterCount(withCharacters(makeGeneratedScene(), count));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatchObject({ rule: "generated-character-count", path: "characters" });
    });

    it("does not apply to story scenes with 5 characters", () => {
      const scene = withCharacters(makeScene(), 5);
      expect(generatedCharacterCount(scene)).toEqual([]);
    });
  });

  describe("generated-key-count", () => {
    it.each([2, 3, 4])("accepts %i key assumptions", (count) => {
      expect(generatedKeyCount(withKeyCount(makeGeneratedScene(), count))).toEqual([]);
    });

    it.each([1, 5])("rejects %i key assumptions", (count) => {
      const errors = generatedKeyCount(withKeyCount(makeGeneratedScene(), count));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatchObject({ rule: "generated-key-count", path: "assumptions" });
    });

    it("only counts key assumptions", () => {
      const scene = withKeyCount(makeGeneratedScene(), 3);
      scene.assumptions[2]!.importance = "optional";
      scene.assumptions[1]!.importance = "bonus";
      expect(generatedKeyCount(scene)).toHaveLength(1);
    });

    it("does not apply to story scenes with one key assumption", () => {
      expect(generatedKeyCount(makeScene())).toEqual([]);
    });
  });

  describe("generated-text-length", () => {
    it("accepts 199 characters and rejects 200", () => {
      const ok = makeGeneratedScene();
      ok.title = "a".repeat(199);
      expect(generatedTextLength(ok)).toEqual([]);

      const bad = makeGeneratedScene();
      bad.title = "a".repeat(200);
      const errors = generatedTextLength(bad);
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatchObject({ rule: "generated-text-length", path: "title" });
    });

    it.each([
      ["frozenMoment", (s: Scene) => (s.frozenMoment = "x".repeat(200))],
      ["setting.description", (s: Scene) => (s.setting.description = "x".repeat(200))],
      ["characters[1].tagline", (s: Scene) => (s.characters[1]!.tagline = "x".repeat(200))],
      ["characters[0].belief.innerThought", (s: Scene) => (s.characters[0]!.belief.innerThought = "x".repeat(200))],
      ["characters[0].belief.heard[0].fragment", (s: Scene) => (s.characters[0]!.belief.heard[0]!.fragment = "x".repeat(200))],
      ["evidence[2].title", (s: Scene) => (s.evidence[2]!.title = "x".repeat(200))],
      ["evidence[0].text", (s: Scene) => (s.evidence[0]!.text = "x".repeat(200))],
      ["assumptions[0].text", (s: Scene) => (s.assumptions[0]!.text = "x".repeat(200))],
      ["assumptions[1].reflection", (s: Scene) => (s.assumptions[1]!.reflection = "x".repeat(200))],
      ["trueTimeline[1].description", (s: Scene) => (s.trueTimeline[1]!.description = "x".repeat(200))],
      ["reflection.intro", (s: Scene) => (s.reflection.intro = "x".repeat(200))],
      ["reflection.closing", (s: Scene) => (s.reflection.closing = "x".repeat(200))],
    ])("points at %s", (path, mutate) => {
      const scene = makeGeneratedScene();
      mutate(scene);
      const errors = generatedTextLength(scene);
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatchObject({ rule: "generated-text-length", path });
    });

    it("does not apply to story scenes", () => {
      const scene = makeScene();
      scene.title = "a".repeat(500);
      expect(generatedTextLength(scene)).toEqual([]);
    });
  });

  describe("generated-unknown-asset", () => {
    it.each([
      ["setting.roomTemplate", (s: Scene) => (s.setting.roomTemplate = "castle")],
      ["characters[1].modelKey", (s: Scene) => (s.characters[1]!.modelKey = "dragon")],
      ["characters[0].pose", (s: Scene) => (s.characters[0]!.pose = "flying")],
      ["objects[2].assetKey", (s: Scene) => (s.objects[2]!.assetKey = "sword")],
      ["evidence[1].iconKey", (s: Scene) => (s.evidence[1]!.iconKey = "skull")],
    ])("flags an unknown key at %s", (path, mutate) => {
      const scene = makeGeneratedScene();
      mutate(scene);
      const errors = generatedUnknownAsset(scene);
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatchObject({ rule: "generated-unknown-asset", path });
    });

    it("allows unknown assets in story scenes", () => {
      const scene = makeScene();
      scene.setting.roomTemplate = "castle";
      scene.characters[0]!.modelKey = "dragon";
      expect(generatedUnknownAsset(scene)).toEqual([]);
      expect(validateScene(scene).ok).toBe(true);
    });

    it("validateScene rejects an unknown asset in a generated scene", () => {
      const scene = makeGeneratedScene();
      scene.setting.roomTemplate = "castle";
      const result = validateScene(scene);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.map((e) => e.rule)).toEqual(["generated-unknown-asset"]);
      }
    });
  });
});

describe("story scenes skip generated limits", () => {
  it("a story scene with 5 characters still passes validateScene", () => {
    const scene = makeScene();
    const base = scene.characters[0]!;
    scene.characters = Array.from({ length: 5 }, (_, i) => ({
      ...cloneJson(base),
      id: i === 0 ? "riya" : i === 1 ? "arjun" : `extra${i}`,
    }));
    // Keep the original arjun appearance so evidence references stay valid.
    scene.characters[1] = makeScene().characters[1]!;
    expect(validateScene(scene).ok).toBe(true);
  });
});
