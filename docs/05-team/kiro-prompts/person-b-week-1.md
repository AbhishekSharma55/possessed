# Kiro prompts: Person B, Week 1 (shared foundations)

Copy each prompt into a **new Kiro chat session**, in order. Every prompt runs the **task loop** in `.kiro/steering/task-loop.md` (plan → tests → code → run tests → fix until green → self-review → tick task → log). Kiro goes through all tasks in that prompt by itself and only stops if something is unclear or keeps failing.

## Before you start

1. `git checkout main && git pull` so `AGENTS.md` and the latest docs are present.
2. Install **Node 22 or newer** (you have 24) and **pnpm** (`npm i -g pnpm`). Check: `node -v`, `pnpm -v`.
3. In Kiro:
   - Turn on **Autopilot** mode so Kiro can edit several files and keep going without asking for every file.
   - When Kiro asks to run `pnpm -r test`, `pnpm -r typecheck` or `pnpm install`, choose **Trust** so the loop can run on its own.
   - Model: **strongest Claude model** for prompts marked 🧠, **Auto** for the ones marked ⚡.
4. After each prompt finishes:
   - Read the summary and skim the diff.
   - Run `pnpm -r test` yourself once.
   - Take a screenshot of the chat (plan + "all tests passing") into `docs/06-demo/screenshots/`.
   - Commit with the message Kiro suggested.

## Validation rule IDs (use everywhere)

Every `ValidationError.rule` uses one of these IDs. Tests, fixtures, the hook and the AI retry prompt all depend on these exact strings.

| Rule ID | Meaning | data-model rule |
|---|---|---|
| `structure` | Zod structural error (wrong type, missing field, bad enum) | types |
| `schema-version` | `schemaVersion` is not `"1.0.0"` | Req 1.3 |
| `duplicate-id` | Two characters / objects / evidence / assumptions share an ID | (new, see Prompt 3) |
| `ref-missing` | A referenced ID does not exist | 1 |
| `evidence-not-visible` | Evidence has empty `visibleTo` | 2 |
| `assumption-not-exposable` | An `exposedBy` evidence item cannot be collected by any character | 3 |
| `no-multi-perspective-key` | No key assumption needs evidence from 2+ different characters | 4 |
| `curse-non-key` | `curse.requiredAssumptionIds` has a non-key assumption | 5 |
| `generated-character-count` | Generated scene does not have 2–4 characters | 6 |
| `generated-key-count` | Generated scene does not have 2–4 key assumptions | 6 |
| `generated-text-length` | A text field in a generated scene is 200+ characters | 6 |
| `generated-unknown-asset` | A generated scene uses an asset key not in the registry | Req 4.2 |

---

## Prompt 1 ⚡: Workspace + package setup

```
#task-loop

I am Person B. Run the task loop for task 1 of .kiro/specs/scene-schema/tasks.md:
"Create the packages/scene-schema workspace package with Vitest".

Details:
1. Root workspace. Person A owns the full app scaffold (deliverable S1), so check first:
   - If package.json / pnpm-workspace.yaml already exist at the root, do not change them
     except to add what this package strictly needs.
   - If they do not exist, create ONLY:
     - package.json: "name": "possessed", "private": true, "packageManager": "pnpm@9",
       scripts "test": "pnpm -r test", "typecheck": "pnpm -r typecheck"
     - pnpm-workspace.yaml listing apps/*, packages/*, services/*
     - tsconfig.base.json: strict true, noUncheckedIndexedAccess true,
       exactOptionalPropertyTypes false, module ESNext, moduleResolution Bundler,
       target ES2022, resolveJsonModule true, isolatedModules true
     - .nvmrc with 24
   - Do NOT create apps/web. Tell me at the end which root files you created so I can tell Person A.
2. packages/scene-schema:
   - package.json: name "@possessed/scene-schema", "type": "module",
     "main"/"types"/"exports" pointing at src/index.ts (no build step for now),
     scripts "test": "vitest run", "typecheck": "tsc --noEmit"
   - dependencies: zod (latest 3.x). devDependencies: vitest, typescript
   - tsconfig.json extending ../../tsconfig.base.json, include src
   - Create the layout from .kiro/specs/scene-schema/design.md: index.ts, schemas.ts,
     rules.ts, validate.ts, perception.ts, asset-registry.ts, __fixtures__/ (with a .gitkeep).
     Each file gets a one-line header comment describing its job.
   - One smoke test src/index.test.ts that imports the package and passes.
3. Run pnpm install, then pnpm -r typecheck and pnpm -r test until green.
4. Keep the existing packages/scene-schema/README.md and add a "Scripts" section.
```

