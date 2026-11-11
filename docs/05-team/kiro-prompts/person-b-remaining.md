# Kiro plan: Person B, everything after Week 1 (one session)

This file is the **complete build plan for Person B's remaining work**, written to be run by Kiro in **one long session**. Kiro works through the phases in order, uses the task loop (`.kiro/steering/task-loop.md`) for every task, commits locally after each phase, and keeps a progress file so the work can resume if the session is interrupted.

Start it with the kickoff prompt at the bottom of this file.

---

## Global rules for this session

1. **Task loop for every task:** plan → tests → code → `pnpm -r typecheck` + `pnpm -r test` → fix (max 5 rounds) → self-review → tick → log.
2. **Progress file:** create `docs/05-team/kiro-prompts/progress-b.md` at the start with every phase and task below as a checkbox. Tick each one as it finishes and add a one-line note (tests passing, fix rounds). **If the session is restarted, read this file first and continue from the first unticked item.**
3. **Local commits, never push:** at the end of each phase run `git add -A` and `git commit -m "<conventional message>"`. **Never run `git push`** and never touch remotes.
4. **Ownership (AGENTS.md §2):** only edit Person B's files plus their tests. Do **not** edit `possession-slice.ts`, `settings-slice.ts`, `features/{title,ghost-view,possession,perception,audio}`, `engine/perception.ts`. If something from Person A is needed, add a `TODO(A):` note in your own file and list it in the final summary.
5. **Shared areas** (`store.ts`, `selectors.ts`, `scene-loader.ts`, `packages/scene-schema`, `design-system`, `world/core`, `AGENTS.md`): only minimal additions, each listed in the final summary under "Needs Person A approval".
6. **Engine is pure TypeScript.** No React, Three.js, DOM, `window`, `localStorage`, `fetch`, `Date.now()` or randomness inside `apps/web/src/engine`. Inject clocks, storage and random sources.
7. **Stop and ask** only for the reasons in `task-loop.md`. Otherwise keep going until the last phase is done.
8. **Log:** one row per phase in `docs/06-demo/kiro-usage-log.md`.

---

## Phase 1: Evidence, exposure and curse logic (engine + state)

Spec: `.kiro/specs/evidence-and-curse/` (requirements + design), tasks 1–5.

**1.1 `apps/web/src/engine/evidence.ts`**
- `canInspect(scene, characterId, evidenceId): boolean` is true only if the evidence exists and `characterId ∈ visibleTo`.
- `collectEvidence(progress, evidenceId): Progress` is an idempotent add that returns a new object and never mutates.
- Define `Progress = { collectedEvidenceIds: ReadonlySet<string>; exposedAssumptionIds: ReadonlySet<string>; visitedCharacterIds: ReadonlySet<string> }` in `engine/progress.ts` and export `emptyProgress()`.
- Tests, including the **leak rule**: for every character × evidence pair in `mock-scene.json`, `canInspect` must equal `visibleTo.includes(character)`.

**1.2 `apps/web/src/engine/exposure.ts`**
- `challenge(scene, progress, assumptionId, evidenceIds): ChallengeResult`, where
  `ChallengeResult = { result: "exposed" } | { result: "incomplete"; hint: string } | { result: "wrong"; hint: string } | { result: "already-exposed" }`.
  - **exposed:** the provided set ⊇ `exposedBy`
  - **incomplete:** some overlap with `exposedBy`, but not all. Hint: "Someone else saw more of this…"
  - **wrong:** no overlap. Hint: "This doesn't touch that belief."
  - Evidence the player has not collected is ignored, as if it were not provided.
- `visibleAssumptions(scene, progress)` returns only assumptions whose `heldBy` is in `visitedCharacterIds` (Req 2.3).
- `nextHint(scene, progress): Hint | null` checks in this order:
  1. an unvisited character: `{ kind: "visit-character", characterId }`
  2. an uncollected evidence item needed for the first unexposed key assumption: `{ kind: "find-evidence", objectId, characterId }`, where `characterId` is someone who can see it
  3. a ready-to-challenge key assumption: `{ kind: "try-challenge", assumptionId }`

  Returns `null` when the curse is lifted. Hint text lives in the UI copy, not in the engine.

