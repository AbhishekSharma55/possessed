# apps/web

The POSSESSED frontend: Vite + React + TypeScript + React Three Fiber.

> **Status:** Not started. Scaffolding begins Nov 9, 2026 (deliverable A1).

## Planned layout

| Folder | Owner | Contents |
|---|---|---|
| `src/engine/` | Mind (B) | Pure TS game logic. No React or Three.js imports. |
| `src/state/` | Mind (B) | Zustand store |
| `src/world/` | World (A) | 3D scene, characters, cameras, possession transition |
| `src/world/effects/` | World (A) | Fog, focus, emotion grade, ghost text, shatter |
| `src/ui/` | World (A) | Title, HUD, Grimoire, reflection, Your Story form |
| `src/audio/` | World (A) | Audio engine |
| `public/scenes/` | Mind (B) | Scene JSON files |
| `public/models/` | World (A) | `.glb` assets (Draco-compressed) |
| `public/audio/` | World (A) | Sound files |

## Planned scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Local dev server |
| `pnpm build` | Production build |
| `pnpm test` | Unit tests |
| `pnpm e2e` | Playwright smoke test |

See [docs/04-architecture/architecture.md](../../docs/04-architecture/architecture.md).
