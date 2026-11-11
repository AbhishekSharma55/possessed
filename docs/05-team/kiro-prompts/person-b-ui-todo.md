> **Status (2026-11-12): built.** Everything below now exists in `apps/web/src/features/{inspect,grimoire,curse-lifted,your-story}`, on top of the shared base (design system, `world/core`, Vite app). Person A's own features (title, ghost view, possession, perception, audio) were removed again on 2026-11-12 so Person A can build them; see `TODO(A)` in `apps/web/src/app/App.tsx`. It was written with Claude Code, not Kiro. This file is kept as the design record.

# Person B: UI to build once Person A's base exists

**Why this file exists:** Phase 6 of `person-b-remaining.md` is gated on Person A's base. On 2026-11-11 none of these existed: `apps/web/src/design-system/index.ts`, `apps/web/src/world/core/index.ts`, a Vite + React app that builds. So no UI was built (no private buttons, panels or canvas, per AGENTS.md section 12).

**Everything below is ready for the logic side.** Engine, store actions, selectors and scene content are done and tested. The UI only has to call them.

## Gate to check before starting

- [ ] `apps/web/src/design-system/index.ts` exports `Button`, `IconButton`, `Panel`, `Card`, `Overlay`, `Heading`, `Text`, `Toast`, `ScreenShell`, `Hud`/`HudSlot`, `Toggle`, `VisuallyHidden`, icons, and `motion`
- [ ] `apps/web/src/world/core/index.ts` exports `SceneCanvas`, `RoomLoader`, `CharacterFigure`, `useAsset`, `useEffectSlot`, `useCalmMode`, `materials`
- [ ] `pnpm --filter @possessed/web dev` builds and `app/screens.ts` exists
- [ ] Person A's `PerceptionLayers` resolver (`engine/perception.ts`) and `requestPossession` exist, and `requestPossession` calls `markVisited(characterId)` (see "Needs Person A" below)
- [ ] Testing Library and jsdom added to `apps/web` (needs an ADR-free dev dependency note, they are test tools; confirm with Person A)

## Store API already available (`@/state/store`, `@/state/selectors`)

| Name | Type | Notes |
|---|---|---|
| `useGameStore(selectMode)` | `Mode` | the only router |
| `useGameStore(selectScene)` | `Scene \| null` | |
| `useGameStore(selectCollectedEvidence)` | `Evidence[]` | memoised, scene order |
| `useGameStore(selectVisibleAssumptions)` | `Assumption[]` | only holders the player has possessed |
| `useGameStore(selectIsCurseLifted)` | `boolean` | |
| `useGameStore(selectExposureReport)` | `{ assumption, evidence, reflection }[]` | for the reflection screen |
| `useGameStore(selectCollectedEvidenceIds)` | `Set<string>` | |
| `state.exposedAssumptionIds` | `Set<string>` | for the exposed card state |
| `state.lastProgressAt` | `number` (ms) | idle timer compares against it |
| `state.inspect(evidenceId)` | `"collected" \| "already-collected" \| "not-visible"` | |
| `state.challenge(assumptionId, evidenceIds)` | `ChallengeResult` | on `exposed` + curse lifted it saves the completion flag and calls `setMode("curse-lifted")` (only from `grimoire`) |
| `state.requestHint()` | `Hint \| null` | `visit-character`, `find-evidence`, `try-challenge` |
| `state.setMode(mode)` | | grimoire returns to the previous mode with `setMode(previousMode)` |
| `state.resetProgress()` | | replay |
| `isSceneCompleted(sceneId)` | `boolean` | `@/state/completion-storage` |

Hint text lives in UI copy, not in the engine. Challenge hints (`"Someone else saw more of this…"`, `"This doesn't touch that belief."`) arrive in the `ChallengeResult`.

## Features (one commit per feature, in this order)

### 1. `features/inspect/` (F4, Req 1.1, 1.2)

