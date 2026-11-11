# Kiro Usage Log

A running log of how Kiro is used during the build. It becomes the "How we used Kiro" section of the Devpost submission. **Add an entry whenever Kiro meaningfully helps, and include a screenshot when possible** (save it in `docs/06-demo/screenshots/`).

| Date | Who | Kiro feature | What we did | Outcome | Screenshot |
|---|---|---|---|---|---|
| 2026-11-07 | B | Steering | Created `product.md`, `tech.md`, `structure.md`, `visual-language.md` | Shared context for both members and for Kiro | — |
| 2026-11-07 | B | Specs | Drafted requirements, design and tasks for 4 features | Build plan in Kiro's spec format | — |
| 2026-11-11 | B | Specs + Steering | Task loop on scene-schema task 1: workspace root files and `@possessed/scene-schema` package with Vitest | 1 test passing, typecheck green, 3 fix rounds (pnpm 12 build-script approval) | — |
| 2026-11-11 | B | Specs + Steering | Task loop on scene-schema task 2: strict Zod schemas for all entities, inferred types, `makeScene()` test helper | 16 new tests (17 total) passing, typecheck green, 0 fix rounds | — |
| 2026-11-11 | B | Specs + Steering | Task loop on scene-schema tasks 3 and 7: `validateScene` (version, structure, semantic stages), `duplicate-id` rule, `formatErrors`, `PerceptionLayers` type | 13 new tests (30 total) passing, typecheck green, 2 fix rounds (`structuredClone` missing from lib) | — |
| 2026-11-11 | B | Specs + Steering | Task loop on scene-schema tasks 4 and 5: referential integrity, evidence visibility, exposability, multi-perspective key and curse-key rules | 29 new tests (59 total) passing, typecheck green, 2 fix rounds (earlier test conflicted with new ref rules) | — |
| 2026-11-11 | B | Specs + Steering | Task loop on scene-schema task 6: asset registry seeded from scenes 01 and 02, generated-scene limits (character count, key count, text length, unknown asset) | 39 new tests (98 total) passing, typecheck green, 0 fix rounds | — |
| 2026-11-11 | B | Specs + Steering | Task loop on scene-schema task 8: `mock-scene.json` (neha and dev, borrowed umbrella) copied to `apps/web/public/scenes/` for Person A | 6 new tests (104 total) passing, typecheck green, 1 fix round (noUncheckedIndexedAccess on JSON tuple) | — |
| 2026-11-11 | B | Specs + Steering | Task loop on scene-schema task 9: 12 invalid fixtures (one per rule ID) and a table-driven `fixtures.test.ts` with an exhaustive coverage guard | 37 new tests (141 total) passing, typecheck green, 0 fix rounds | — |
| 2026-11-11 | B | Hooks | Created "Validate scene on save" hook (`.kiro/hooks/validate-scene-on-save.json`) plus `validate-file.ts` CLI; checked the CLI on the valid mock and on a broken fixture | Valid file reports ✓, broken file reports rule, path and fix; 141 tests still passing, 1 fix round (relative paths under pnpm, fixed with INIT_CWD) | — |
| 2026-11-11 | B | Specs + Steering | Task loop on S8: `apps/web` package skeleton, `engine/scene-loader.ts`, single Zustand store with scene, evidence, possession and settings slices, `mode` state machine | 27 new tests (168 total) passing, typecheck green, 1 fix round (zustand needs `react` installed) | — |
| 2026-11-11 | B | Specs + Steering | Task loop on S9: `.github/workflows/ci.yml` (install, typecheck, test, validate every scene) and CI badge in README | Same commands run locally: typecheck green, 168 tests passing, mock scene valid, 0 fix rounds | — |
| 2026-11-11 | B | Specs + Steering | End-of-week audit: requirement-to-test table, field-by-field check against `data-model.md`, AGENTS.md §11 review | 168 tests passing, typecheck green, 1 doc gap fixed (rule 7 `generated-unknown-asset` added to `data-model.md`) | — |
| 2026-11-11 | B | Specs + Steering | Phase 1 (evidence-and-curse tasks 1-5): `progress`, `evidence`, `exposure`, `curse` engine modules, evidence slice (`inspect`, `challenge`, `markVisited`, `requestHint`), completion storage, memoized selectors | 70 new tests (97 web, 238 total) passing, typecheck green, 0 fix rounds | — |
| 2026-11-11 | B | Specs + Steering | Phase 2 (evidence-and-curse task 6): full Scene 1 JSON (4 characters, E1-E6, A1-A6, timeline, reflection) plus engine playthrough test | 18 new tests (115 web) passing, typecheck green, scene validator CLI green, 0 fix rounds | - |
| 2026-11-11 | B | Specs + Hooks | Phase 3: full Scene 2 JSON (Zoya, Dev, Sam; classroom 3:15 PM) plus playthrough test; validate-on-save hook ran on the new file; new viewer-perceives-evidence-object test caught Zoya missing her laptop in her belief state | 17 new tests (132 web) passing, typecheck green, 1 fix round (content, not test) | - |
| 2026-11-11 | B | Specs + Steering | Phase 4 (your-story-mode tasks 1-7): services/scene-ai with handler, rate limit, keyword and Claude safety screen, prompts, single-repair generation, real Claude client following the claude-sonnet-5-5 API rules, dev server, 20-prompt eval | 179 scene-ai tests (452 workspace) passing, typecheck green, 1 fix round; eval not run (no API key) | - |
| 2026-11-11 | B | Hooks | Phase 5: created Evidence leak check and Schema/doc sync hooks in the same format as Validate scene on save; README status updated | Both hooks created; not yet triggered (they load on the next session start) | - |
| 2026-11-11 | B | Specs | Phase 6: checked the gate for Person A's base (design-system, world/core, Vite app); not present, so wrote a UI to-do with every component, props, store API and copy string instead of building UI | UI skipped by the plan's gate; no code changed | - |
| 2026-11-11 | B | Specs + Steering | Phase 7: final audit with requirement-to-test tables and AGENTS.md section 11 check; added one missing test (completion flag when the curse lifts outside the Grimoire) | 453 tests passing (141 schema, 133 web, 179 scene-ai), typecheck green, 0 fix rounds | — |
| 2026-11-12 | B | — (Claude Code, not Kiro) | Built Person A's base (Vite app, design system, 3D core, first playable possession/perception/title) and Person B's UI (inspect, Grimoire, curse lifted + reflection, Your Story screens) with Claude Code. **Not Kiro usage; do not count it in the write-up.** | 525 tests passing; Scene 1 played end to end in headless Chrome with no console errors | — |
| 2026-11-12 | B | — (not Kiro) | Removed the first versions of Person A's features (title, ghost view, possession, perception, audio) so Person A can build them their own way. Kept the shared base plus `resolvePerception` and the possession/settings actions, which Person B's code depends on. | 525 tests passing | — |
| | | | | | |

## Feature checklist for the write-up

- [ ] Specs: at least one feature fully driven from requirements to design to tasks (logic tasks of evidence-and-curse and your-story-mode are done; tick when the UI tasks are done)
- [ ] Steering: an example where steering kept visual output consistent
- [ ] Hooks: the schema validation and leak-check hooks catching a real mistake (all three hooks exist; none has caught a real mistake yet, log the first catch with a screenshot)
- [ ] Vibe coding: shader or transition iteration, with before/after GIFs
- [ ] MCP: only if used genuinely