---

## Prompt 2 🧠: Zod schemas for every entity

```
#task-loop

Run the task loop for task 2 of .kiro/specs/scene-schema/tasks.md
(Requirements 1.1 and 1.2).

Source of truth: docs/04-architecture/data-model.md. Match it field by field.

In packages/scene-schema/src/schemas.ts create and export:
- Vec3Schema: tuple of 3 finite numbers
- EmotionSchema: enum hurt | distracted | happy | uneasy | defensive | anxious | neutral
- BeliefStateSchema: eyeHeight (positive number), lookAt (Vec3), emotion,
  saw: { objectId: string, attention: "high" | "low" }[],
  heard: { objectId: string, clarity: "clear" | "muffled", fragment?: string }[],
  innerThought: non-empty string
- CharacterSchema: id, name, tagline, modelKey, pose, position (Vec3), belief
- SceneObjectSchema: id, label, assetKey, position (Vec3), kind: "prop" | "sound-source" | "character-part"
- EvidenceSchema: id, objectId, visibleTo: string[], title, text, iconKey
- AssumptionSchema: id, heldBy, text, anchorObjectId, exposedBy: string[] (min 1), reflection,
  importance: "key" | "optional" | "bonus"
- TimelineEventSchema: t, description, cameraHint?: string
- SceneSchema: schemaVersion (string), id (slug regex ^[a-z0-9]+(-[a-z0-9]+)*$), title,
  source: "story" | "generated",
  setting: { roomTemplate, timeLabel, description },
  frozenMoment, characters (2–5), objects, evidence, assumptions,
  curse: { requiredAssumptionIds: string[] (min 1) },
  trueTimeline (min 1), reflection: { intro, closing }

Rules:
- All IDs and text strings are non-empty (trimmed) strings.
- Use .strict() on objects so unknown fields are rejected (AI output must not sneak in extra fields).
- Export inferred types from index.ts: Scene, Character, BeliefState, SceneObject,
  Evidence, Assumption, TimelineEvent, Emotion, Vec3.
- Do not add fields that are not in data-model.md. If something is ambiguous, stop and ask me.

Tests (schemas.test.ts), at least:
- a minimal valid scene (build it with a small makeScene() test helper that later tests can reuse)
- rejects an unknown emotion
- rejects a missing required field (e.g. Character without belief)
- rejects an unknown extra field
- rejects 1 character and 6 characters
- rejects a position with 2 numbers
- accepts heard[] without fragment
```

---

## Prompt 3 🧠: validateScene, version check, duplicate IDs, PerceptionLayers

```
#task-loop

Run the task loop for tasks 3 and 7 of .kiro/specs/scene-schema/tasks.md
(Requirement 1.3 and the PerceptionLayers type), plus the duplicate-id check.

Use the rule IDs from docs/05-team/kiro-prompts/person-b-week-1.md ("Validation rule IDs").

A) validate.ts
- export const SCHEMA_VERSION = "1.0.0"
- export type ValidationError = { rule: RuleId; path: string; message: string }
- export type RuleId = union of all rule IDs from the table
- export type ValidationResult =
    | { ok: true; scene: Scene }
    | { ok: false; errors: ValidationError[] }
- export function validateScene(input: unknown): ValidationResult
  Stage 0: if input is an object with schemaVersion !== SCHEMA_VERSION, return a
           schema-version error ("expected 1.0.0, got 0.9.0"), before Zod.
  Stage 1: SceneSchema.safeParse. Convert every Zod issue into a ValidationError with
           rule "structure", path joined like "characters[1].belief.emotion".
  Stage 2: run all semantic rules from rules.ts (export an array `semanticRules`, each a
           function (scene: Scene) => ValidationError[]). Return all errors, not just the first.
- export function formatErrors(errors): string, one line per error, for logs and AI retry prompts.

B) rules.ts: add the first semantic rule, duplicateIds: IDs must be unique within
   characters, objects, evidence and assumptions. Rule "duplicate-id".
   This rule is new, so also add it as rule 0 to the "Validation rules" list in
   docs/04-architecture/data-model.md, and tell me at the end that this is a contract
   change Person A must approve.

C) perception.ts: export the PerceptionLayers type exactly as in
   .kiro/specs/scene-schema/design.md, with real types:
   characterId: string
   viewpoint: { position: Vec3; eyeHeight: number; lookAt: Vec3 }
   focus: string[]; peripheral: string[]; blindSpots: string[]
   hearing: { objectId: string; clarity: "clear" | "muffled"; fragment?: string }[]
   assumptions: { id: string; text: string; anchorObjectId: string; exposed: boolean }[]
   emotion: Emotion
   inspectables: { evidenceId: string; objectId: string; collected: boolean }[]
   Add a JSDoc comment on each field explaining what Person A renders from it
   (use docs/03-design/perspective-system.md). Export it from index.ts.

Tests: wrong version, missing version (structure error), a valid scene returns ok with the
typed scene, Zod paths are formatted correctly, several errors are returned together,
and duplicate IDs in each of the 4 collections.
```

