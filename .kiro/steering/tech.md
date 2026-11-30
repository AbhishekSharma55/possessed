---
inclusion: always
---

# Tech Conventions

## Stack
TypeScript everywhere · Vite · React 18 · React Three Fiber + drei · pmndrs postprocessing · Zustand · Zod · Howler.js · Vitest · Playwright · pnpm workspaces · static site + one serverless function (hosting not decided yet) · OpenRouter (`deepseek/deepseek-v4.1-flash-1017`, ADR-0005) for Your Story mode, Claude API as a fallback.

## Rules
- `apps/web/src/engine` is **pure TypeScript**. It never imports React, Three.js or browser APIs. It must be unit-testable in Node.
- Rendering code reads `PerceptionLayers` only. It never reads raw belief states to make logic decisions.
- All scene data, handcrafted or AI-generated, passes `validateScene()` from `packages/scene-schema` before use.
- Never commit secrets. `OPENROUTER_API_KEY` (and the optional `ANTHROPIC_API_KEY`) live only in local `.env` (git-ignored) or the hosting provider's environment variables.
- Respect the performance budget: < 400 KB initial JS gzipped, < 150 draw calls, ≥ 50 fps on integrated GPUs.
- Every animation has a reduced-motion alternative (check `settings.calmMode` or `prefers-reduced-motion`).
- Use Conventional Commits. Branches are named `<feature>/<thing>` (e.g. `grimoire/drag-to-expose`), `ui-kit/…`, `contract/…`, `docs/…`, `fix/…`.
- All code must follow `AGENTS.md` at the repository root (single shared rule file for every agent).

## Testing
- Engine and schema: Vitest unit tests are required for every rule in `docs/04-architecture/data-model.md`.
- One Playwright smoke test: the title loads, Scene 1 loads, and possessing Maya works.
