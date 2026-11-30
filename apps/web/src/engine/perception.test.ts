import { describe, expect, it } from "vitest";
import mockScene from "../../public/scenes/mock-scene.json";
import sceneOne from "../../public/scenes/scene-01-the-empty-chair.json";
import { collectEvidence } from "./evidence";
import {
  characterFacing,
  characterViewpoint,
  overheardProgress,
  resolvePerception,
} from "./perception";
import { emptyProgress, exposeAssumption } from "./progress";
import { loadScene } from "./scene-loader";

const mock = loadScene(mockScene);
const emptyChair = loadScene(sceneOne);

describe("resolvePerception", () => {
  it("places the viewpoint at the character's eyes", () => {
    const neha = mock.characters.find((c) => c.id === "neha");
    const layers = resolvePerception(mock, "neha", emptyProgress());
    expect(layers.viewpoint).toEqual({
      position: neha?.position,
      eyeHeight: neha?.belief.eyeHeight,
      lookAt: neha?.belief.lookAt,
    });
  });

  it("splits saw[] into focus and peripheral, and everything else is a blind spot", () => {
    for (const character of mock.characters) {
      const layers = resolvePerception(mock, character.id, emptyProgress());
      const high = character.belief.saw
        .filter((s) => s.attention === "high")
        .map((s) => s.objectId);
      const low = character.belief.saw.filter((s) => s.attention === "low").map((s) => s.objectId);
      expect(layers.focus).toEqual(high);
      expect(layers.peripheral).toEqual(low);
      const all = new Set([...layers.focus, ...layers.peripheral, ...layers.blindSpots]);
      expect(all).toEqual(new Set(mock.objects.map((o) => o.id)));
      for (const id of layers.blindSpots) {
        expect([...high, ...low]).not.toContain(id);
      }
    }
  });

  it("keeps hearing fragments exactly", () => {
    const neha = mock.characters.find((c) => c.id === "neha");
    const layers = resolvePerception(mock, "neha", emptyProgress());
    expect(layers.hearing).toEqual(neha?.belief.heard);
  });

  it("lists only the character's own assumptions and marks exposed ones", () => {
    const progress = exposeAssumption(emptyProgress(), "A1");
    const layers = resolvePerception(emptyChair, "maya", progress);
    const held = emptyChair.assumptions.filter((a) => a.heldBy === "maya").map((a) => a.id);
    expect(layers.assumptions.map((a) => a.id)).toEqual(held);
    expect(layers.assumptions.find((a) => a.id === "A1")?.exposed).toBe(true);
    expect(layers.assumptions.find((a) => a.id === "A2")?.exposed).toBe(false);
  });

  it("leak rule: inspectables match visibleTo for every character", () => {
    for (const scene of [mock, emptyChair]) {
      for (const character of scene.characters) {
        const layers = resolvePerception(scene, character.id, emptyProgress());
        const expected = scene.evidence
          .filter((e) => e.visibleTo.includes(character.id))
          .map((e) => e.id);
        expect(
          layers.inspectables.map((i) => i.evidenceId),
          `${scene.id} › ${character.id}`,
        ).toEqual(expected);
      }
    }
  });

  it("marks collected inspectables", () => {
    const progress = collectEvidence(emptyProgress(), "E1");
    const layers = resolvePerception(emptyChair, "arjun", progress);
    expect(layers.inspectables.find((i) => i.evidenceId === "E1")?.collected).toBe(true);
    expect(layers.inspectables.find((i) => i.evidenceId === "E6")?.collected).toBe(false);
  });

  it("throws for an unknown character", () => {
    expect(() => resolvePerception(mock, "nobody", emptyProgress())).toThrow(/nobody/);
  });
});

