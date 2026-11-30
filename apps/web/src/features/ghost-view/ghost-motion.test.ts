// @vitest-environment node
import { describe, expect, it } from "vitest";
import sceneOneJson from "../../../public/scenes/scene-01-the-empty-chair.json";
import sceneTwoJson from "../../../public/scenes/scene-02-the-group-project.json";
import { loadScene } from "../../engine/scene-loader";
import {
  approachTarget,
  behindCharacter,
  GHOST_HEIGHT,
  GHOST_SPEED,
  ghostObstacles,
  ghostStart,
  stepGhost,
  WALL_MARGIN,
  type GhostState,
} from "./ghost-motion";
import {
  clearControls,
  controlAxes,
  pressControl,
  releaseControl,
  resetControls,
} from "./controls";
import { roomBounds } from "./stage-layout";

const sceneOne = loadScene(sceneOneJson);
const sceneTwo = loadScene(sceneTwoJson);
const context = (calm = false) => ({
  roomTemplate: sceneOne.setting.roomTemplate,
  obstacles: ghostObstacles(sceneOne),
  calm,
});
const still = { yaw: 0, pitch: 0 };

function run(state: GhostState, input: { x: number; y: number }, seconds: number, calm = false) {
  let s = state;
  for (let t = 0; t < seconds; t += 0.05) s = stepGhost(s, input, still, 0.05, context(calm));
  return s;
}

describe("ghost drift", () => {
  it("starts inside the room at ghost height, clear of every obstacle", () => {
    for (const scene of [sceneOne, sceneTwo]) {
      const start = ghostStart(scene);
      const { halfWidth, halfDepth } = roomBounds(scene.setting.roomTemplate);
      expect(start.position[1]).toBe(GHOST_HEIGHT);
      expect(Math.abs(start.position[0])).toBeLessThanOrEqual(halfWidth - WALL_MARGIN + 1e-9);
      expect(Math.abs(start.position[2])).toBeLessThanOrEqual(halfDepth - WALL_MARGIN + 1e-9);
    }
  });

  it("drifts forward along the heading at about 1 m/s", () => {
    const state: GhostState = { position: [0, GHOST_HEIGHT, 2.2], heading: Math.PI, pitch: 0, velocity: [0, 0] };
    const after = stepGhost(state, { x: 0, y: 1 }, still, 0.1, context(true));
    expect(after.position[2]).toBeCloseTo(2.2 - GHOST_SPEED * 0.1);
  });

  it("eases into motion outside calm mode, and stops instantly in calm mode", () => {
    const state: GhostState = { position: [2.5, GHOST_HEIGHT, 2], heading: 0, pitch: 0, velocity: [0, 0] };
    const eased = stepGhost(state, { x: 0, y: -1 }, still, 0.05, context(false));
    expect(Math.abs(eased.velocity[1])).toBeLessThan(GHOST_SPEED);
    const moving = { ...state, velocity: [0, -1] as const };
    expect(stepGhost(moving, { x: 0, y: 0 }, still, 0.05, context(true)).velocity).toEqual([0, 0]);
    expect(Math.abs(stepGhost(moving, { x: 0, y: 0 }, still, 0.05, context(false)).velocity[1])).toBeGreaterThan(0);
  });

  it("never leaves the room, however long a key is held", () => {
    const { halfWidth, halfDepth } = roomBounds(sceneOne.setting.roomTemplate);
    for (const heading of [0, Math.PI / 2, Math.PI, -Math.PI / 2, 0.7]) {
      const end = run({ ...ghostStart(sceneOne), heading }, { x: 0, y: 1 }, 15);
      expect(Math.abs(end.position[0])).toBeLessThanOrEqual(halfWidth - WALL_MARGIN + 1e-9);
      expect(Math.abs(end.position[2])).toBeLessThanOrEqual(halfDepth - WALL_MARGIN + 1e-9);
    }
  });

  it("does not pass through figures or the dinner table", () => {
    // Aim straight at the table from in front of it.
    const end = run({ position: [0, GHOST_HEIGHT, 2], heading: Math.PI, pitch: 0, velocity: [0, 0] }, { x: 0, y: 1 }, 6);
    for (const o of ghostObstacles(sceneOne)) {
      expect(Math.hypot(end.position[0] - o.x, end.position[2] - o.z)).toBeGreaterThanOrEqual(o.radius - 1e-6);
    }
  });

  it("turns with a drag and keeps pitch within limits", () => {
    const s = stepGhost(ghostStart(sceneOne), { x: 0, y: 0 }, { yaw: 0.5, pitch: 5 }, 0.016, context());
    expect(s.heading).toBeCloseTo(ghostStart(sceneOne).heading + 0.5);
    expect(s.pitch).toBeLessThan(1);
  });
});

describe("possess by approach", () => {
  it("highlights a character the ghost is close to and facing, and nobody behind it", () => {
    const maya = sceneOne.characters.find((c) => c.id === "maya")!;
    const facing: GhostState = {
      position: [maya.position[0], GHOST_HEIGHT, maya.position[2] + 1.1],
      heading: Math.PI,
      pitch: 0,
      velocity: [0, 0],
    };
    expect(approachTarget(facing, sceneOne)).toBe("maya");
    expect(approachTarget({ ...facing, heading: 0 }, sceneOne)).toBeNull();
    // 2 m away is too far: you have to drift up to someone.
    expect(approachTarget({ ...facing, position: [maya.position[0], GHOST_HEIGHT, 2.9] }, sceneOne)).toBeNull();
  });

  it("leaving a body puts the ghost a step behind that character, facing their way", () => {
    for (const character of sceneOne.characters) {
      const behind = behindCharacter(sceneOne, character.id);
      const distance = Math.hypot(behind.position[0] - character.position[0], behind.position[2] - character.position[2]);
      expect(distance).toBeGreaterThan(0.3);
      expect(distance).toBeLessThan(2);
      expect(behind.position[1]).toBe(GHOST_HEIGHT);
    }
  });
});

describe("controls", () => {
  it("combines held keys into axes, and forgets them on release or blur", () => {
    resetControls();
    expect(pressControl("w")).toBe(true);
    expect(pressControl("ArrowRight")).toBe(true);
    expect(pressControl("g")).toBe(false);
    expect(controlAxes()).toEqual({ x: 1, y: 1 });
    releaseControl("W");
    expect(controlAxes()).toEqual({ x: 1, y: 0 });
    clearControls();
    expect(controlAxes()).toEqual({ x: 0, y: 0 });
  });
});
