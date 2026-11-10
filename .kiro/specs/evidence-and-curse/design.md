# Design: Evidence and Curse

## Engine functions (planned, `apps/web/src/engine/`)
| Function | Behaviour |
|---|---|
| `canInspect(scene, characterId, evidenceId)` | True if `characterId ∈ evidence.visibleTo` |
| `collectEvidence(progress, evidenceId)` | Idempotent add |
| `challenge(scene, progress, assumptionId, evidenceIds)` | Returns `{ result: "exposed" \| "incomplete" \| "wrong", hint? }` |
| `isCurseLifted(scene, progress)` | True if all required assumptions are exposed |
| `nextHint(scene, progress)` | Picks an unvisited character first, then the location of uncollected evidence needed for the next unexposed key assumption |

## Challenge outcome logic
- **exposed:** the provided set ⊇ `exposedBy`
- **incomplete:** the provided set ∩ `exposedBy` ≠ ∅, but not all present. Hint: "Someone else saw more of this…"
- **wrong:** no overlap. Hint: "This doesn't touch that belief."

## Grimoire UI (Person A)
- Left: evidence cards (Plex Mono, found-document style)
- Right: assumptions grouped by character, cracked when exposed
- Drag a card onto an assumption, or use the keyboard/select flow
- On exposure: the shatter effect plays in the 3D world behind a translucent Grimoire, then the reflection line appears

## Curse-lifted sequence (Person A)
Colour flood (3 s) → clock tick → camera rail through `trueTimeline` events (15–25 s) → reflection screen.
