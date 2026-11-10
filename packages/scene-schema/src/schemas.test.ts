import { describe, expect, it } from "vitest";
import { cloneJson, makeScene } from "./__fixtures__/make-scene";
import { SceneSchema } from "./schemas";

function parse(input: unknown) {
  return SceneSchema.safeParse(input);
}

describe("SceneSchema", () => {
  it("accepts a minimal valid scene", () => {
    expect(parse(makeScene()).success).toBe(true);
  });

  it("rejects an unknown emotion", () => {
    const scene = makeScene();
    (scene.characters[0]!.belief as { emotion: string }).emotion = "furious";
    expect(parse(scene).success).toBe(false);
  });

  it("rejects a character without belief", () => {
    const scene = makeScene() as unknown as { characters: Record<string, unknown>[] };
    delete scene.characters[0]!.belief;
    expect(parse(scene).success).toBe(false);
  });

  it("rejects an unknown extra field", () => {
    const scene = { ...makeScene(), sneaky: true };
    expect(parse(scene).success).toBe(false);
  });

  it("rejects an unknown extra field nested in a character", () => {
    const scene = makeScene() as unknown as { characters: Record<string, unknown>[] };
    scene.characters[0]!.age = 30;
    expect(parse(scene).success).toBe(false);
  });

  it("rejects 1 character", () => {
    const scene = makeScene();
    scene.characters = scene.characters.slice(0, 1);
    expect(parse(scene).success).toBe(false);
  });

  it("accepts 5 characters and rejects 6", () => {
    const scene = makeScene();
    const base = scene.characters[0]!;
    const make = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ ...cloneJson(base), id: `c${i}` }));
    expect(parse({ ...scene, characters: make(5) }).success).toBe(true);
    expect(parse({ ...scene, characters: make(6) }).success).toBe(false);
  });

  it("rejects a position with 2 numbers", () => {
    const scene = makeScene() as unknown as { characters: { position: unknown }[] };
    scene.characters[0]!.position = [0, 1];
    expect(parse(scene).success).toBe(false);
  });

  it("rejects a non-finite position value", () => {
    const scene = makeScene();
    scene.characters[0]!.position = [Number.POSITIVE_INFINITY, 0, 0];
    expect(parse(scene).success).toBe(false);
  });

  it("accepts heard[] without fragment", () => {
    const scene = makeScene();
    expect(scene.characters[1]!.belief.heard[0]!.fragment).toBeUndefined();
    expect(parse(scene).success).toBe(true);
  });

  it("rejects an empty or whitespace-only string", () => {
    const scene = makeScene();
    scene.title = "   ";
    expect(parse(scene).success).toBe(false);
  });

  it("rejects a non-slug scene id", () => {
    const scene = makeScene({ id: "The Test Room" });
    expect(parse(scene).success).toBe(false);
  });

  it("rejects a non-positive eyeHeight", () => {
    const scene = makeScene();
    scene.characters[0]!.belief.eyeHeight = 0;
    expect(parse(scene).success).toBe(false);
  });

  it("rejects an assumption with empty exposedBy", () => {
    const scene = makeScene();
    scene.assumptions[0]!.exposedBy = [];
    expect(parse(scene).success).toBe(false);
  });

  it("rejects an empty trueTimeline and empty requiredAssumptionIds", () => {
    expect(parse(makeScene({ trueTimeline: [] })).success).toBe(false);
    expect(parse(makeScene({ curse: { requiredAssumptionIds: [] } })).success).toBe(false);
  });

  it("rejects an invalid source or kind", () => {
    const scene = makeScene() as unknown as { source: string };
    scene.source = "imported";
    expect(parse(scene).success).toBe(false);
    const other = makeScene() as unknown as { objects: { kind: string }[] };
    other.objects[0]!.kind = "creature";
    expect(parse(other).success).toBe(false);
  });
});
