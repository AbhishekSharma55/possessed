# apps/web

The POSSESSED frontend: Vite + React + TypeScript + React Three Fiber.

> **Status:** First playable version. Scene 1, Scene 2 and Your Story mode run end to end. Person A still owns the visual polish (real models, fog/focus shaders, the possession dive, audio).

## Run it

```
pnpm install
pnpm --filter @possessed/web dev          # http://localhost:5173
pnpm --filter @possessed/scene-ai dev     # optional: Your Story mode on :8787 (needs ANTHROPIC_API_KEY in services/scene-ai/.env)
```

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

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Local dev server |
| `pnpm build` | Production build |
| `pnpm test` | Unit tests |
| `pnpm e2e` | Playwright smoke test (not set up yet) |

See [docs/04-architecture/architecture.md](../../docs/04-architecture/architecture.md).
