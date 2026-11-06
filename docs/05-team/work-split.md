# Work Split

POSSESSED is split into **two workstreams with one clear boundary**, so both people can work in parallel from day 1 with minimal blocking.

```
        PERSON A: THE WORLD                     PERSON B: THE MIND
   "How it looks, sounds and feels"     "What is true, what is believed, what is known"

   3D scene · characters · cameras       scene schema · belief states · engine
   possession transition                 perception resolver · exposure rules
   fog · focus · ghost text · shatter    game state store
   HUD · Grimoire UI · screens           story writing (Scene 1 & 2 content)
   audio · accessibility · performance   AI scene service · safety
   deployment · demo video editing       Kiro setup · README · Devpost submission
                      \                  /
                       \                /
                    ┌──────────────────────┐
                    │   SCENE SCHEMA       │  ← the contract
                    │ + PerceptionLayers   │    both must approve changes
                    └──────────────────────┘
```

## The boundary

Person A **never** decides what a character knows. Person B **never** decides how something looks.

- Person B delivers **data**: scene JSON plus `resolvePerception()` returning `PerceptionLayers`.
- Person A delivers **experience**: the renderer that turns `PerceptionLayers` into pixels and sound.
- Both work against the schema from day 1. Person A uses `mock-scene.json`, which Person B writes on day 1. Person B uses unit tests and has no need to wait for rendering.

## Person A: The World (experience and rendering)

| # | Deliverable | Priority | Week |
|---|---|---|---|
| A1 | Project scaffold: Vite, React, R3F, Vercel deploy | P0 | 1 |
| A2 | Art direction test: one room, lighting, frozen particles, ghost-view grade | P0 | 1 |
| A3 | Character mannequins and poses (4 for Scene 1) | P0 | 1–2 |
| A4 | Ghost-view camera, hover cards, character glow | P0 | 2 |
| A5 | **Possession transition** (dive, distortion, settle, reverse) | P0 | 2 |
| A6 | Perception effects: fog, focus blur, emotion grade | P0 | 2 |
| A7 | 3D ghost text for assumptions | P0 | 2 |
| A8 | Inspect interaction and evidence outlines | P0 | 2 |
| A9 | Grimoire UI with drag-to-expose and a non-drag alternative | P0 | 3 |
| A10 | Shatter effect, curse-lifted colour flood, timeline cinematic | P0 | 3 |
| A11 | Title, onboarding and reflection screens | P0 | 3 |
| A12 | Audio engine and hearing mix | P1 | 3 |
| A13 | Your Story input screen and generic room template | P1 | 3 |
| A14 | Scene 2 art (classroom) | P1 | 3–4 |
| A15 | Accessibility pass (calm mode, keyboard, captions) | P0 | 4 |
| A16 | Performance pass (budget in tech-stack.md) | P0 | 4 |
| A17 | Demo video capture and editing | P0 | 4 |

## Person B: The Mind (logic, story, AI, submission)

| # | Deliverable | Priority | Week |
|---|---|---|---|
| B1 | Verify hackathon rules and fill in the verified column | P0 | 1 |
| B2 | Set up `.kiro/` steering and specs, plus the GitHub repo and templates | P0 | 1 |
| B3 | Scene schema v1 (Zod) and validator rules | P0 | 1 |
| B4 | `mock-scene.json` for Person A (**by day 2 of week 1**) | P0 | 1 |
| B5 | Scene engine: load, `resolvePerception`, exposure rules, curse check | P0 | 1–2 |
| B6 | Game state store (Zustand) and its actions | P0 | 2 |
| B7 | Scene 1 full JSON ("The Empty Chair") | P0 | 2 |
| B8 | Unit tests: engine and schema, including the leak rule | P0 | 2 |
| B9 | Kiro hooks: schema validation on save, leak check | P0 | 2 |
| B10 | Reflection text and timeline content | P0 | 3 |
| B11 | Scene AI service: prompt, Claude call, validation, retry, rate limit | P1 | 3 |
| B12 | Safety screening and support message | P1 | 3 |
| B13 | 20-prompt test set and measured valid-scene rate | P1 | 3 |
| B14 | Scene 2 JSON ("The Group Project") | P1 | 3–4 |
| B15 | Kiro usage log with screenshots throughout | P0 | 1–4 |
| B16 | README final, Devpost write-up, submission | P0 | 4 |
| B17 | Weekly check of the 2026 gallery for overlapping ideas | P1 | 1–4 |

## Shared responsibilities

| Task | How |
|---|---|
| Schema changes | Proposed in a PR labelled `contract`. Both approve. |
| Demo video script | B drafts, A storyboards, both rehearse |
| Voice-over | Whoever sounds most natural. Decide in week 4. |
| Playtesting | Each person plays the other's latest build at least twice a week |
| Integration day | Every Saturday: merge, play end-to-end, fix the top 3 issues |

## Handoff points (where one person waits on the other)

| When | From → To | What | If late |
|---|---|---|---|
| Week 1, day 2 | B → A | `mock-scene.json` and the `PerceptionLayers` type | A hardcodes temporary data |
| Week 1, end | A → B | Asset keys list (room templates, models, poses) | B uses placeholder keys |
| Week 2, end | B → A | Full Scene 1 JSON | A keeps the mock scene |
| Week 3, mid | A → B | Generic room template with prop slots | AI mode uses the Scene 1 room |
| Week 4, start | Both | Feature freeze, then only polish and fixes | — |
