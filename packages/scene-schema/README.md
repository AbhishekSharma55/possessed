# packages/scene-schema

**The contract between the World and Mind workstreams.** Zod schemas, validation rules and the `PerceptionLayers` type, shared by `apps/web` and `services/scene-ai`.

> **Status:** Not started. v1 due Nov 10, 2026 (deliverable B3), with `mock-scene.json` for Person A.

- **Human-readable spec:** [docs/04-architecture/data-model.md](../../docs/04-architecture/data-model.md)
- **Kiro spec:** [.kiro/specs/scene-schema](../../.kiro/specs/scene-schema/requirements.md)
- **Why it exists:** [ADR-0002](../../docs/decisions/ADR-0002-schema-first-contract.md)

## Change rules

1. Open a PR labelled `contract`.
2. Update `data-model.md` in the same PR.
3. Both team members approve.
4. Bump the version (breaking change = major).