---

## Prompt 4 🧠: Referential integrity + solvability rules

```
#task-loop

Run the task loop for tasks 4 and 5 of .kiro/specs/scene-schema/tasks.md
(Requirements 2.1, 2.2, 3.1, 3.2, 3.3). Implement each as a separate function in rules.ts
and add it to semanticRules. Rule IDs come from the "Validation rule IDs" table in
docs/05-team/kiro-prompts/person-b-week-1.md.

Task 4: referential integrity
- refMissing ("ref-missing"): check every reference:
  characters[i].belief.saw[j].objectId → objects
  characters[i].belief.heard[j].objectId → objects
  evidence[i].objectId → objects
  evidence[i].visibleTo[j] → characters
  assumptions[i].heldBy → characters
  assumptions[i].anchorObjectId → objects
  assumptions[i].exposedBy[j] → evidence
  curse.requiredAssumptionIds[i] → assumptions
  The message names the field and the missing ID: `character "riya" does not exist`.
- evidenceNotVisible ("evidence-not-visible"): visibleTo is empty.

Task 5: solvability
- assumptionNotExposable ("assumption-not-exposable"): an assumption is exposable only if
  every evidence ID in exposedBy exists AND is visible to at least one character.
  The holder may be one of those characters. Report the evidence ID that breaks it.
  Do not report again what ref-missing already reports (skip unknown IDs here).
- noMultiPerspectiveKey ("no-multi-perspective-key"): at least one key assumption must need
  evidence that comes from 2+ different characters. Definition: the union of visibleTo
  across its exposedBy evidence contains at least 2 distinct characters, AND no single
  character can see all of that evidence alone. Before coding, explain this check in
  3–4 lines in the chat with a tiny example from scene 01 (A1 needs E1 from Arjun and
  E5 from Maya).
- curseNonKey ("curse-non-key"): curse.requiredAssumptionIds contains an assumption
  whose importance is not "key".

Tests: for each rule, one valid scene and one scene that breaks only that rule, checking
the rule ID, path and that the message contains the bad ID. Plus one test where a single
character can see all evidence of every key assumption, which must fail
no-multi-perspective-key.
```

---

## Prompt 5 ⚡: Asset registry + generated-scene limits

```
#task-loop

Run the task loop for task 6 of .kiro/specs/scene-schema/tasks.md
(Requirements 4.1, 4.2).

1. asset-registry.ts exports readonly arrays plus types:
   ROOM_TEMPLATES, MODEL_KEYS, POSES, ICON_KEYS, OBJECT_ASSET_KEYS
   and export function isKnownAsset(kind, key): boolean.
   Seed values: read docs/02-product/scenes/scene-01-the-empty-chair.md and
   scene-02-the-group-project.md and create kebab-case keys for the rooms, mannequins,
   poses, props and evidence icons they mention. Always include "generic-room".
   Header comment: "Person A owns this list. Keys must match files in apps/web/public/models."
2. rules.ts, only when scene.source === "generated":
   - "generated-character-count": 2–4 characters
   - "generated-key-count": 2–4 assumptions with importance "key"
   - "generated-text-length": every user-visible string under 200 characters
     (title, frozenMoment, setting.description, taglines, innerThought, heard fragments,
     evidence title/text, assumption text/reflection, timeline descriptions,
     reflection intro/closing). Path points at the exact field.
   - "generated-unknown-asset": roomTemplate, modelKey, pose, assetKey and iconKey must
     be in the registry.
   Story scenes (source "story") skip these limits.
3. Export the registry from index.ts (the AI service will put it into its prompt later).

Tests: each limit at its boundaries (2 and 4 pass, 1 and 5 fail; 199 characters pass,
200 fail), an unknown asset fails only for generated scenes, a story scene with 5
characters still passes.
```