| Piece | Props / behaviour |
|---|---|
| `InspectOutline` (in `world/`) | Props: `inspectables: PerceptionLayers["inspectables"]`, `onInspect(evidenceId)`. Candle-glow outline on each inspectable that is not collected; collected ones dim. Registers with `useEffectSlot`. Reads `PerceptionLayers` only, never `visibleTo`. Click or `Enter` calls `inspect`. |
| `InspectPrompt` | Renders into `HudSlot name="bottomCenter"`. Shows `copy.prompt` while hovering or focusing an inspectable. |
| `EvidenceToast` | `Toast` after `inspect` returns `"collected"`; a quieter line for `"already-collected"`. |
| `useInspect` hook | Wraps `inspect`, picks the toast text from the result. |
| Collect effect | Candle-coloured motes drift upward and fade (0.6 s). Calm mode: a plain fade of the glow. |

Copy (`copy.ts`):
- `prompt`: "Inspect"
- `collected`: "Added to your Grimoire."
- `alreadyCollected`: "You already have this."
- `inspectableLabel(title)`: `Inspect ${title}`

Tests: collected toast shown, already-collected not added twice, nothing rendered for evidence not in `inspectables`, keyboard `Enter` works, calm mode has no particles.

### 2. `features/grimoire/` (F5, Req 2.1 to 2.4, 4.1)

| Piece | Props / behaviour |
|---|---|
| `GrimoireScreen` | Registered for `mode === "grimoire"`. `G` toggles (key registered once in `app/`). Wrapped in `ScreenShell` with a translucent `Overlay` so the world shows behind it. `Esc` returns. |
| `EvidenceList` | No props. Left column, `Card variant="evidence"` per collected item. Empty state text. Items are draggable and also selectable. |
| `AssumptionList` | No props. Right column grouped by character name, `Card variant="assumption"`; exposed cards use the `exposed` state (truth colour plus crack). |
| `ChallengeBar` | Props: `selectedEvidenceIds`, `selectedAssumptionId`, `onChallenge`. The non-drag flow: select evidence, select assumption, press "Challenge". |
| `useChallenge` hook | Calls `challenge(assumptionId, evidenceIds)`; returns the result to the UI. |
| `ShatterEffect` (in `world/`) | Props: `assumptionId`. Fragments drift upward, 0.8 s. Calm mode: fade plus a crack outline. |
| Bounce-back | On `incomplete` or `wrong`: the dragged card eases back (300 ms) and `HintLine` shows the hint text under the assumption. Never red, never penalised. |
| `useIdleHint` hook | After 90 s with no change in `lastProgressAt`, calls `requestHint()` and shows `HintBanner` (Req 4.1). Uses an injectable timer so it can be tested. |
| `GrimoireButton` | Renders into `HudSlot name="bottomRight"`; shows the evidence count. |

Copy:
- `title`: "Grimoire"
- `evidenceHeading`: "Evidence"
- `assumptionsHeading`: "Assumptions"
- `emptyEvidence`: "Nothing collected yet. Possess someone and inspect what glows."
- `emptyAssumptions`: "Possess a person to see what they believe."
- `challengeButton`: "Challenge"
- `selectEvidenceHint`: "Select evidence, then an assumption."
- `exposed`: "Exposed"
- `hintVisit(name)`: `Maybe see this through ${name}'s eyes.`
- `hintFind(name, object)`: `${name} could look closely at ${object}.`
- `hintTry`: "You may have what you need. Try a challenge."
- `evidenceCount(n)`: `${n} evidence`

Tests: lists only visible assumptions, drag and select flows both call `challenge`, `incomplete`/`wrong` show the hint and keep cards, `exposed` switches to the exposed state, idle hint appears after 90 s and resets on progress, `G` and `Esc` work, keyboard focus order.

### 3. `features/curse-lifted/` (F6, Req 3.1, 3.2)

| Piece | Props / behaviour |
|---|---|
| `CurseLiftedScreen` | Registered for `mode === "curse-lifted"`. Runs the colour flood (3 s, `--dur-curse-flood`), then a clock tick, then the camera rail. |
| `useTimelineRail` | Props: `timeline: TimelineEvent[]`. Walks `trueTimeline` using each `cameraHint` (an object id), 15 to 25 s in total. Calm mode: crossfades (`--dur-crossfade`) instead of camera moves. |
| `TimelineCaption` | Renders the event `t` and `description` in `HudSlot bottomLeft` on a `Panel`. |
| `ReflectionScreen` | Registered for `mode === "reflection"`. Shows `scene.reflection.intro`, then each `selectExposureReport` entry (assumption text, the evidence cards, the reflection), then `scene.reflection.closing`. |
| `ReflectionActions` | `Button`s: "Replay" (`resetProgress`, back to `ghost`), "Next scene" (`loadSceneFromUrl`), "Your Story" (`your-story-input` via `title`). Only one `primary`. |