**1.3 `apps/web/src/engine/curse.ts`**
- `isCurseLifted(scene, progress): boolean`, true if every `curse.requiredAssumptionIds` is exposed.
- `exposureReport(scene, progress)` returns, for the reflection screen, a list of `{ assumption, evidence: Evidence[], reflection }` for each exposed assumption, in scene order.

**1.4 State: `apps/web/src/state/slices/evidence-slice.ts`** (replace the TODO stubs)
- Add `visitedCharacterIds` here (progress belongs to B), with the action `markVisited(characterId)`. Leave a `TODO(A): call markVisited from requestPossession` note, and list it for Person A.
- `inspect(evidenceId)`: reads `possessedId` from the store. It only collects when `canInspect` is true and returns `"collected" | "already-collected" | "not-visible"`.
- `challenge(assumptionId, evidenceIds)`: calls the engine. On `exposed` it adds to `exposedAssumptionIds`. If the curse is now lifted, it calls `setMode("curse-lifted")` and saves the completion flag. Returns the `ChallengeResult`.
- `lastProgressAt: number` is updated on visit, collect and expose, using an injected clock (`setClock(fn)` for tests). `requestHint()` returns `nextHint(...)`. The 90 s idle timer itself lives in the Grimoire/HUD UI hook in Phase 6.
- Completion flag: `state/completion-storage.ts` with `markSceneCompleted(sceneId)` and `isSceneCompleted(sceneId)`. Wrap `localStorage` in try/catch and allow injecting a memory storage for tests. Key: `possessed:completed:<sceneId>`.
- `resetProgress()` clears everything for a replay.
- Add selectors to `selectors.ts`: `selectCollectedEvidence` (full Evidence objects), `selectVisibleAssumptions`, `selectIsCurseLifted`, `selectExposureReport`.

Tests: engine unit tests for every outcome, plus store tests: inspect → challenge → curse-lifted mode switch, completion flag written, reset.

Commit: `feat(curse): add evidence, exposure and curse logic with store actions`

---

## Phase 2: Scene 1 full JSON (`scene-01-the-empty-chair.json`)

Source: `docs/02-product/scenes/scene-01-the-empty-chair.md`. Write `apps/web/public/scenes/scene-01-the-empty-chair.json`.

