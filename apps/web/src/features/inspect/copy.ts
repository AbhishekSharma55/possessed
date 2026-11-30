export const copy = {
  heading: "Look closer",
  inspect: (label: string) => `Inspect ${label}`,
  collected: (title: string) => `Added to your Grimoire: ${title}`,
  alreadyCollected: "You already have this.",
  nothingHere: "Nothing here only they could notice.",
  lookHint: "Drag, or use the arrow keys, to look around. Clues glow when you look at them.",
  noticed: "You noticed:",
  listEverything: "List everything",
  listFewer: "Show only what you noticed",
  enter: "Enter",
} as const;
