# Tasks: Possession Experience

All tasks: **Person A**. UI uses `@/design-system`, 3D uses `@/world/core` (see `AGENTS.md`).

## Rendering and audio
- [x] 1. Art direction test room: lighting, frozen particles, ghost-view grade (Req 1.1). Integrated-GPU fps check still pending (task 12).
- [x] 2. `CharacterFigure` with hover glow and hover card (Req 1.2). Hover card is a `character` Card in the HUD, shown for pointer hover and keyboard focus.
- [x] 3. `GhostCamera` and the first-time hint (Req 1.3). Limited orbit in `CameraDirector`; hint after 1.5 s until the first possession, remembered in localStorage.
- [x] 4. `PossessionTransition` v1: camera path only (Req 2.1, 2.2). 1.8 s dive with the swap at 0.9 s, 1.2 s leave.
- [ ] 5. Distortion pass and timeline polish (Req 2.1)
- [x] 6. Calm-mode crossfade alternative (Req 2.3). 0.6 s fade to void, swap at the midpoint.
- [x] 7. `FogVolume` over blind spots (Req 3.1). Built as `FogShells`: instanced mist puffs around each blind-spot object, one draw call; objects stay mounted.
- [x] 8. `FocusPass` (Req 3.1)
- [ ] 9. Hearing mix and captions (Req 3.2). Captions done (HUD, partial lines fade at the cut edge); audio mix is cut to ambient + whoosh + heartbeat (Task 8).
- [x] 10. `GhostText`, including exposed/cracked state and HUD fallback (Req 3.3, 3.4)
- [ ] 11. `InspectOutline` (Req 3.5): **moved to Person B**, built in `features/inspect` (evidence-and-curse task 7). A only exposes `PerceptionLayers.inspectables`.
- [ ] 12. Performance profiling on an integrated-GPU laptop (Req 2.4). M5: 60 fps, 24–55 draw calls while possessed. Intel UHD 630 rerun is Task 9.

## Logic and state
- [x] 13. Implement `resolvePerception` (Req 4.1, 4.2, 4.3). Built by Person B; A added `characterFacing` and `characterViewpoint`.
- [x] 14. Unit tests: blind spots, hearing fragments, inspectable filtering by `visibleTo`
- [x] 15. Store actions: `requestPossession`, `leaveBody`, plus `startPossession` / `startLeave` / `finishTransition` for the transition.
- [ ] 16. Reduced-motion guard hook (Kiro)
