// Where the camera should be: on the timeline rail, at the possessed character's eyes, or free.
import type { Scene, Vec3 } from "@possessed/scene-schema";
import type { CameraTarget } from "@/world/core";
import type { PerceptionLayers } from "@possessed/scene-schema";

/** A neutral viewpoint looking at an object from in front and above. */
function railShot(scene: Scene, objectId: string | undefined): CameraTarget | null {
  const object = scene.objects.find((o) => o.id === objectId);
  if (object === undefined) return null;
  const [x, y, z] = object.position;
  const lookAt: Vec3 = [x, Math.max(y, 0.8), z];
  return { position: [x * 0.6, 2.4, z + 3.4], lookAt };
}

export function cameraTarget(
  scene: Scene | null,
  layers: PerceptionLayers | null,
  timelineStep: number | null,
): CameraTarget | null {
  if (scene === null) return null;
  if (timelineStep !== null) {
    return railShot(scene, scene.trueTimeline[timelineStep]?.cameraHint);
  }
  if (layers !== null) {
    const [x, , z] = layers.viewpoint.position;
    const eye: Vec3 = [x, layers.viewpoint.eyeHeight, z];
    return { position: pullBack(eye, layers.viewpoint.lookAt, EYE_PULL_BACK), lookAt: layers.viewpoint.lookAt };
  }
  return null;
}

/** Metres the camera sits behind the eyes, so objects right in front do not fill the screen. */
export const EYE_PULL_BACK = 0.4;

/** Moves `from` away from `towards` by `distance` metres along the line between them. */
export function pullBack(from: Vec3, towards: Vec3, distance: number): Vec3 {
  const d: Vec3 = [from[0] - towards[0], from[1] - towards[1], from[2] - towards[2]];
  const length = Math.hypot(d[0], d[1], d[2]);
  if (length === 0) return from;
  const k = distance / length;
  return [from[0] + d[0] * k, from[1] + d[1] * k, from[2] + d[2] * k];
}
