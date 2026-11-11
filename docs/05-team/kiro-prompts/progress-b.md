# Progress: Person B remaining plan

Source plan: `docs/05-team/kiro-prompts/person-b-remaining.md`. If the session restarts, read this file first and continue from the first unticked item.

Notes:`n- `pnpm -r typecheck` can run out of memory when packages run in parallel; run `pnpm --filter <pkg> typecheck` per package.
- Shell stdout is not captured in this environment. Commands are run with output redirected to a temp file, then read back.
- Belief states, positions and asset keys in Scene 1 are drafted from the scene doc and need Person A's review.

## Phase 1: Evidence, exposure and curse logic
- [x] 1.1 `engine/progress.ts` + `engine/evidence.ts` (canInspect, collectEvidence, leak-rule test) (11 tests)
- [x] 1.2 `engine/exposure.ts` (challenge, visibleAssumptions, nextHint) (21 tests)
- [x] 1.3 `engine/curse.ts` (isCurseLifted, exposureReport) (8 tests)
- [x] 1.4 State: `evidence-slice.ts`, `completion-storage.ts`, selectors (30 tests, 0 fix rounds; web total 97)
- [x] Phase 1 commit

## Phase 2: Scene 1 JSON
- [x] `scene-01-the-empty-chair.json` (validates via CLI; belief states/positions/asset keys drafted for Person A review; A6 uses exposedBy ["E2"]; timeline cameraHints are object ids)
- [x] `engine/scene-01.test.ts` playthrough (18 tests, 0 fix rounds; web total 115)
- [x] Phase 2 commit

## Phase 3: Scene 2 JSON
- [x] `scene-02-the-group-project.json` (validates via CLI; invented content listed in final summary)
- [x] `engine/scene-02.test.ts` playthrough (16 tests, 1 fix round; web total 132)
- [x] Scene doc status line updated
- [x] Phase 3 commit

## Phase 4: Your Story service (`services/scene-ai`)
- [x] 4.1 Package setup
- [x] 4.2 `handler.ts`
- [x] 4.3 `rate-limit.ts`
- [x] 4.4 `safety/`
- [x] 4.5 `prompts/`
- [x] 4.6 `generate.ts` + 4.6b `claude.ts` (followed 4.6b exactly; unit-tested)
- [x] 4.7 `dev-server.ts` (smoke-tested: 400, 502 without key, 200 support, 404)
- [x] 4.8 Tests (179 tests in scene-ai, 1 fix round: eval set had 19 prompts)
- [x] 4.9 Eval script + test prompts (skipped run: no ANTHROPIC_API_KEY)
- [x] 4.10 Docs
- [x] Phase 4 commit

## Phase 5: Kiro hooks
- [x] Evidence leak check hook
- [x] Schema/doc sync hook
- [x] Hooks README updated (no remaining B hook items in the specs; scene-schema task 10 was already ticked)
- [x] Phase 5 commit

## Phase 6: UI (gated on Person A's base)
- [x] Gate check: FAILED (no design-system, world/core or Vite app); UI skipped
- [x] Wrote `person-b-ui-todo.md` (gate failed, no UI built)
- [x] Phase 6 commit

## Phase 7: Final audit and handover
- [x] typecheck + test counts (453 tests: 141 schema, 133 web, 179 scene-ai; typecheck green)
- [x] Requirement to test tables (Phase 7 audit, below)
- [x] AGENTS.md §11 checklist (below)
- [x] Spec tasks + progress ticked
- [x] Usage log + feature checklist
- [x] Final summary
- [x] Phase 7 commit


## Phase 7 audit

Test counts: scene-schema 141, web 133, scene-ai 179 = 453 passing. `pnpm --filter <pkg> typecheck` is green for all three. Note: `pnpm -r typecheck` ran out of memory on this machine when the packages ran in parallel; `pnpm -r --workspace-concurrency=1 typecheck` passes. There is no lint script, so lint was not run.

### evidence-and-curse

| Req | Covered by | Status |
|---|---|---|
| 1.1 Inspect adds evidence for a viewer in `visibleTo` | `evidence.test.ts` canInspect + leak rule; `evidence-slice.test.ts` inspect | Logic passing. Collect effect is UI (pending) |
| 1.2 No double add | `evidence.test.ts` collectEvidence idempotent; slice "already-collected" | Passing |
| 2.1 All `exposedBy` exposes | `exposure.test.ts` challenge; slice challenge; scene-01/02 playthroughs | Logic passing. Shatter is UI (pending) |
| 2.2 Incomplete or wrong returns a hint, no penalty | `exposure.test.ts` incomplete/wrong; slice "changes nothing" | Logic passing. Bounce-back is UI (pending) |
| 2.3 Only visited characters' assumptions | `exposure.test.ts` visibleAssumptions; slice selectors; scene-01/02 | Passing |
| 2.4 Non-drag flow | `challenge(assumptionId, evidenceIds)` takes a plain set | Engine ready. Flow is UI (pending) |
| 3.1 Curse lifts when all required exposed | `curse.test.ts`; slice mode switch; playthroughs | Logic passing. Sequence is UI (pending) |
| 3.2 Reflection with assumption, evidence, reflection | `curse.test.ts` exposureReport; selector test | Data passing. Screen is UI (pending) |
| 3.3 Completion flag in localStorage | `evidence-slice.test.ts` completion storage + flag on lift (in and out of Grimoire) | Passing |
| 4.1 Hint after 90 s idle | `exposure.test.ts` nextHint; slice requestHint, lastProgressAt | Logic passing. The 90 s timer hook is UI (pending) |

### your-story-mode

| Req | Covered by | Status |
|---|---|---|
| 1.1 Disclaimer first | UI | Pending (spec in `person-b-ui-todo.md`) |
| 1.2 20-800 characters, 2-4 names | `handler.test.ts` request validation (19/20/800/801, 1/5 people, empty, duplicates) | Passing |
| 1.3 Keep text on failure | Service error messages say the text is kept; form behaviour is UI | Service passing. Form pending |
| 2.1 Support for self-harm, abuse, violence | `safety.test.ts` keywords + classifier fail-closed; `handler.test.ts` safety | Passing |
| 2.2 No storage of user text | `handler.test.ts` privacy (console spies, injected log, error bodies) | Passing |
| 3.1 Scene passes `validateScene` as generated | `generate.test.ts`, `handler.test.ts`, `prompts.test.ts` few-shot | Passing |
| 3.2 One repair, then error | `generate.test.ts` repair / twice-invalid / truncated; `handler.test.ts` | Passing |
| 3.3 p90 under 20 s | `scripts/eval.ts` | **Not measured** (no API key) |
| 3.4 10 per IP per hour | `rate-limit.test.ts`; `handler.test.ts` 429 + Retry-After | Passing |
| 3.5 90 percent valid on 20 prompts | `test-prompts.json` (20, 3 support) + `test-prompts.test.ts`; `scripts/eval.ts` | **Not measured** (no API key) |
| 4.1, 4.2 Generic room, AI label | UI | Pending |
| 4.3 Reflection as questions | `generate.test.ts` question repair; `prompts.test.ts` | Passing |
| 4.6b Claude API rules | `claude.test.ts` (37 tests) | Passing |

### AGENTS.md section 11

- Only touched B's areas plus tests. Shared: `state/selectors.ts` (additions only), `pnpm-workspace.yaml` (pnpm added `minimumReleaseAgeExclude` for `@anthropic-ai/sdk@1.8.0`), `pnpm-lock.yaml`.
- No raw hex, px, duration or z-index: no feature UI was written.
- Calm-mode branch: no animations were written. Specified in `person-b-ui-todo.md`.
- Rendering reads `PerceptionLayers`: no rendering code written. The leak-check hook now guards this.
- No `any`, `@ts-ignore` or `console.log`; engine has no React, Three.js, DOM, `fetch`, `Date.now()` or randomness; no secrets.
- Spec tasks ticked. Open: evidence-and-curse 7-12 (UI); your-story-mode 6 (results) and 8-12 (UI).
- Conventional Commits used, one per phase.
