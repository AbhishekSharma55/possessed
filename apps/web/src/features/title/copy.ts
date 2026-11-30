export const copy = {
  screenLabel: "Title",
  title: "POSSESSED",
  tagline: "A moment frozen in time. Step inside each person and see what they saw.",
  begin: "Begin: The Empty Chair",
  play: (title: string) => `Play ${title}`,
  yourStory: "Tell your own story",
  calmLabel: "Calm mode",
  calmDescription: "Replaces camera moves with gentle fades and keeps the dust still.",
  contrastLabel: "High contrast",
  contrastDescription: "Brighter secondary text, solid panels and stronger outlines.",
  loadError: "The scene could not be loaded. Please try again.",
  // HUD controls and help (all modes after the title).
  mute: "Mute sound",
  unmute: "Unmute sound",
  calmOn: "Turn calm mode off",
  calmOff: "Turn calm mode on",
  help: "Help",
  helpTitle: "How to play",
  helpIntro:
    "Everyone here saw a different part of what happened. Find the truth and lift the curse.",
  helpKeys: [
    { key: "WASD / arrow keys", action: "Drift as a ghost, or look around inside a body" },
    { key: "Drag", action: "Turn to look" },
    { key: "Click / Enter", action: "Possess the person in front of you, or inspect the clue you look at" },
    { key: "Tab", action: "Move between people and objects" },
    { key: "Esc", action: "Leave the body, or close a panel" },
    { key: "G", action: "Open the Grimoire" },
    { key: "M", action: "Mute sound" },
  ],
  onboarding:
    "Drag or use the arrow keys to look around. A clue glows when you look at it: only this person can notice it. Press G to open the Grimoire.",
  onboardingDismiss: "Got it",
} as const;
