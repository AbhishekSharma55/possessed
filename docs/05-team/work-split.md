# Work Split (feature-wise)

POSSESSED is split **by feature, not by layer**. Each person owns complete vertical slices: the engine logic, the store slice, the UI, the 3D/effects and (where it exists) the server code for their features. Nobody waits for "the other half" of their own feature.

To stop two people building two different-looking frontends, all shared building blocks live in a few **shared areas** that both must use, and every coding agent (Kiro, Claude Code, Cursor, Copilot…) reads the same rule file: [`AGENTS.md`](../../AGENTS.md).

```
        PERSON A: POSSESSION                       PERSON B: THE CURSE
  "Enter a mind and see what they saw"     "Find the truth and break the curse"

  F8  Title + onboarding                   F4  Evidence & inspect
  F1  Ghost view                           F5  Grimoire & exposing assumptions
  F2  Possession transition                F6  Curse lifted + reflection
  F3  Perception layers                    F9  Your Story mode (AI service + UI)
  F12 Audio + hearing mix                  F10 Scene 2 (content + room)
  Scene 1 3D set + characters              Kiro hooks, CI, submission
  Performance pass, demo video
                  ~31.5 days                         ~32 days
                     \                       /
                      \                     /
              ┌───────────────────────────────────┐
              │  SHARED AREAS (both must approve)  │
              │  packages/scene-schema   contract  │
              │  src/design-system       UI kit    │
              │  src/world/core          3D core   │
              │  src/state/store.ts      store     │
              │  AGENTS.md               rules     │
              └───────────────────────────────────┘
```

## Rules of the split

1. **You own your feature end-to-end.** Engine file, store slice, feature folder, tests, accessibility, Kiro spec tasks.
2. **Shared areas are built once, in week 1, and then only extended.** If your feature needs a new button variant, panel, colour, motion curve or 3D helper, add it to the shared area in a small separate PR labelled `ui-kit` (or `contract` for the schema). Never build a private copy inside your feature folder.
3. **You do not edit the other person's feature folder.** If you need something from it, import it from that feature's `index.ts`. If it is not exported, ask.
4. **Same rules for both people.** Folder layout, component style, tokens, naming and the definition of done are in [`AGENTS.md`](../../AGENTS.md). Point your coding agent at it.

## Workload balance

Both people carry about the same amount of work. Estimates are rough working days, so re-check them at every Sunday planning and move a task if one side drifts more than 2 days ahead.

| | Person A | Person B |
|---|---|---|
| Week 1 shared base | 7.5 | 6 |
| Features (A1–A6 / B1–B5) | 20 | 22 |
| Polish, process, submission (A7–A9 / B6–B8) | 4 | 4 |
| **Total** | **~31.5** | **~32** |

Why it is split this way: A's work is riskier (3D, shaders, the hero possession transition), so A does not get extra scope on top. Scene 2 sits with B because it is mostly content (B's strength) and its room is built on `world/core` + the `generic-room` template that B already builds for Your Story mode. Scene 2 is also first in the scope-cut list, so if time runs short the cut lands on B's load, not on the possession polish.

## Week 1: Foundations (shared areas)

Both people build the shared base in parallel. These are owned for week 1 and then become shared (both approve changes).

| # | Deliverable | Builds it | Due | Est. days |
|---|---|---|---|---|
| S1 | pnpm monorepo, Vite + React + TS strict, ESLint, Prettier (hosting decided later) | A | Nov 10 | 1 |
| S2 | **Design system** `src/design-system`: tokens, fonts, primitives (`Button`, `IconButton`, `Panel`, `Card`, `Overlay`, `Heading`, `Text`, `Kbd`, `Toggle`, `Toast`), motion tokens, `ScreenShell`, `Hud` slots | A | Nov 12 | 2.5 |
| S3 | **3D core** `src/world/core`: `SceneCanvas`, asset registry, `RoomLoader`, `CharacterFigure`, `EffectsBudget`, `useCalmMode` | A | Nov 13 | 2 |
| S4 | Art direction test room (lighting, frozen particles, ghost-view grade) | A | Nov 14 | 2 |
| S5 | Verify hackathon rules, `.kiro/` steering, GitHub repo, labels, templates | B | Nov 9 | 1 |
| S6 | **Scene schema v1** (Zod) + validator rules + `PerceptionLayers` type | B | Nov 10 | 2.5 |
| S7 | `mock-scene.json` (2 characters, 2 assumptions) | B | Nov 10 | 0.5 |
| S8 | Engine core `src/engine/scene-loader.ts` + **store skeleton** with empty slices and the `mode` state machine | B | Nov 12 | 1.5 |
| S9 | CI: lint, typecheck, Vitest, schema validation on every PR | B | Nov 13 | 0.5 |

**Rule for week 1:** until S2 and S3 are merged, B does not build UI. B's week 1 is schema, engine core, store and CI, which is exactly what A needs to build against.

## Person A: Possession

Specs: [`possession-experience`](../../.kiro/specs/possession-experience/tasks.md) (all tasks).

