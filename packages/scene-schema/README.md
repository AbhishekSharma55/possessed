# packages/scene-schema

**The contract every feature builds on.** Zod schemas, validation rules and the `PerceptionLayers` type, shared by `apps/web` and `services/scene-ai`.

> **Status:** Not started. v1 due Nov 10, 2026 (deliverable S6), with `mock-scene.json` for Person A.

- **Human-readable spec:** [docs/04-architecture/data-model.md](../../docs/04-architecture/data-model.md)
- **Kiro spec:** [.kiro/specs/scene-schema](../../.kiro/specs/scene-schema/requirements.md)
- **Why it exists:** [ADR-0002](../../docs/decisions/ADR-0002-schema-first-contract.md)

## Scripts

Run from the repo root with `pnpm --filter @possessed/scene-schema <script>`, or `pnpm -r <script>` for all packages.

| Script | What it does |
|---|---|
| `test` | `vitest run`, single run of all unit tests |
| `typecheck` | `tsc --noEmit` |
| `validate <file>` | `tsx scripts/validate-file.ts`, validates one scene JSON and prints errors with fixes (used by the "Validate scene on save" hook) |

## Change rules

1. Open a PR labelled `contract`.
2. Update `data-model.md` in the same PR.
3. Both team members approve.
4. Bump the version (breaking change = major).
