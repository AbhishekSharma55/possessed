# Product Requirements Document (PRD)

| | |
|---|---|
| **Product** | POSSESSED |
| **Version** | 1.0 (hackathon release) |
| **Owners** | Person A (Possession features), Person B (Curse features). See [work-split.md](../05-team/work-split.md) |
| **Status** | Draft for team review |

## 1. Goal

Ship a polished, browser-based experience where a player possesses characters in a frozen scene, sees the world through each one's perception, and lifts the curse by exposing false assumptions. Ship it by **December 3, 2026**, with a three-minute demo video.

## 2. Target users

| User | Need | What they get |
|---|---|---|
| **Hackathon judge** (primary for v1) | Understand and enjoy the product in minutes, alone | A guided first possession, a 5-minute Story mode scene, instant visual payoff |
| **Students and teachers** | A memorable way to practise perspective-taking | Story-mode scenes about everyday school and friendship conflicts |
| **Anyone in a misunderstanding** | Imagine how the other people might have seen it | Your Story mode |

## 3. Priorities

- **P0:** Must ship. Without it there is no submission.
- **P1:** Should ship. It makes the entry a first-prize contender.
- **P2:** Stretch. Only after all P0 and P1 items are done.

## 4. Features

### F1. Ghost view and scene entry (P0) · *Owner: A*
- Scene loads in a desaturated, foggy, frozen state. Particles hang in the air and the clock hands are still.
- The player floats freely with mouse/touch drag and scroll to zoom.
- Possessable characters glow faintly. Hovering shows their name and one line ("Maya, leaving the party").
- A first-time hint: "Click a person to possess them."

### F2. Possession transition (P0) · *Owner: A*
- Clicking a character starts a 1.5–2.5 second transition: the camera dives into the character, the screen distorts, then the world snaps into their perception.
- Pressing `Esc` or the "Leave body" button returns to Ghost view with a reverse transition.
- **This is the hero moment. It gets the most polish time.**

### F3. Perception layers (P0) · *Owner: A*
While possessing a character, the world reflects their belief state:
- **Focus:** objects they paid attention to are sharp and lit.
- **Blind spots:** areas they did not see are covered by fog.
- **Hearing:** sounds they heard are clear, others are muffled. Overheard speech is shown as subtitles, cut off exactly where they stopped hearing.
- **Assumptions:** shown as handwritten, ghostly text floating near the related object ("They don't want me here").
- **Emotion tint:** a subtle colour grade tied to their feeling (for example, cold blue for hurt). It must stay subtle, never at the cost of readability.

### F4. Evidence fragments (P0) · *Owner: B*
- Some objects are inspectable *only from a specific perspective*.
- Inspecting one adds an evidence fragment to the **Grimoire** (the evidence journal).
- Each fragment has a short text and a small image or icon.

### F5. Exposing assumptions (P0) · *Owner: B*
- In the Grimoire the player drags evidence onto an assumption to challenge it.
- If the evidence set is correct, the assumption **shatters** (glass-break effect and sound) and is marked exposed.
- If it is wrong, the evidence gently bounces back with a hint. There is no penalty and no fail state.

### F6. Curse lifted and reflection (P0) · *Owner: B*
- When all key assumptions are exposed, time unfreezes. Colour returns and the true timeline replays as a short cinematic (15–25 seconds).
- The reflection screen shows each assumption, which evidence exposed it and a one-line, neutral explanation of how it formed ("Maya heard half a sentence from a phone call she didn't know was happening").

### F7. Story mode Scene 1, "The Empty Chair" (P0) · *A: set + belief states, B: evidence, assumptions, timeline, reflection*
- Full art, audio and all four characters. See [scene-01-the-empty-chair.md](scenes/scene-01-the-empty-chair.md).

### F8. Title screen and onboarding (P0) · *Owner: A*
- An atmospheric title, a "Begin" button and a 3-step overlay tutorial during the first possession.

### F9. Your Story mode (P1) · *Owner: B*
- The user types a situation of 2–6 sentences and names 2–4 people.
- The AI service returns a scene in the shared schema: a generic room template, characters, belief states, assumptions and evidence.
- The output is validated against the schema. If validation fails, the service retries once, then shows a friendly error.
- Safety: refuse or redirect inputs involving self-harm, abuse or violence, and show support resources. See [ADR-0004](../decisions/ADR-0004-ai-output-schema-validated.md).
- The UI clearly labels these as *"possible perspectives, imagined by AI"*.

### F10. Story mode Scene 2, "The Group Project" (P1) · *Owner: B*
- A second handcrafted scene, which proves the engine is reusable. See [scene-02-the-group-project.md](scenes/scene-02-the-group-project.md).

### F11. Accessibility (P0 for the basics, P1 for the rest) · *Each owner for their features, joint final pass*
- P0: keyboard navigation, readable text sizes, `prefers-reduced-motion` support (replaces camera dives with a crossfade) and captions for all speech.
- P1: high-contrast mode and a full screen-reader description of each perspective.

### F12. Audio (P1) · *Owner: A*
- Ambient bed per scene, a possession whoosh, heartbeat for strong emotions, shatter sound and a music swell when the curse lifts.
- Mute toggle always visible.

### F13. Multiplayer possession (P2) · *both*
- Each connected player possesses one character and players share evidence by voice or chat. Only after everything else is done.

## 5. Out of scope for v1

- User accounts, saving progress to a server
- Scene editor UI
- Mobile-first layouts (desktop-first, but it must not break on mobile)
- Voice input
- Any scoring or grading of real people

## 6. Success metrics (for the hackathon)

| Metric | Target |
|---|---|
| Time to first possession for a new user | < 30 seconds |
| Scene 1 completion time | 3–6 minutes |
| First load on a typical laptop | < 5 seconds to an interactive title screen |
| Frame rate during transitions | ≥ 50 fps on an integrated-GPU laptop |
| Your Story mode valid-scene rate | ≥ 90% on our 20-prompt test set |
| Demo video length | ≤ 2:55 |

## 7. Open questions (all decided)

| # | Question | Decision |
|---|---|---|
| Q1 | Low-poly custom models, or licensed asset packs? | Neither: procedural, realistic rooms and clothed figures built in code (PR #19). No downloads, nothing to license. A rigged `.glb` can still replace any model key later. |
| Q2 | Does Your Story mode reuse Scene 1's room, or a separate generic room set? | A separate `generic-room`, a calmer version of the apartment. |
| Q3 | How many assumptions does a generated scene contain (fixed 3, or 2–4)? | 2–4 key assumptions (rule `generated-key-count`). |
