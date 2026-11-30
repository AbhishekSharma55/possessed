import type { Emotion } from "@possessed/scene-schema";

export const copy = {
  emotion: {
    hurt: "Feeling hurt",
    distracted: "Feeling distracted",
    happy: "Feeling happy",
    uneasy: "Feeling uneasy",
    defensive: "Feeling defensive",
    anxious: "Feeling anxious",
    neutral: "Feeling calm",
  } satisfies Record<Emotion, string>,
  innerThoughtLabel: "Inner thought",
  heardLabel: "What they hear",
  assumptionsLabel: "What they believe",
  exposed: "Exposed",
  clear: "clear",
  muffled: "muffled",
  sound: (label: string, clarity: string) => `${label}, ${clarity}`,
  overheardLabel: "Overheard",
  overheardHint: "Who heard the rest? Possess them to fill the gaps.",
  overheardPartial: (heard: number, total: number) => `Overheard sentence: ${heard} of ${total} words pieced together.`,
  overheardComplete: (sentence: string) => `You pieced the sentence together: ${sentence}`,
} as const;
