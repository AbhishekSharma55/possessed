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

  const element = useMemo(() => <primitive object={effect} dispose={null} />, [effect]);
  useEffectSlot("ghost-grade", "other", element);

  return null;
}
