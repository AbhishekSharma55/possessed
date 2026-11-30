# Tasks: Possession Experience

All tasks were Person A's; the project now has one owner. UI uses `@/design-system`, 3D uses `@/world/core` (see `AGENTS.md`).

## Rendering and audio
- [x] 1. Art direction test room: lighting, frozen particles, ghost-view grade (Req 1.1). Realistic rooms and camera lens finish added in PR #19.
- [x] 2. `CharacterFigure` with hover glow and hover card (Req 1.2). Hover card is a `character` Card in the HUD, shown for pointer hover and keyboard focus.
- [x] 3. `GhostCamera` and the first-time hint (Req 1.3). Replaced by ghost drift (task 19); hint after 1.5 s until the first possession, remembered in localStorage.
- [x] 4. `PossessionTransition` v1: camera path only (Req 2.1, 2.2). 1.8 s dive with the swap at 0.9 s, 1.2 s leave.
- [x] 5. Distortion pass and timeline polish (Req 2.1). `DistortionPass` runs during the dive only, off in calm mode.
- [x] 6. Calm-mode crossfade alternative (Req 2.3). 0.6 s fade to void, swap at the midpoint.
- [x] 7. `FogVolume` over blind spots (Req 3.1). Built as `FogShells`: instanced mist puffs around each blind-spot object, one draw call; objects stay mounted.
- [x] 8. `FocusPass` (Req 3.1)
- [x] 9. Hearing captions (Req 3.2). Captions done (HUD, partial lines fade at the cut edge). **Cut:** the per-sound clear/low-pass audio mix (roadmap scope cut 5); audio is drone, whoosh, heartbeat, shatter chime and swell.
- [x] 10. `GhostText`, including exposed/cracked state and HUD fallback (Req 3.3, 3.4)
- [x] 11. `InspectOutline` (Req 3.5): built in `features/inspect`; since issue #20 only the gazed clue glows.
- [ ] 12. Performance profiling on an integrated-GPU laptop (Req 2.4). M5: 60 fps. Needs a run on the Intel UHD 630 machine (`jarvis`); cannot be done from CI.

## Logic and state
- [x] 13. Implement `resolvePerception` (Req 4.1, 4.2, 4.3). `characterFacing` and `characterViewpoint` alongside.
- [x] 14. Unit tests: blind spots, hearing fragments, inspectable filtering by `visibleTo`
- [x] 15. Store actions: `requestPossession`, `leaveBody`, plus `startPossession` / `startLeave` / `finishTransition` for the transition.
- [x] 16. Reduced-motion guard hook (Kiro): `.kiro/hooks/reduced-motion-guard.json`.

## Issue #20: make possession a game
- [x] 17. Look around inside a body (Req 5): `features/possession/gaze.ts` (+ tests, including a reachability test for every clue in every scene), gaze in `CameraDirector`, `gazeTargetObjectId` / `noticedObjectIds` in the possession slice, `Reticle` primitive, gaze-gated `InspectOutline` and `InspectHud`.
- [x] 18. Overheard sentence (Req 6): schema 1.1.0 `overheardLines` + rules (contract), `overheardProgress()` + `selectOverheard`, `OverheardStrip`, Scene 1 content.
- [x] 19. Ghost drift (Req 7): `features/ghost-view/ghost-motion.ts` and `controls.ts` (+ tests), WASD / arrow keys and Enter in `app/use-global-keys.ts`, step-behind leave pose.
- [x] 20. Playwright smoke test: `apps/web/e2e/smoke.spec.ts` on the production build, run in CI.
