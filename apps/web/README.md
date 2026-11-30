# apps/web

The POSSESSED game: Vite + React + TypeScript + React Three Fiber.

> **Status:** Feature complete. Title, ghost drift, possession with look-around, perception layers, the overheard sentence, inspect, Grimoire, curse lifted, reflection and Your Story mode are all built and tested.
>
> Dev only: open a Story scene directly with `?scene=<id>`, for example `http://localhost:5173/?scene=the-empty-chair`. The dev readout (top right) shows fps, draw calls and the quality tier. `window.__possessed` gives the renderer, scene and camera for profiling in the console.

## Layout

Exact layout and coding rules: **[AGENTS.md](../../AGENTS.md)**. Read it before writing code here.

| Folder | Contents |
|---|---|
| `src/app/` | `App.tsx`, mode → screen map, global keys (G, Esc, M, WASD / arrows, Enter), high-contrast mirror |
| `src/design-system/` | Tokens (royal finish), fonts, primitives (`Panel`, `Button`, `Card`, `Reticle`…), `Hud` slots |
| `src/world/core/` | `SceneCanvas`, procedural rooms, props and figures, asset registry, `EffectsBudget`, adaptive quality |
| `src/engine/` | Pure TS game logic: perception, overheard progress, evidence, exposure, curse |
| `src/state/` | One Zustand store with scene, evidence, possession and settings slices |
| `src/features/` | title, ghost-view, possession, perception, audio, inspect, grimoire, curse-lifted, your-story |
| `public/scenes/` | Scene JSON files (schema 1.1.0) |
| `e2e/` | Playwright smoke test |

## Scripts

Run from the repository root (Node 24, pnpm 11).

| Command | Purpose |
|---|---|
| `pnpm dev` | Local dev server on `localhost:5173` |
| `pnpm build` | Typecheck + production build |
| `pnpm lint` | ESLint (includes the import-boundary rules) |
| `pnpm typecheck` | TypeScript, strict |
| `pnpm test` | Vitest, single run |
| `pnpm --filter @possessed/web e2e` | Playwright smoke test on the production build (title → Scene 1 → possess Maya) |

## Performance

- Budget (tech-stack.md): < 400 KB initial JS gzipped, < 150 draw calls, ≥ 50 fps on an integrated GPU.
- Adaptive quality (`world/core/quality.ts`): below 48 fps the scene steps down from full to reduced to minimal, and below 20 fps it jumps straight to minimal. Minimal drops bloom, shadows, the environment map and the postprocessing composer.
- The shadow map is static: it is redrawn only when the scene or a figure's visibility changes.
- HUD panels have no backdrop blur: over a canvas that redraws every frame, a blur costs more than the 3D scene.

## Your Story mode

In dev the game calls the scene-ai dev server on `localhost:8787` (`pnpm --filter @possessed/scene-ai dev`). Production builds call `/api/generate-scene` on their own origin. Set `VITE_SCENE_AI_URL` to point somewhere else.

See [docs/04-architecture/architecture.md](../../docs/04-architecture/architecture.md).
