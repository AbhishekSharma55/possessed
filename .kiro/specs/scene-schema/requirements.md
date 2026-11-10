# Requirements: Scene Schema

**Owner:** Shared contract. Person B maintains, both approve changes · **Priority:** P0

## Introduction
A typed, validated data format for scenes, shared by the engine, the renderer and the AI service. See `docs/04-architecture/data-model.md`.

## Requirements

### 1. Typed scene definition
**User story:** As a developer, I want one source of truth for scene data so that both workstreams build against the same contract.

**Acceptance criteria**
1. THE schema SHALL define Scene, Character, BeliefState, SceneObject, Evidence, Assumption and TimelineEvent exactly as specified in `data-model.md`.
2. THE package SHALL export TypeScript types inferred from the Zod schemas.
3. THE schema SHALL include a `schemaVersion` field. WHEN the version does not match, THE validator SHALL reject the scene with a clear message.

### 2. Referential integrity
**User story:** As a scene author, I want broken references caught immediately so that the game never crashes on bad data.

**Acceptance criteria**
1. WHEN any referenced ID does not exist, THE validator SHALL return an error that names the field and the missing ID.
2. WHEN an evidence item has an empty `visibleTo`, THE validator SHALL return an error.

### 3. Solvability
**User story:** As a player, I want every scene to be solvable so that I am never stuck.

**Acceptance criteria**
1. WHEN an assumption's `exposedBy` evidence is not collectable from any character, THE validator SHALL return an error.
2. THE validator SHALL require at least one key assumption whose evidence comes from two or more different characters.
3. WHEN `curse.requiredAssumptionIds` includes a non-key assumption, THE validator SHALL return an error.

### 4. Generated-scene limits
**User story:** As the AI service, I want stricter limits on generated scenes so that output stays renderable.

**Acceptance criteria**
1. WHEN `source` is `"generated"`, THE validator SHALL enforce 2–4 characters, 2–4 key assumptions and text fields under 200 characters.
2. WHEN `source` is `"generated"`, THE validator SHALL reject asset keys that are not in the allowed asset registry.
