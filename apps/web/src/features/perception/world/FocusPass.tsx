// Sharpness = attention (perspective-system.md "Focus" / "Peripheral"): depth of field that
// keeps the character's main focus object sharp and softens what lies in front of or behind it.
// Mount only when there is a focus object, so it never holds a budget slot for nothing.
import { DepthOfField } from "@react-three/postprocessing";
import { useMemo } from "react";
import { Vector3 } from "three";
import { useEffectSlot, type Vec3 } from "@/world/core";

type FocusPassProps = {
  /** World position of the first `focus` object. */
  target: Vec3;
};

export function FocusPass({ target }: FocusPassProps) {
  const [x, y, z] = target;
  const element = useMemo(
    () => (
      <DepthOfField
        target={new Vector3(x, y, z)}
        worldFocusRange={1.6}
        bokehScale={3}
        resolutionScale={0.5}
      />
    ),
    [x, y, z],
  );
  useEffectSlot("perception-focus", "focus", element);
  return null;
}
