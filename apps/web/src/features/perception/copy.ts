import type { Emotion } from "@possessed/scene-schema";

export const copy = {
  feeling: (emotion: string) => `Feeling ${emotion}`,
  innerThoughtLabel: "Inner thought",
  heardLabel: "What they heard",
  beliefsLabel: "What they believe",
  muffled: "(muffled)",
  exposed: "exposed",
  emotion: {
    hurt: "hurt",
    distracted: "distracted",
    happy: "happy",
    uneasy: "uneasy",
    defensive: "defensive",
    anxious: "anxious",
    neutral: "calm",
  } satisfies Record<Emotion, string>,
} as const;