---

## Prompt 6 🧠: mock-scene.json for Person A

```
#task-loop

Run the task loop for task 8 of .kiro/specs/scene-schema/tasks.md.
Person A is waiting for this file to start building, so it must be valid and small.

Create packages/scene-schema/src/__fixtures__/mock-scene.json:
- schemaVersion "1.0.0", id "mock-the-borrowed-umbrella", source "story"
- setting.roomTemplate "generic-room", timeLabel like "8:12 PM"
- 2 characters with simple names (for example "neha" and "dev"), positions inside a
  6 m × 6 m room (x and z between -3 and 3, y = 0), eyeHeight around 1.6, realistic lookAt
- 4–5 objects (at least 1 "sound-source")
- Each character: 2–3 saw entries (mixed attention), 1–2 heard entries
  (one muffled with a cut-off fragment), an emotion other than neutral, an innerThought
- 3 evidence items: one visible only to character 1, one only to character 2, one to both
- 2 assumptions:
  - 1 key assumption whose exposedBy needs evidence from BOTH characters
  - 1 optional assumption
- curse.requiredAssumptionIds = the key assumption
- trueTimeline of 3–4 events, and reflection intro + closing
- Tone: a gentle everyday misunderstanding, like docs/02-product/scenes/scene-01-the-empty-chair.md.
  No violence, romance drama or sensitive topics. Perspectives differ only by
  information and assumptions (ADR-0003), never by identity.
- Only asset keys that exist in asset-registry.ts (add generic ones if needed).

Then:
- Test: validateScene(mock) returns ok with zero errors.
- Copy the file to apps/web/public/scenes/mock-scene.json (create the folders only;
  nothing else inside apps/web).
- Add a short markdown block at the end of your reply that I can paste to Person A:
  where the file is, the character IDs, which evidence is visible to whom, and how the
  key assumption is solved.
```

---

## Prompt 7 ⚡: One invalid fixture per rule

```
#task-loop

Run the task loop for task 9 of .kiro/specs/scene-schema/tasks.md.

Create packages/scene-schema/src/__fixtures__/invalid/, with one JSON file per rule ID
from the "Validation rule IDs" table in docs/05-team/kiro-prompts/person-b-week-1.md,
named <rule-id>.json (for example ref-missing.json). Each file is a copy of
mock-scene.json with exactly ONE thing broken, so it triggers only that rule.
For the generated-* rules, set source "generated".

Write src/fixtures.test.ts as a table-driven test: for every file in invalid/,
validateScene must return ok: false, and the errors must include the rule ID from the
file name. Also assert that no OTHER semantic rule fires, which proves each fixture
breaks exactly one thing. Fail the test if a rule ID has no fixture (coverage guard).

Known overlap: assumption-not-exposable can only be triggered by an evidence item with an
empty visibleTo, which always fires evidence-not-visible too (and maybe
no-multi-perspective-key). Keep an explicit ALSO_EXPECTED map in the test, e.g.
{ "assumption-not-exposable": ["evidence-not-visible", "no-multi-perspective-key"] },
and allow only those extra rules for that fixture. Do not change the rules for this.
```

---

## Prompt 8 ⚡: Kiro hook "Validate scene on save"

```
Create a Kiro agent hook for task 10 of .kiro/specs/scene-schema/tasks.md,
as described in .kiro/hooks/README.md.

- Name: Validate scene on save
- Trigger: file saved, matching apps/web/public/scenes/**/*.json and
  packages/scene-schema/src/__fixtures__/*.json (not the invalid/ folder)
- Action: validate the saved file with validateScene from @possessed/scene-schema
  (add a tiny script packages/scene-schema/scripts/validate-file.ts and a package script
  "validate": "tsx scripts/validate-file.ts" if needed).
  Report "✓ <file> is a valid scene" or a list of errors with rule, path and message,
  and suggest a fix for each error.
- Save the hook config in .kiro/hooks/.
Then tick task 10 in tasks.md and add a row to docs/06-demo/kiro-usage-log.md.
```