- **B's sections, written properly:** evidence E1–E6, assumptions A1–A6 with exact texts and reflection lines from the doc, `curse.requiredAssumptionIds` = A1–A4, `trueTimeline` from the "true timeline" table (with `cameraHint`s like `"kitchen-doorway"`), `reflection.intro` and `closing`.
- **Person A's sections, drafted from the doc:** characters Maya, Arjun, Riya and Kabir with `belief` (saw, heard, emotion, innerThought), positions and asset keys. Add a top-level note in the progress file and the final summary: "Belief states, positions and asset keys are drafted from the scene doc and need Person A's review." Use believable positions in a 7 m × 6 m apartment, with y = 0 and eye height ~1.6 (1.2 for sitting Kabir).
- **A6 (bonus) "Not my place to say anything":** the schema needs at least one evidence ID, so use `exposedBy: ["E2"]` (Kabir's own view of the doorway: he held the missing piece). Mention this choice in the summary.
- Check: the scene satisfies `no-multi-perspective-key` (A1 needs E1 from Arjun + E2 from Kabir).
- Asset keys must exist in `asset-registry.ts`. Add missing ones, listed for Person A.
- Test `apps/web/src/engine/scene-01.test.ts`: the file passes `validateScene`; play it through in the engine (visit all four → collect each evidence as the right character → challenge A1–A4 → curse lifted); A5 and A6 are not required.

Commit: `feat(content): add full Scene 1 "The Empty Chair"`

---

## Phase 3: Scene 2 full JSON (`scene-02-the-group-project.json`)

Source: `docs/02-product/scenes/scene-02-the-group-project.md` (read it completely). Write `apps/web/public/scenes/scene-02-the-group-project.json`.

- 3 characters (Zoya, Dev, Sam), classroom at 3:15 PM, frozen moment "Sam's thumb is above the send button".
- Evidence E1–E4 and assumptions from the doc. Where the doc is only an outline (for example Sam's required evidence or the reflection lines), write content in the same calm, non-judging tone as Scene 1, and list every invented piece in the summary.
- Satisfies all validation rules, including `no-multi-perspective-key`.
- Same playthrough test as Scene 1 (`scene-02.test.ts`).
- Update the doc's status line to "Content written (JSON), art pending".

Commit: `feat(content): add Scene 2 "The Group Project"`

---

## Phase 4: Your Story mode service (`services/scene-ai`)

Spec: `.kiro/specs/your-story-mode/` (requirements + design), tasks 1–7. Hosting is **not decided**, so build a framework-agnostic handler plus a tiny local dev server.

**4.1 Package setup:** `services/scene-ai/package.json` (`@possessed/scene-ai`, type module, scripts `test`, `typecheck`, `dev`, `eval`), tsconfig extending the base, and deps: `@anthropic-ai/sdk` (latest), `zod`, `@possessed/scene-schema` (workspace). Add `.env.example` with `ANTHROPIC_API_KEY=`, `RATE_LIMIT_PER_HOUR=10`, `SCENE_AI_MODEL=claude-sonnet-5-5`. Never read or print a real key in logs.

**4.2 `src/handler.ts`:** `handleGenerateScene(body: unknown, ctx: { ip: string }, deps: Deps): Promise<Response>`.
- `Deps = { claude: ClaudeClient; now: () => number; rateLimiter: RateLimiter }`. `ClaudeClient` is a small interface (`complete(system, messages): Promise<string>`), so tests use a fake. The real implementation in `src/claude.ts` uses the SDK with model from `SCENE_AI_MODEL`.
- Response union exactly as in design.md: `scene | support | error`, plus an HTTP status.
- Request validation with Zod: description 20–800 characters, 2–4 non-empty unique names (Req 1.2).

**4.3 `src/rate-limit.ts`:** in-memory sliding window per IP, `RATE_LIMIT_PER_HOUR` default 10, injectable clock (Req 3.4). Over the limit returns an `error` with a friendly message and status 429.

**4.4 `src/safety/`:**
- `keywords.ts`: a fast pre-filter for clear self-harm, abuse and violence terms. A match goes straight to support.
- `classify.ts`: a Claude classification call returning `ok` or `support`. **Fail closed:** any error or unparseable answer leads to `support` (or `error`), never to generation (Req 2.1).
- `resources.ts`: support message plus resource links (general, international: for example findahelpline.com; India: Tele-MANAS 14416). Calm, caring tone.
- Never store user text (Req 2.2). No logging of the description, only lengths and outcome.

**4.5 `src/prompts/`:**
- `system.md`: product rules (no villains, no judging real people, perspectives differ only by information and assumptions per ADR-0003, everyday tone, reflection text phrased as **questions**, Req 4.3), output rules (one JSON object matching the schema, `source: "generated"`, 2–4 characters, 2–4 key assumptions, every text under 200 characters, only the given asset keys, `setting.roomTemplate: "generic-room"`).
- `few-shot-empty-chair.json`: a reduced Scene 1 (3 characters, 2 key assumptions) that itself passes `validateScene` with `source: "generated"` (add a test for this).
- `repair.md`: the retry instruction, containing `formatErrors(errors)`.
- `build-prompt.ts`: injects the asset registry (`ROOM_TEMPLATES`, `MODEL_KEYS`, `POSES`, `OBJECT_ASSET_KEYS`, `ICON_KEYS`) and the user's people names.

**4.6 `src/generate.ts`:** call Claude, extract the JSON (tolerate code fences), `validateScene`. On failure retry **once** with the repair prompt plus errors. Fail again leads to `error` (Req 3.2). A soft check that every reflection string ends with "?" also triggers the single repair. Generated character names must be the user's names.

**4.6b Claude API rules for `claude-sonnet-5-5` (the real client in `src/claude.ts` must follow these, or the API returns 400):**
- Do **not** send `temperature`, `top_p` or `top_k`: non-default values return 400 on this model.
- Do **not** send `thinking: { type: "disabled" }` or `budget_tokens`: both return 400. For the safety classifier, send `thinking: { type: "between_tools" }` (no other field next to it) and `output_config: { effort: "low" }`. For generation, omit `thinking` and use `output_config: { effort: "medium" }`.
- No assistant prefill (a last message with role `assistant` returns 400). Ask for JSON in the system prompt and parse the reply.
- Always check `stop_reason` before reading `content`: `"refusal"` → treat the classifier as `support` and generation as `error`; `"max_tokens"` → treat as a failed attempt (it goes to the single repair retry). Read text only from blocks with `type === "text"`.
- Enable server-side refusal fallback: call `client.beta.messages.create({ ..., betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })`.
- `max_tokens`: 256 for the classifier, 16000 for generation. The SDK `timeout` option is in **milliseconds** (30_000).
- Error handling uses the SDK's typed classes (`Anthropic.RateLimitError`, `Anthropic.APIError`, …), never string matching. Rate limit or 5xx → friendly `error` response.
- Keep the fake `ClaudeClient` interface for tests, and add unit tests for the mapping above (refusal, max_tokens, non-text blocks) using fake SDK responses.

**4.7 `src/dev-server.ts`:** `node:http` server on port 8787 serving `POST /api/generate-scene`, reading `.env` if present. `pnpm --filter @possessed/scene-ai dev`.

**4.8 Tests (Vitest, fake Claude, no network):** request validation; rate limit (10 OK, 11th 429, resets after an hour with a fake clock); keyword support; classifier fail-closed; valid first try; invalid then repaired; invalid twice → error; fenced JSON; reflection-question repair; few-shot example valid; no user text in logs (spy on console).

**4.9 Eval:** `services/scene-ai/test-prompts.json` with 20 situations (friends, family, school, work, roommates), **including 3 that must return `support`**. `scripts/eval.ts` (`pnpm --filter @possessed/scene-ai eval`) runs them against the real API **only if `ANTHROPIC_API_KEY` is set**. It reports valid rate (first try / after repair), support accuracy and p90 latency, and writes `services/scene-ai/eval-results.md`. If no key is set, print how to run it and skip. Do not fail the session.

**4.10 Docs:** update `services/scene-ai/README.md` (how to run dev server, tests and eval, and the env vars) and `docs/04-architecture/architecture.md` if needed.

Commit: `feat(your-story): add scene-ai service with safety, generation, repair and eval`

---

## Phase 5: Kiro hooks

Look at how the existing "Validate scene on save" hook is stored in `.kiro/hooks/` and create the new hooks **in exactly the same format** (the one Kiro shows in its Agent Hooks panel). From `.kiro/hooks/README.md`:

1. **Evidence leak check.** Trigger: save of `apps/web/public/scenes/**/*.json`, `apps/web/src/features/**`, `apps/web/src/world/**`. Agent prompt: check that no evidence or assumption is rendered, outlined or listed for characters outside `visibleTo` / `heldBy`, and flag any rendering code that reads `belief` or `visibleTo` directly instead of `PerceptionLayers`. Report file, line and fix. Do not edit.
2. **Schema/doc sync.** Trigger: save of `packages/scene-schema/src/**`. Agent prompt: compare the schemas and rules with `docs/04-architecture/data-model.md` and propose a doc update if they differ.

Update `.kiro/hooks/README.md` (status: active) and tick B's hook items in the spec tasks. Commit: `chore(kiro): add evidence leak check and schema/doc sync hooks`

---

## Phase 6: UI for B's features (only if Person A's base exists)

**Gate:** first check that `apps/web/src/design-system/index.ts`, `apps/web/src/world/core/index.ts` and a working Vite + React app (`pnpm --filter @possessed/web dev` builds) exist.

- **If they do NOT exist:** skip this phase. Write `docs/05-team/kiro-prompts/person-b-ui-todo.md` listing every UI component below with its props, the store selectors and actions it uses, and its copy strings, so it can be built quickly later. Then go to Phase 7. **Do not build your own buttons, panels or canvas.**
- **If they exist**, build with design-system primitives and tokens only (AGENTS.md §4–§7), with tests (Vitest + Testing Library), a calm-mode branch and keyboard support:
  - `features/inspect/`: `InspectOutline` (candle glow on `PerceptionLayers.inspectables` that are not collected, registered with `EffectsBudget`), click/Enter to `inspect`, collect effect, evidence toast. Prompt in `HudSlot bottomCenter`.
  - `features/grimoire/`: `GrimoireScreen` (`mode === "grimoire"`, `G` toggles), evidence cards left (`Card variant="evidence"`), visible assumptions right grouped by character (`Card variant="assumption"`, exposed state), drag-to-challenge plus the non-drag flow (select evidence → select assumption → "Challenge"), shatter (fragments drift upward, 0.8 s; calm mode: fade + crack), gentle bounce + hint text, 90 s idle hint hook using `requestHint()`, `GrimoireButton` in `HudSlot bottomRight` with the count.
  - `features/curse-lifted/`: colour flood (3 s), camera rail over `trueTimeline` using `cameraHint`s, then `ReflectionScreen` from `selectExposureReport` (assumption, evidence, reflection), replay / next scene / Your Story buttons. Calm mode: crossfades.
  - `features/your-story/`: input screen with the disclaimer first (Req 1.1), form (20–800 characters, 2–4 names), themed loading ("the ghost gathers memories…"), error state that keeps the text, support screen, "Possible perspectives, imagined by AI" label in HUD and reflection, and `generic-room` with the prop slots from design.md (table, door, window, sofa, phone, note, gift, laptop, bag) registered with `RoomLoader`.
  - Register screens in `app/screens.ts` (one line each).

Commit: `feat(grimoire): ...`, `feat(inspect): ...` etc., one commit per feature.

---

## Phase 7: Final audit and handover

1. Run `pnpm -r typecheck` and `pnpm -r test`, and report the counts.
2. For every requirement in `evidence-and-curse` and `your-story-mode`, a table: requirement → test(s) → passing. Fix small gaps.
3. Run the AGENTS.md §11 checklist over everything built in this session.
4. Tick all finished items in `.kiro/specs/*/tasks.md` and `progress-b.md`.
5. Update `docs/06-demo/kiro-usage-log.md` and the feature checklist at its bottom.
6. Final summary in chat:
   - what is done
   - what is skipped and why (for example UI gate, eval without an API key)
   - **"Needs Person A approval"** list
   - **"Person A must do"** list (for example `markVisited`, belief-state review, asset keys)
   - a short message I can send to Person A.

Commit: `docs: person B handover and audit`

---

## Kickoff prompt (paste this into one new Kiro session)

```
#task-loop

I am Person B. Run the complete plan in docs/05-team/kiro-prompts/person-b-remaining.md
in this single session: Phase 1 through Phase 7, in order, without stopping between
phases or tasks.

- First create docs/05-team/kiro-prompts/progress-b.md from the plan, and keep it updated.
- Follow the "Global rules for this session" at the top of the plan exactly.
- Use the task loop for every task. Commit locally after each phase. NEVER run git push.
- Only stop for the "Stop and ask" reasons in .kiro/steering/task-loop.md.
- If you run low on context, update progress-b.md and continue from the first unticked item.
- At the very end, give me the Phase 7 summary.
```

**If the session stops halfway**, open a new session and send:

```
#task-loop
Continue the plan in docs/05-team/kiro-prompts/person-b-remaining.md.
Read docs/05-team/kiro-prompts/progress-b.md first and continue from the first unticked item.
```
