# apps/web

The POSSESSED frontend: Vite + React + TypeScript + React Three Fiber.

> **Status:** Not started. Scaffolding begins Nov 9, 2026 (deliverable A1).

## Planned layout

Exact layout and coding rules: **[AGENTS.md](../../AGENTS.md)**. Read it before writing code here.

| Folder | Owner | Contents |
|---|---|---|
| `src/app/` | Shared | `App.tsx`, mode → screen map |
| `src/design-system/` | Shared (`ui-kit`) | Tokens, fonts, primitives, `Hud` slots |
| `src/world/core/` | Shared (`ui-kit`) | `SceneCanvas`, asset registry, `EffectsBudget` |
| `src/engine/` | Per file | Pure TS game logic. `perception.ts` (A), `evidence.ts` / `exposure.ts` / `curse.ts` (B) |
| `src/state/` | Shared store, per-feature slices | One Zustand store |
| `src/features/` title, ghost-view, possession, perception, audio | A | Possession features |
| `src/features/` inspect, grimoire, curse-lifted, your-story | B | Curse features |
| `public/scenes/` | A + B | Scene JSON files |
| `public/models/`, `public/audio/` | Feature owner | `.glb` (Draco) and sound files |

## Planned scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Local dev server |
| `pnpm build` | Production build |
| `pnpm test` | Unit tests |
| `pnpm e2e` | Playwright smoke test |

See [docs/04-architecture/architecture.md](../../docs/04-architecture/architecture.md).
