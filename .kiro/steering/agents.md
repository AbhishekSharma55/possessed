---
inclusion: always
---

# Shared agent rules

Both team members build frontend and backend for their own features. To keep the app consistent, every code change must follow the shared rule file at the repository root:

#[[file:AGENTS.md]]

Key points (full detail in `AGENTS.md`):
- Work is split **by feature**. Only edit the feature folder you were asked to work on.
- All DOM visuals come from `apps/web/src/design-system`. No raw hex, px font sizes, durations or z-index in feature code.
- One `<SceneCanvas>`, one Zustand store, one `<Hud>` with named slots.
- Shared areas (`design-system`, `world/core`, `state/store.ts`, `packages/scene-schema`, `AGENTS.md`) need both approvals.
