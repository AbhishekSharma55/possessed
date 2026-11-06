---
inclusion: always
---

# Project Structure

| Path | Purpose | Owner |
|---|---|---|
| `apps/web/src/engine/` | Pure TS game logic: scene loading, `resolvePerception`, exposure rules, curse check | Mind (B) |
| `apps/web/src/state/` | Zustand store and actions | Mind (B) |
| `apps/web/src/world/` | R3F scene, characters, cameras, possession transition | World (A) |
| `apps/web/src/world/effects/` | Fog, focus, colour grade, ghost text, shatter | World (A) |
| `apps/web/src/ui/` | DOM UI: title, HUD, Grimoire, reflection, Your Story form | World (A) |
| `apps/web/src/audio/` | Audio engine and hearing mix | World (A) |
| `apps/web/public/scenes/` | Scene JSON | Mind (B) |
| `apps/web/public/models/`, `audio/` | Assets | World (A) |
| `packages/scene-schema/` | Shared Zod schema. Changes need both approvals. | Both |
| `services/scene-ai/` | Serverless endpoint for AI scene generation | Mind (B) |
| `docs/` | Planning and design documentation | Both |

## Naming
- Files and folders: `kebab-case`. Components: `PascalCase`. Hooks: `useCamelCase`.
- Scene IDs: objects use `snake_case`, evidence uses `E1…`, assumptions use `A1…`.
- Use glossary terms in names: `possess`, `beliefState`, `perceptionLayers`, `evidence`, `assumption`, `curse`.
