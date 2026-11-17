// The 3D half of perception. Loaded lazily by PerceptionLayer: depth of field and the 3D
// text library are only needed once someone is possessed, so they stay out of the initial JS.
import type { PerceptionLayers, SceneObject } from "@possessed/scene-schema";
import type { Vec3 } from "@/world/core";
import { EmotionGrade } from "./EmotionGrade";
import { FocusPass } from "./FocusPass";
import { FogShells } from "./FogShells";
import { GhostText } from "./GhostText";

type PerceptionWorldProps = {
  objects: readonly SceneObject[];
  layers: PerceptionLayers;
  focusTarget: Vec3 | null;
};

export function PerceptionWorld({ objects, layers, focusTarget }: PerceptionWorldProps) {
  return (
    <>
      <FogShells objects={objects} blindSpots={layers.blindSpots} />
      <GhostText assumptions={layers.assumptions} objects={objects} />
      {focusTarget ? <FocusPass target={focusTarget} /> : null}
      <EmotionGrade emotion={layers.emotion} />
    </>
  );
}
