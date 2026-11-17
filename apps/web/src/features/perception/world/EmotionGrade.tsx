// Emotion = colour grade (perspective-system.md "Emotion"): a 10–20% tint of the character's
// emotion colour plus a vignette, in one pass. Static, so it needs no calm-mode branch.
import type { Emotion } from "@possessed/scene-schema";
import { useEffect, useMemo } from "react";
import { GhostGradeEffect } from "@/features/ghost-view";
import { emotionTints, palette, useEffectSlot } from "@/world/core";

/** Tint strength (0.1–0.2) and vignette per emotion. `neutral` has no tint. */
const GRADE: Record<Emotion, { tintStrength: number; vignette: number }> = {
  hurt: { tintStrength: 0.2, vignette: 0.6 },
  distracted: { tintStrength: 0.14, vignette: 0.4 },
  happy: { tintStrength: 0.16, vignette: 0.25 },
  uneasy: { tintStrength: 0.18, vignette: 0.5 },
  defensive: { tintStrength: 0.16, vignette: 0.45 },
  anxious: { tintStrength: 0.18, vignette: 0.55 },
  neutral: { tintStrength: 0, vignette: 0.35 },
};

type EmotionGradeProps = {
  emotion: Emotion;
};

export function EmotionGrade({ emotion }: EmotionGradeProps) {
  const effect = useMemo(() => {
    const grade = GRADE[emotion];
    return new GhostGradeEffect({
      tint: emotion === "neutral" ? palette.bone : emotionTints[emotion],
      // Inside a body the world keeps most of its colour; ghost view is the desaturated one.
      desaturation: 0.2,
      tintStrength: grade.tintStrength,
      vignette: grade.vignette,
    });
  }, [emotion]);
  useEffect(() => () => effect.dispose(), [effect]);

  const element = useMemo(() => <primitive object={effect} />, [effect]);
  useEffectSlot("perception-emotion-grade", "emotion-grade", element);
  return null;
}
