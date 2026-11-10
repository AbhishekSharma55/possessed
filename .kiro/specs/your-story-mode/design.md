# Design: Your Story Mode

## Endpoint
`POST /api/generate-scene`

Request:
```
{ "description": string, "people": string[] }
```

Response (one of):
```
{ "type": "scene",   "scene": Scene }
{ "type": "support", "message": string, "resources": { label, url }[] }
{ "type": "error",   "message": string }
```

## Pipeline
1. **Validate the request** (length and people count).
2. **Rate limit** by IP.
3. **Safety screen:** a short classification call to Claude that returns `ok` or `support`. Fail closed, so an error here leads to a support/error response, never to generation.
4. **Generate:** a Claude call with:
   - a system prompt with the product rules (no villains, information-based perspectives only, ADR-0003),
   - the allowed asset registry (room templates, model keys, poses, icon keys),
   - one few-shot example (a reduced version of Scene 1),
   - a structured JSON output matching the scene schema.
5. **Validate** with `validateScene`. On failure, retry once with the errors appended.
6. **Return** the scene.

## Prompt files (planned, `services/scene-ai/src/prompts/`)
- `system.md`: product rules and output constraints
- `few-shot-empty-chair.json`: example output
- `repair.md`: retry instructions using validation errors

## Test set
`services/scene-ai/test-prompts.json`: 20 situations (friends, family, school, work, roommates), including 3 that must trigger `support`. A script reports the valid rate, retry rate and latency.

## Generic room template (Person B, built on `world/core`)
One flexible room (`generic-room`) with prop slots: table, door, window, sofa, phone, note, gift, laptop, bag. The AI assigns objects to slots via `assetKey`.
