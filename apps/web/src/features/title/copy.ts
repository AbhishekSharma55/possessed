export const copy = {
  screenLabel: "Title",
  title: "POSSESSED",
  tagline: "A moment frozen in time. Step inside each person and see what they saw.",
  begin: "Begin: The Empty Chair",
  play: (title: string) => `Play ${title}`,
  yourStory: "Tell your own story",
  calmLabel: "Calm mode",
  calmDescription: "Replaces camera moves with gentle fades and keeps the dust still.",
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
    { key: "Click / Enter", action: "Possess a person" },
    { key: "Tab", action: "Move between people and objects" },
    { key: "Esc", action: "Leave the body, or close a panel" },
    { key: "G", action: "Open the Grimoire" },
    { key: "M", action: "Mute sound" },
  ],
  onboarding: "Look for what glows: only this person can see it. Press G to open the Grimoire.",
  onboardingDismiss: "Got it",
} as const;