**Test the hook for the judges.** Open `apps/web/public/scenes/mock-scene.json`, change one `objectId` to a wrong ID and save. Take a screenshot of the hook catching it, then undo and save again.

---

## Prompt 9 🧠: Scene loader + store skeleton (S8)

```
#task-loop

Run the task loop for deliverable S8 in docs/05-team/work-split.md.
Follow AGENTS.md §3 (folders), §7 (state) and §8 (engine).

First check whether Person A has already created apps/web. If not, create ONLY
apps/web/package.json (name "@possessed/web", private, type module, scripts test +
typecheck, deps zustand + @possessed/scene-schema workspace:*, devDeps vitest +
typescript), apps/web/tsconfig.json with the path alias @/* → src/*, and the folders
below. Do not set up Vite or React. That is Person A's S1, and they will merge into this.

1. src/engine/scene-loader.ts (shared, pure TS):
   - export class SceneLoadError extends Error { errors: ValidationError[] }
   - export function loadScene(json: unknown): Scene. It calls validateScene and throws
     SceneLoadError with formatErrors() in the message when invalid.
2. src/state/slices/scene-slice.ts (mine):
   - state: sceneId: string | null, scene: Scene | null, mode: Mode, previousMode: Mode | null,
     loadError: string | null
   - Mode = "title" | "ghost" | "possessed" | "grimoire" | "curse-lifted" | "reflection" | "your-story-input"
   - ALLOWED_TRANSITIONS table exactly from AGENTS.md §7. grimoire returns to previousMode.
   - setMode(next): illegal transitions throw in dev (import.meta.env?.DEV) and are ignored in prod
   - loadSceneFromUrl(url): fetch → loadScene → set scene + mode "ghost"; on failure set loadError
   - setScene(scene: Scene) for already-validated scenes (tests, Your Story mode)
3. src/state/slices/evidence-slice.ts (mine): collectedEvidenceIds: Set<string>,
   exposedAssumptionIds: Set<string>, resetProgress(). Leave TODO(B1/B2) markers for
   collectEvidence and challenge (those come in week 2).
4. src/state/slices/possession-slice.ts and settings-slice.ts (Person A's): typed EMPTY
   stubs only. possessedId: string | null; settings: { calmMode, muted, highContrast } all
   false. Each file starts with "// TODO(A): owned by Person A".
5. src/state/store.ts: one store, useGameStore = create<GameState>()((...a) => ({ ...slices })),
   plus resetGameStore() for tests. src/state/selectors.ts: selectMode, selectScene,
   selectCollectedEvidenceIds.

Tests: loadScene with mock-scene.json (ok) and with an invalid fixture (throws, rule IDs in
the message); every allowed transition succeeds; one illegal transition (title → grimoire)
is rejected; grimoire → previous mode; loadSceneFromUrl with a mocked fetch, success and failure.
```

---

## Prompt 10 ⚡: CI on GitHub (S9)

```
#task-loop

Run the task loop for deliverable S9 in docs/05-team/work-split.md.

Create .github/workflows/ci.yml:
- on: pull_request, and push to main
- one job "check" on ubuntu-latest: checkout, pnpm/action-setup, actions/setup-node
  (node-version-file .nvmrc, cache pnpm), pnpm install --frozen-lockfile,
  pnpm -r typecheck, pnpm -r test, and a step "Validate scenes" that runs the validate
  script on every apps/web/public/scenes/*.json
- lint step only if a root lint script exists (otherwise leave a commented-out step)
Also add a "CI" status badge line to the top of README.md.
Verify locally by running the same commands in order and report the results.
```

---

## Prompt 11 🧠: End-of-week audit

```
Audit everything built this week against the specs. Do not write new features.

1. For each requirement in .kiro/specs/scene-schema/requirements.md, list the test(s)
   that prove it, as a table: requirement → test name → passing?. Flag any gap.
2. Compare packages/scene-schema/src with docs/04-architecture/data-model.md field by field,
   and list any mismatch.
3. Check AGENTS.md §11 for all the code written this week.
4. Run pnpm -r typecheck and pnpm -r test, and report the counts.
5. Fix small gaps directly (task loop rules apply). List bigger ones for me.
6. Write a 5-line "Week 1 done" note I can send to Person A: what is ready, where,
   and what they need to do with it.
```

---

Week 2 (Evidence & inspect, Grimoire, Kiro hooks) prompts come after this week is green.
