// @vitest-environment node
import { describe, expect, it } from "vitest";
import sceneOneJson from "../../../public/scenes/scene-01-the-empty-chair.json";
import sceneTwoJson from "../../../public/scenes/scene-02-the-group-project.json";
import { loadScene } from "../../engine/scene-loader";
import {
  ghostCameraPose,
  ghostOrbit,
  MAX_PROP_LIGHTS,
  objectYaw,
  propLights,
  roomBounds,
} from "./stage-layout";

const sceneOne = loadScene(sceneOneJson);
const sceneTwo = loadScene(sceneTwoJson);

function yawOf(scene: typeof sceneOne, objectId: string): number {
  const object = scene.objects.find((o) => o.id === objectId);
  if (!object) throw new Error(`missing object ${objectId}`);
  return objectYaw(object, scene);
}

describe("objectYaw", () => {
  it("turns wall props into the room", () => {
    expect(yawOf(sceneOne, "front_door")).toBeCloseTo(-Math.PI / 2); // right wall, faces -X
    expect(yawOf(sceneOne, "kitchen_doorway")).toBe(0); // back wall, faces +Z
    expect(yawOf(sceneOne, "wall_clock")).toBe(0);
    expect(yawOf(sceneOne, "sofa")).toBeCloseTo(Math.PI); // near the open side, faces -Z
    expect(yawOf(sceneOne, "shelf")).toBeCloseTo(-Math.PI / 2);
  });

  it("turns chairs towards the nearest table", () => {
    // The empty chair (x 1) sits right of the table (x 0), so it faces -X.
    const yaw = yawOf(sceneOne, "empty_chair");
    expect(Math.sin(yaw)).toBeLessThan(-0.9);
  });

  it("leaves other props facing +Z", () => {
    expect(yawOf(sceneOne, "dinner_table")).toBe(0);
    expect(yawOf(sceneTwo, "dev_laptop")).toBe(0);
  });
});

describe("room bounds and camera", () => {
  it("keeps every Scene 1 and Scene 2 object inside its room", () => {
    for (const scene of [sceneOne, sceneTwo]) {
      const { halfWidth, halfDepth } = roomBounds(scene.setting.roomTemplate);
      for (const object of scene.objects) {
        expect(Math.abs(object.position[0]), object.id).toBeLessThanOrEqual(halfWidth);
        expect(Math.abs(object.position[2]), object.id).toBeLessThanOrEqual(halfDepth);
      }
    }
  });

  it("falls back to a default size for an unknown template", () => {
    expect(roomBounds("castle")).toEqual({ halfWidth: 3.5, halfDepth: 3 });
  });

  it.each(["apartment-living", "classroom", "generic-room"])(
    "starts the ghost camera inside the %s, under the ceiling, looking down into it",
    (template) => {
      const pose = ghostCameraPose(template);
      const { halfWidth, halfDepth } = roomBounds(template);
      expect(Math.abs(pose.position[0])).toBeLessThan(halfWidth);
      expect(Math.abs(pose.position[2])).toBeLessThan(halfDepth);
      expect(pose.position[1]).toBeLessThan(3.1);
      expect(pose.position[1]).toBeGreaterThan(pose.lookAt[1]);
    },
  );

  it.each(["apartment-living", "classroom", "generic-room"])(
    "keeps every reachable orbit position inside the %s",
    (template) => {
      const orbit = ghostOrbit(template);
      const { halfWidth, halfDepth } = roomBounds(template);
      expect(orbit.minAzimuthAngle).toBe(Number.NEGATIVE_INFINITY);
      expect(orbit.maxAzimuthAngle).toBe(Number.POSITIVE_INFINITY);
      for (const polar of [orbit.minPolarAngle, orbit.maxPolarAngle]) {
        // A full turn: every direction, including facing the front wall.
        for (let step = 0; step < 16; step += 1) {
          const azimuth = (step / 16) * Math.PI * 2;
          const d = orbit.maxDistance;
          const x = orbit.target[0] + d * Math.sin(polar) * Math.sin(azimuth);
          const y = orbit.target[1] + d * Math.cos(polar);
          const z = orbit.target[2] + d * Math.sin(polar) * Math.cos(azimuth);
          expect(Math.abs(x)).toBeLessThan(halfWidth);
          expect(Math.abs(z)).toBeLessThan(halfDepth);
          expect(y).toBeLessThan(3.1);
        }
      }
    },
  );
});

describe("propLights", () => {
  it("lights the candle and the jack-o'-lantern in Scene 1, within the cap", () => {
    const lights = propLights(sceneOne);
    expect(lights.map((l) => l.objectId).sort()).toEqual(["jack_o_lantern", "table_candle"]);
    expect(lights.length).toBeLessThanOrEqual(MAX_PROP_LIGHTS);
  });
});
