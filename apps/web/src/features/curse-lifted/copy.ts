export const copy = {
  liftedLabel: "The curse is lifted",
  lifted: "The curse is lifted. Time moves again.",
  skip: "Skip to reflection",
  stepOf: (step: number, total: number) => `${step} of ${total}`,
  reflectionTitle: "What really happened",
  evidenceLabel: "What exposed it",
  heldBy: (name: string) => `${name} believed`,
  replay: "Replay this scene",
  nextScene: (title: string) => `Next scene: ${title}`,
  yourStory: "Try your own story",
  backToTitle: "Back to the start",
  aiLabel: "Possible perspectives, imagined by AI",
} as const;
