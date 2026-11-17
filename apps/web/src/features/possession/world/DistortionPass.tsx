// Registers the distortion pass with the effects budget while a (non-calm) transition plays.
// Mounted only during transitions, so it never costs a pass while the player is still.
import { useEffect, useMemo } from "react";
import { useEffectSlot } from "@/world/core";
import { DistortionEffect, setDistortion } from "./distortion-effect";

export function DistortionPass() {
  const effect = useMemo(() => new DistortionEffect(), []);
  useEffect(
    () => () => {
      setDistortion(0);
      effect.dispose();
    },
    [effect],
  );
  const element = useMemo(() => <primitive object={effect} />, [effect]);
  useEffectSlot("possession-distortion", "other", element);
  return null;
}
