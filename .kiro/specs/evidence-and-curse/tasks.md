# Tasks: Evidence and Curse

All tasks: **Person B**. UI uses `@/design-system`, 3D uses `@/world/core` (see `AGENTS.md`).

## Logic and state
- [x] 1. `canInspect`, `collectEvidence` with tests (Req 1.1, 1.2)
- [x] 2. `challenge` with all three outcomes and tests (Req 2.1, 2.2)
- [x] 3. Assumption visibility by visited characters (Req 2.3)
- [x] 4. `isCurseLifted` and the completion flag (Req 3.1, 3.3)
- [x] 5. `nextHint` and the 90 s idle timer in the store (Req 4.1) (store has `lastProgressAt` + `requestHint`; the 90 s timer hook is UI, see Phase 6)
- [x] 6. Write Scene 1 reflection and timeline content

## UI and effects
- [x] 7. Inspect interaction and collect effect (Req 1.1)
- [x] 8. Grimoire layout and evidence cards (Req 2.3)
- [x] 9. Drag-to-challenge and the non-drag flow (Req 2.1, 2.4)
- [x] 10. Shatter effect and gentle bounce-back (Req 2.1, 2.2)
- [x] 11. Curse-lifted colour flood and timeline camera rail (Req 3.1)
- [x] 12. Reflection screen (Req 3.2)
