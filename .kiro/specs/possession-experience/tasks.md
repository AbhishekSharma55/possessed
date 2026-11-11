# Tasks: Possession Experience

All tasks: **Person A**. UI uses `@/design-system`, 3D uses `@/world/core` (see `AGENTS.md`).

## Rendering and audio
- [x] 1. Art direction test room: lighting, frozen particles, ghost-view grade (Req 1.1). Integrated-GPU fps check still pending (task 12).
- [ ] 2. `CharacterFigure` with hover glow and hover card (Req 1.2)
- [ ] 3. `GhostCamera` and the first-time hint (Req 1.3)
- [ ] 4. `PossessionTransition` v1: camera path only (Req 2.1, 2.2)
- [ ] 5. Distortion pass and timeline polish (Req 2.1)
- [ ] 6. Calm-mode crossfade alternative (Req 2.3)
- [ ] 7. `FogVolume` over blind spots (Req 3.1)
- [ ] 8. `FocusPass` (Req 3.1)
- [ ] 9. Hearing mix and captions (Req 3.2)
- [ ] 10. `GhostText`, including exposed/cracked state and HUD fallback (Req 3.3, 3.4)
- [ ] 11. `InspectOutline` (Req 3.5): **moved to Person B**, built in `features/inspect` (evidence-and-curse task 7). A only exposes `PerceptionLayers.inspectables`.
- [ ] 12. Performance profiling on an integrated-GPU laptop (Req 2.4)

## Logic and state
- [ ] 13. Implement `resolvePerception` (Req 4.1, 4.2, 4.3)
- [ ] 14. Unit tests: blind spots, hearing fragments, inspectable filtering by `visibleTo`
- [ ] 15. Store actions: `requestPossession`, `leaveBody`
- [ ] 16. Reduced-motion guard hook (Kiro)
