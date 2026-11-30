// @vitest-environment node
import { describe, expect, it } from "vitest";
import sceneOneJson from "../../../public/scenes/scene-01-the-empty-chair.json";
import sceneTwoJson from "../../../public/scenes/scene-02-the-group-project.json";
import mockJson from "../../../public/scenes/mock-scene.json";
import { resolvePerception } from "../../engine/perception";
import { emptyProgress } from "../../engine/progress";
import { loadScene } from "../../engine/scene-loader";
import { eyePose } from "./camera-poses";
import {
  aimPoint,
  angleToTarget,
  clampGaze,
  directionAngles,
  easeGazeBack,
  GAZE_CONE,
  GAZE_PITCH_LIMIT,
  GAZE_YAW_LIMIT,
  gazeLimits,
  gazeLookAt,
  pickGazeTarget,
  type GazeCandidate,
} from "./gaze";

const scenes = [loadScene(sceneOneJson), loadScene(sceneTwoJson), loadScene(mockJson)];

describe("gaze maths", () => {
  const eye = [0, 1.6, 0] as const;
  const ahead = [0, 1.6, 2] as const;

  it("measures yaw and pitch, 0 yaw towards +Z", () => {
    expect(directionAngles(eye, ahead)).toEqual({ yaw: 0, pitch: 0 });
    expect(directionAngles(eye, [2, 1.6, 0]).yaw).toBeCloseTo(Math.PI / 2);
    expect(directionAngles(eye, [0, 3.6, 2]).pitch).toBeCloseTo(Math.PI / 4);
  });

  it("turns the head by the offset around the eye", () => {
    const point = gazeLookAt(eye, ahead, { yaw: Math.PI / 2, pitch: 0 });
    expect(point[0]).toBeCloseTo(2);
    expect(point[2]).toBeCloseTo(0);
    expect(gazeLookAt(eye, ahead, { yaw: 0, pitch: 0 })).toEqual([0, 1.6, 2]);
  });

  it("cannot turn past the limits", () => {
    const limits = { yaw: GAZE_YAW_LIMIT, pitch: GAZE_PITCH_LIMIT };
    expect(clampGaze({ yaw: 3, pitch: -3 }, limits)).toEqual({ yaw: GAZE_YAW_LIMIT, pitch: -GAZE_PITCH_LIMIT });
    expect(clampGaze({ yaw: 0.1, pitch: 0.1 }, limits)).toEqual({ yaw: 0.1, pitch: 0.1 });
  });

  it("uses the default ±50° / ±25° cone when every clue is already inside it", () => {
    expect(gazeLimits(eye, ahead, [[0.2, 1.5, 2]])).toEqual({ yaw: GAZE_YAW_LIMIT, pitch: GAZE_PITCH_LIMIT });
  });

  it("picks only a clue near the centre of the view, the nearest one first", () => {
    const candidates: GazeCandidate[] = [
      { objectId: "near-centre", point: [0.1, 1.6, 2] },
      { objectId: "dead-centre", point: [0, 1.6, 3] },
      { objectId: "off-to-the-side", point: [2, 1.6, 2] },
    ];
    expect(pickGazeTarget(eye, ahead, candidates)).toBe("dead-centre");
    expect(pickGazeTarget(eye, ahead, [candidates[2]!])).toBeNull();
  });

  it("eases back towards the character's own gaze and settles at zero", () => {
    let offset = { yaw: 0.6, pitch: -0.3 };
    offset = easeGazeBack(offset, 0.1);
    expect(Math.abs(offset.yaw)).toBeLessThan(0.6);
    for (let i = 0; i < 200; i += 1) offset = easeGazeBack(offset, 0.1);
    expect(offset).toEqual({ yaw: 0, pitch: 0 });
  });

  it("aims at the middle of floor-standing objects", () => {
    expect(aimPoint("kitchen-doorway", [-2, 0, -3])[1]).toBeCloseTo(1.1);
    expect(aimPoint("phone", [0, 0.8, 0])[1]).toBeCloseTo(0.83);
  });
});

describe("every clue can be looked at (no fail state)", () => {
  it.each(scenes.flatMap((scene) => scene.characters.map((c) => [scene.id, c.id, scene] as const)))(
    "%s / %s: each inspectable can be brought into the centre of the view",
    (_sceneId, characterId, scene) => {
      const layers = resolvePerception(scene, characterId, emptyProgress());
      const pose = eyePose(layers.viewpoint);
      const points = layers.inspectables.map((item) => {
        const object = scene.objects.find((o) => o.id === item.objectId)!;
        return aimPoint(object.assetKey, object.position);
      });
      const limits = gazeLimits(pose.position, pose.lookAt, points);
      for (const point of points) {
        const want = directionAngles(pose.position, point);
        const base = directionAngles(pose.position, pose.lookAt);
        let dyaw = want.yaw - base.yaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw <= -Math.PI) dyaw += Math.PI * 2;
        const offset = clampGaze({ yaw: dyaw, pitch: want.pitch - base.pitch }, limits);
        const look = gazeLookAt(pose.position, pose.lookAt, offset);
        expect(angleToTarget(pose.position, look, point)).toBeLessThan(GAZE_CONE);
      }
    },
  );

  it("leak rule: the gaze candidates come only from PerceptionLayers.inspectables", () => {
    for (const scene of scenes) {
      for (const character of scene.characters) {
        const layers = resolvePerception(scene, character.id, emptyProgress());
        for (const item of layers.inspectables) {
          const evidence = scene.evidence.find((e) => e.id === item.evidenceId);
          expect(evidence?.visibleTo).toContain(character.id);
        }
      }
    }
  });
});