| # | Feature | Includes (engine → state → UI/3D) | Priority | Week | Est. days |
|---|---|---|---|---|---|
| A1 | **F8 Title + onboarding** | `features/title/`, 3-step first-possession tutorial, mode select | P0 | 2 | 1.5 |
| A2 | **F1 Ghost view** | `GhostCamera`, character hover glow and hover card, first-time hint | P0 | 2 | 2 |
| A3 | **F2 Possession transition** | `possessionSlice` (`requestPossession`, `leaveBody`), dive / distortion / settle / reverse, calm-mode crossfade | P0 | 2 | 4 |
| A4 | **F3 Perception layers** | `engine/perception.ts` (`resolvePerception`) + tests, `FogVolume`, `FocusPass`, emotion grade, `GhostText` (incl. exposed/cracked state), HUD inner thought, captions | P0 | 2 | 6.5 |
| A5 | **Scene 1 set** | Room, 4 mannequins and poses, asset keys, belief states (`characters[].belief`) in Scene 1 JSON | P0 | 1–2 | 4 |
| A6 | **F12 Audio** | `features/audio/`: ambient, possession whoosh, heartbeat, hearing mix (clear vs low-pass), mute | P1 | 3 | 2 |
| A7 | Performance pass | Budget in `tech-stack.md` | P0 | 4 | 1.5 |
| A8 | Demo video capture and editing | | P0 | 4 | 2 |
| A9 | Weekly check of the 2026 gallery for overlapping ideas | | P1 | 1–4 | 0.5 |

## Person B: The Curse

Specs: [`scene-schema`](../../.kiro/specs/scene-schema/tasks.md), [`evidence-and-curse`](../../.kiro/specs/evidence-and-curse/tasks.md), [`your-story-mode`](../../.kiro/specs/your-story-mode/tasks.md) (all tasks).

| # | Feature | Includes (engine → state → UI/3D → server) | Priority | Week | Est. days |
|---|---|---|---|---|---|
| B1 | **F4 Evidence & inspect** | `engine/evidence.ts` (`canInspect`, `collectEvidence`) + leak-rule tests, `evidenceSlice`, `InspectOutline`, collect effect, evidence card | P0 | 2 | 2 |
| B2 | **F5 Grimoire** | `engine/exposure.ts` (`challenge`, `nextHint`) + tests, Grimoire screen, drag-to-expose, non-drag flow, shatter effect, gentle bounce + hint, 90 s idle hint | P0 | 2–3 | 4 |
| B3 | **F6 Curse lifted + reflection** | `engine/curse.ts` (`isCurseLifted`), colour flood, timeline camera rail, reflection screen, Scene 1 evidence / assumptions / timeline / reflection content | P0 | 3 | 3.5 |
| B4 | **F9 Your Story mode** | `services/scene-ai` (safety, prompt, Claude call, validation + retry, rate limit), 20-prompt eval, `features/your-story/` input screen, loading state, support screen, "Imagined by AI" label, `generic-room` template | P1 | 3 | 8.5 |
| B5 | **F10 Scene 2** | "The Group Project": full JSON (characters, belief states, evidence, assumptions, timeline, reflection) + classroom room built from `world/core` and the `generic-room` prop slots, using `CharacterFigure` mannequins from Scene 1. A reviews the art. | P1 | 3–4 | 4 |
| B6 | Kiro hooks | Validate scene on save, evidence leak check, schema/doc sync | P0 | 2 | 1.5 |
| B7 | Kiro usage log with screenshots | Throughout | P0 | 1–4 | 1 |
| B8 | README final, Devpost write-up, submission | | P0 | 4 | 1.5 |

## Shared responsibilities

| Task | How |
|---|---|
| Shared-area changes | PR labelled `ui-kit` (design system, 3D core, store) or `contract` (schema). Both approve. |
| Accessibility | Each person ships keyboard, captions and calm mode for **their own** features. Final checklist run is joint (week 4). |
| Scene 1 JSON | One file, two sections: A owns `characters[].belief` + asset keys, B owns `evidence`, `assumptions`, `curse`, `trueTimeline`, `reflection`. |
| Demo video script | B drafts, A storyboards, both rehearse |
| Playtesting | Each person plays the other's latest build at least twice a week |
| Integration day | Every Saturday: merge, play end-to-end, fix the top 3 issues |
| Visual consistency review | Every Saturday: open both people's screens side by side and check them against `AGENTS.md` §4 |

## Handoff points

Much fewer than a layer split, because each feature is self-contained.

| When | From → To | What | If late |
|---|---|---|---|
| Week 1, Nov 10 | B → A | `mock-scene.json`, `PerceptionLayers` type | A hardcodes temporary data |
| Week 1, Nov 12 | A → B | Design system primitives + `Hud` slots | B builds logic + tests only, no UI yet |
| Week 1, Nov 13 | A → B | 3D core (`SceneCanvas`, asset registry, `EffectsBudget`) | B draws outlines with a temporary drei `<Outlines>` behind a TODO |
| Week 2, mid | A → B | `possessionSlice.possessedId` + `PerceptionLayers.inspectables` live | B tests inspect from the store with a fixed character |
| Week 4, start | Both | Feature freeze, then only polish and fixes | — |
