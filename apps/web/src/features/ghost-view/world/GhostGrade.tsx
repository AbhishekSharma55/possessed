import { useEffect, useMemo } from "react";
import { palette, useEffectSlot } from "@/world/core";
import { GhostGradeEffect } from "./ghost-grade-effect";

/**
 * The ghost-view look: desaturated, mist-tinted, vignetted (visual-language.md).
 * Static, so it needs no calm-mode branch. Registers through the effects
 * budget; it ranks as "other" because it only runs while no perception
 * effects are active.
 */
export function GhostGrade() {
  const effect = useMemo(
    () =>
      new GhostGradeEffect({
        tint: palette.mist,
        desaturation: 0.62,
        tintStrength: 0.18,
        vignette: 0.55,
      }),
    [],
  );
  useEffect(() => () => effect.dispose(), [effect]);

  // No `dispose={null}`: R3F would copy it onto the effect (effect.dispose = null) and the cleanup
  // above would crash on unmount. R3F never disposes primitives itself, so it is not needed.
  const element = useMemo(() => <primitive object={effect} />, [effect]);
  useEffectSlot("ghost-grade", "other", element);

  return null;
}
