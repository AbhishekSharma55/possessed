export const copy = {
  screenLabel: "Title",
  title: "POSSESSED",
  tagline: "You can only understand someone by becoming them.",
  intro:
    "Something went wrong between people. Time has stopped. Drift in as a ghost, step into each person, and see what they saw.",
  begin: "Begin",
  loading: "Entering the scene…",
  sceneTwo: (title: string) => `Play “${title}”`,
  yourStory: "Try your own story",
  calmMode: "Calm mode (less motion)",
  loadError: (message: string) => `The scene could not be opened. ${message}`,
} as const;