describe("characterFacing", () => {
  /** Unit vector the figure faces for a yaw (0 faces +Z). */
  const direction = (yaw: number) => [Math.sin(yaw), Math.cos(yaw)] as const;

  it("returns a yaw for every character", () => {
    expect(Object.keys(characterFacing(emptyChair)).sort()).toEqual(
      emptyChair.characters.map((c) => c.id).sort(),
    );
  });

  it("points each figure at its lookAt on the floor plane", () => {
    const facing = characterFacing(emptyChair);
    for (const character of emptyChair.characters) {
      const yaw = facing[character.id] ?? Number.NaN;
      const [dirX, dirZ] = direction(yaw);
      const dx = character.belief.lookAt[0] - character.position[0];
      const dz = character.belief.lookAt[2] - character.position[2];
      const length = Math.hypot(dx, dz);
      expect(dirX).toBeCloseTo(dx / length, 6);
      expect(dirZ).toBeCloseTo(dz / length, 6);
    }
  });

  it("faces Arjun away from the room, towards the kitchen wall", () => {
    // Arjun stands at z = -2.6 looking at z = -4.2, so he faces -Z (yaw ±π).
    expect(Math.abs(characterFacing(emptyChair).arjun ?? 0)).toBeCloseTo(Math.PI, 6);
  });

  it("faces +Z when lookAt is straight above the character", () => {
    const scene = loadScene(mockScene);
    const first = scene.characters[0];
    if (!first) throw new Error("mock scene has no characters");
    first.belief.lookAt = [first.position[0], 2, first.position[2]];
    expect(characterFacing(scene)[first.id]).toBe(0);
  });
});

describe("characterViewpoint", () => {
  it("matches the viewpoint in PerceptionLayers for every character", () => {
    for (const character of emptyChair.characters) {
      expect(characterViewpoint(emptyChair, character.id)).toEqual(
        resolvePerception(emptyChair, character.id, emptyProgress()).viewpoint,
      );
    }
  });

  it("throws for an unknown character", () => {
    expect(() => characterViewpoint(emptyChair, "nobody")).toThrow(/nobody/);
  });
});

describe("overheardProgress (issue #20)", () => {
  const line = () => emptyChair.overheardLines?.[0];

  it("shows nothing before anyone is possessed, and scenes without lines give an empty list", () => {
    const [progress] = overheardProgress(emptyChair, new Set());
    expect(progress?.words.every((w) => w === null)).toBe(true);
    expect(progress?.complete).toBe(false);
    expect(overheardProgress(mock, new Set(["neha"]))).toEqual([]);
  });

  it("fills in exactly the words each possessed character heard", () => {
    const [maya] = overheardProgress(emptyChair, new Set(["maya"]));
    expect(maya?.words).toEqual([null, null, "it's", "better", "if", "she", "doesn't", "come", "next", "time."]);
    const [kabir] = overheardProgress(emptyChair, new Set(["kabir"]));
    expect(kabir?.words.filter((w) => w !== null)).toEqual(["Aunty…"]);
    // Riya heard none of it (she laughed at the same moment).
    expect(overheardProgress(emptyChair, new Set(["riya"]))[0]?.heardIndexes).toEqual([]);
  });

  it("does not depend on the order of possession", () => {
    const a = overheardProgress(emptyChair, new Set(["kabir", "maya"]));
    const b = overheardProgress(emptyChair, new Set(["maya", "kabir"]));
    expect(a).toEqual(b);
  });

  it("completes the sentence once every word is heard", () => {
    const [done] = overheardProgress(emptyChair, new Set(["arjun"]));
    expect(done?.complete).toBe(true);
    expect(done?.words.join(" ")).toBe(line()?.words.join(" "));
    expect(done?.words.join(" ")).toBe("Honestly, Aunty… it's better if she doesn't come next time.");
  });

  it("leak rule: never shows a word heard only by someone not yet possessed", () => {
    const [progress] = overheardProgress(emptyChair, new Set(["maya", "riya"]));
    expect(progress?.words.slice(0, 2)).toEqual([null, null]);
  });
});
