# apps/web

The POSSESSED frontend: Vite + React + TypeScript + React Three Fiber.

> **Status:** Shared base (design system, `world/core`, Vite app) and Person B's features (inspect, Grimoire, curse lifted + reflection, Your Story) are built. **Person A's features are not built yet** (title, ghost view, possession, perception rendering, audio, character models); see the `TODO(A)` list in `src/app/App.tsx`. Until then the app opens on an empty title screen.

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