Mode flow to respect: `grimoire → curse-lifted → reflection → title | ghost`. The rail ends by calling `setMode("reflection")`. A "Skip" `Button variant="ghost"` is always available.

Copy:
- `skip`: "Skip"
- `replay`: "Replay this scene"
- `nextScene`: "Next scene"
- `yourStory`: "Try your own story"
- `reflectionTitle`: "What really happened"
- `evidenceLabel`: "What exposed it"

Tests: flood then rail then reflection order, calm mode uses no camera motion, reflection lists exposed assumptions in scene order with their evidence, replay resets progress, nothing flashes faster than 3 Hz.

### 4. `features/your-story/` (F9, Req 1.1, 1.3, 4.1 to 4.3)

| Piece | Props / behaviour |
|---|---|
| `YourStoryInputScreen` | Registered for `mode === "your-story-input"`. Shows the disclaimer first, then the form. |
| `Disclaimer` | Text: "AI imagines possible perspectives. It does not judge who is right." (Req 1.1, exact wording). |
| `StoryForm` | Description (20 to 800 characters, live counter), 2 to 4 name fields (add/remove), submit `Button`. Local validation mirrors the service: trimmed lengths, non-empty, unique names. |
| `useGenerateScene` hook | `POST /api/generate-scene` (base URL from a Vite env var, default `http://localhost:8787`). Maps `scene` to `setScene` + `setMode("ghost")`, `support` to `SupportScreen`, `error` to the inline error. **Keeps the form text on any failure** (Req 1.3). |
| `LoadingState` | Themed: "The ghost gathers memories…". Calm mode: static text, no motion. |
| `SupportScreen` | Props: `message`, `resources: {label, url}[]`. Calm, no game styling, links open in a new tab with `rel="noopener noreferrer"`. A "Back" button returns to the input without clearing it. |
| `ImaginedByAiLabel` | Renders into `HudSlot topLeft` (and the reflection screen) whenever `scene.source === "generated"`: "Possible perspectives, imagined by AI". |
| `generic-room` template (in `world/`) | Registered with `RoomLoader`. Prop slots from design.md: table, door, window, sofa, phone, note, gift, laptop, bag, driven by each object's `assetKey`. Keys not in the registry are already rejected by `validateScene`. |

Registry note: `window` and `bag` are in the design but **not** in `OBJECT_ASSET_KEYS`. Either leave those slots decorative or ask Person A to add them (shared `contract` change).

Copy:
- `disclaimer`: "AI imagines possible perspectives. It does not judge who is right."
- `descriptionLabel`: "What happened?"
- `peopleLabel`: "Who was there?"
- `submit`: "Make my scene"
- `loading`: "The ghost gathers memories…"
- `errorBusy`/`errorGeneric`: use the `message` returned by the service (already friendly)
- `supportBack`: "Back"
- `aiLabel`: "Possible perspectives, imagined by AI"

Tests: disclaimer renders before the form, form blocks 19 and 801 characters and 1 or 5 people, text is kept after an error, support screen renders resources, AI label shown only for generated scenes.

### 5. `app/screens.ts` registration (one line each)

```ts
grimoire: GrimoireScreen,
"curse-lifted": CurseLiftedScreen,
reflection: ReflectionScreen,
"your-story-input": YourStoryInputScreen,
```

## Needs Person A

- `requestPossession` must call `markVisited(characterId)` (store action already exists in `evidence-slice.ts`).
- `engine/perception.ts` must fill `PerceptionLayers.inspectables` from `evidence.visibleTo` for the possessed character, and `assumptions[].exposed` from `exposedAssumptionIds`.
- The Vite/React app, `design-system`, `world/core`, a keyboard handler for `G`, `Esc`, `M` in `app/`.
- Optionally add `window` and `bag` to `OBJECT_ASSET_KEYS`.

## Verification when built

`pnpm lint && pnpm typecheck && pnpm test`, then the Playwright smoke test (title loads, Scene 1 loads, possessing Maya works), then run the AGENTS.md section 11 checklist.
