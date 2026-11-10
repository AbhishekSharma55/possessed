---
inclusion: always
---

# Project Structure

Work is split **by feature**. The exact folder layout and the rules for each folder are in `AGENTS.md` §3; this is the summary.

| Path | Purpose | Owner |
|---|---|---|
| `apps/web/src/design-system/` | Tokens, fonts, DOM primitives, `Hud` slots | **Shared** (`ui-kit`) |
| `apps/web/src/world/core/` | `SceneCanvas`, asset registry, `CharacterFigure`, `EffectsBudget` | **Shared** (`ui-kit`) |
| `apps/web/src/state/store.ts`, `engine/scene-loader.ts` | Single store, scene loading | **Shared** (`ui-kit`) |
| `packages/scene-schema/` | Zod schema + `PerceptionLayers` | **Shared** (`contract`) |
| `apps/web/src/features/{title,ghost-view,possession,perception,audio}/` | Possession features | A |
| `apps/web/src/engine/perception.ts`, `state/slices/{possession,settings}-slice.ts` | Possession logic + state | A |
| `apps/web/src/features/{inspect,grimoire,curse-lifted,your-story}/` | Curse features | B |
| `apps/web/src/engine/{evidence,exposure,curse}.ts`, `state/slices/{scene,evidence}-slice.ts` | Curse logic + state | B |
| `services/scene-ai/` | Serverless endpoint for AI scene generation | B |
| `apps/web/public/scenes/` | Scene JSON (sections split, see work-split.md) | A + B |
| `apps/web/public/models/`, `audio/` | Assets | Whoever's feature needs them |
| `docs/` | Planning and design documentation | Both |

## Naming
- Files and folders: `kebab-case`. Components: `PascalCase`. Hooks: `useCamelCase` in `use-camel-case.ts`.
- Scene IDs: objects use `snake_case`, evidence uses `E1…`, assumptions use `A1…`.
- Use glossary terms in names: `possess`, `beliefState`, `perceptionLayers`, `evidence`, `assumption`, `curse`.
