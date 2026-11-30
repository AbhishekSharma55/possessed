import { describe, expect, it } from "vitest";
import { makeScene } from "./__fixtures__/make-scene";
import { SCHEMA_VERSION, formatErrors, validateScene } from "./validate";

describe("validateScene", () => {
  it("returns ok with the typed scene for a valid scene", () => {
    const result = validateScene(makeScene());
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.scene.id).toBe("the-test-room");
    }
  });

  it("rejects a wrong schema version with a clear message", () => {
    const result = validateScene({ ...makeScene(), schemaVersion: "0.9.0" });
    expect(result).toEqual({
      ok: false,
      errors: [
        { rule: "schema-version", path: "schemaVersion", message: "expected 1.0.0 or 1.1.0, got 0.9.0" },
      ],
    });
    expect(SCHEMA_VERSION).toBe("1.1.0");
  });

  it("accepts 1.0.0 and 1.1.0 scenes (1.1.0 only added an optional field)", () => {
    expect(validateScene({ ...makeScene(), schemaVersion: "1.0.0" }).ok).toBe(true);
    expect(validateScene({ ...makeScene(), schemaVersion: "1.1.0" }).ok).toBe(true);
  });

  it("reports a missing version as a structure error", () => {
    const rest: Record<string, unknown> = { ...makeScene() };
    delete rest["schemaVersion"];
    const result = validateScene(rest);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual(expect.objectContaining({ rule: "structure", path: "schemaVersion" }));
    }
  });

  it("rejects non-object input as structure", () => {
    const result = validateScene(null);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]?.rule).toBe("structure");
    }
  });

  it("formats Zod paths like characters[1].belief.emotion", () => {
    const scene = makeScene() as unknown as { characters: { belief: { emotion: string } }[] };
    scene.characters[1]!.belief.emotion = "furious";
    const result = validateScene(scene);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.map((e) => e.path)).toContain("characters[1].belief.emotion");
      expect(result.errors.every((e) => e.rule === "structure")).toBe(true);
    }
  });

  it("returns several errors together", () => {
    const scene = makeScene();
    scene.title = "";
    scene.frozenMoment = "";
    const result = validateScene(scene);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const paths = result.errors.map((e) => e.path);
      expect(paths).toContain("title");
      expect(paths).toContain("frozenMoment");
    }
  });

  it("returns several semantic errors together", () => {
    const scene = makeScene();
    scene.characters[1]!.id = "riya";
    scene.objects[1]!.id = "door";
    const result = validateScene(scene);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.filter((e) => e.rule === "duplicate-id").length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("duplicate-id rule", () => {
  it("flags a duplicate character id", () => {
    const scene = makeScene();
    scene.characters[1]!.id = "riya";
    const result = validateScene(scene);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual({
        rule: "duplicate-id",
        path: "characters[1].id",
        message: 'character id "riya" is used more than once',
      });
    }
  });

  it("flags a duplicate object id", () => {
    const scene = makeScene();
    scene.objects[2]!.id = "door";
    const result = validateScene(scene);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual(
        expect.objectContaining({ rule: "duplicate-id", path: "objects[2].id" }),
      );
    }
  });

  it("flags a duplicate evidence id", () => {
    const scene = makeScene();
    scene.evidence[1]!.id = "E1";
    const result = validateScene(scene);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual(
        expect.objectContaining({ rule: "duplicate-id", path: "evidence[1].id" }),
      );
    }
  });

  it("flags a duplicate assumption id", () => {
    const scene = makeScene();
    scene.assumptions[1]!.id = "A1";
    const result = validateScene(scene);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual(
        expect.objectContaining({ rule: "duplicate-id", path: "assumptions[1].id" }),
      );
    }
  });

  it("allows the same id across different collections", () => {
    const scene = makeScene();
    scene.objects.push({ id: "riya", label: "Coat", assetKey: "coat", position: [0, 0, 0], kind: "prop" });
    expect(validateScene(scene).ok).toBe(true);
  });
});

describe("formatErrors", () => {
  it("prints one line per error", () => {
    const text = formatErrors([
      { rule: "ref-missing", path: "evidence[0].objectId", message: 'object "x" does not exist' },
      { rule: "structure", path: "", message: "Required" },
    ]);
    expect(text.split("\n")).toEqual([
      '[ref-missing] evidence[0].objectId: object "x" does not exist',
      "[structure] (root): Required",
    ]);
  });
});
