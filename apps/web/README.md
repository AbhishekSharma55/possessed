# apps/web

The POSSESSED frontend: Vite + React + TypeScript + React Three Fiber.

> **Status:** Week 1 shared base built (S1 scaffold, S2 design system, S3 3D core, S4 art-direction test room). Screens are placeholders until A1/A2. Handoff for Person B: [docs/05-team/week-1-handoff.md](../../docs/05-team/week-1-handoff.md).
>
> Dev only: open a Story scene directly with `?scene=<id>` (e.g. `http://localhost:5173/?scene=the-empty-chair`) until the title screen's Begin button is wired (A1).

## Layout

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

Run from the repository root (Node 24, pnpm 11).

| Command | Purpose |
|---|---|
| `pnpm dev` | Local dev server on `localhost:5173` |
| `pnpm build` | Typecheck + production build |
| `pnpm lint` | ESLint (includes the import-boundary rules) |
| `pnpm typecheck` | TypeScript, strict |
| `pnpm test` | Vitest, single run |
| `pnpm e2e` | Playwright smoke test (not set up yet) |

See [docs/04-architecture/architecture.md](../../docs/04-architecture/architecture.md).
