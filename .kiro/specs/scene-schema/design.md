# Design: Scene Schema

## Package layout (planned)
```
packages/scene-schema/src/
├── index.ts            Public exports
├── schemas.ts          Zod schemas (structure and types)
├── rules.ts            Cross-field validation rules (integrity, solvability, limits)
├── validate.ts         validateScene(input) → { ok: true, scene } | { ok: false, errors[] }
├── perception.ts       PerceptionLayers type (output of the engine, input of the renderer)
├── asset-registry.ts   Allowed roomTemplate / modelKey / pose / iconKey values
└── __fixtures__/       mock-scene.json, invalid-scene examples for tests
```

## Validation in two stages
1. **Structural:** Zod `safeParse` checks types and required fields.
2. **Semantic:** `rules.ts` runs the rules from `data-model.md`. Each rule returns `ValidationError { rule, path, message }`.

Errors are human-readable and also machine-readable, so the AI service can feed them back into a retry prompt.

## PerceptionLayers (shape)
```
PerceptionLayers {
  characterId
  viewpoint:   { position, eyeHeight, lookAt }
  focus:       objectId[]
  peripheral:  objectId[]
  blindSpots:  objectId[]
  hearing:     { objectId, clarity, fragment? }[]
  assumptions: { id, text, anchorObjectId, exposed }[]
  emotion
  innerThought: string        (HUD line, so the renderer never reads belief data)
  inspectables: { evidenceId, objectId, collected }[]
}
```

## Versioning
Semantic versioning. A breaking change bumps the major version and needs a `contract` PR approved by both people.
