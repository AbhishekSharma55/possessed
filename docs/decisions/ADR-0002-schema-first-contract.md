# ADR-0002: The scene schema is the contract between workstreams

- **Status:** Accepted
- **Date:** 2026-11-07
- **Deciders:** Person A, Person B

## Context
Two people build in parallel: one on rendering (World), one on logic and content (Mind). Without a fixed interface, each would block the other or build incompatible pieces.

## Decision
- A shared package, `packages/scene-schema`, defines the scene format (Zod) and `PerceptionLayers`.
- The human-readable spec is [data-model.md](../04-architecture/data-model.md). Code and doc must match.
- Game logic (`apps/web/src/engine`) is pure TypeScript and depends only on the schema, never on React or Three.js.
- Any schema change needs a PR labelled `contract` and approval from both people.

## Consequences
- ✅ Person A can build against a mock scene on day 2. Person B can test logic without a GPU.
- ✅ AI-generated scenes and handcrafted scenes share one path.
- ❌ Changing the schema has a small coordination cost, which is intentional.
