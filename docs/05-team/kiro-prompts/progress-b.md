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
- [ ] typecheck + test counts
- [ ] Requirement to test tables
- [ ] AGENTS.md §11 checklist
- [ ] Spec tasks + progress ticked
- [ ] Usage log + feature checklist
- [ ] Final summary
- [ ] Phase 7 commit
