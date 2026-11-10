# Data Model: The Scene Schema

The scene schema is the **shared contract every feature builds on**. It is implemented as Zod schemas in `packages/scene-schema`. This document is the human-readable specification. **The code must match this document.** Any change requires approval from both people and a version bump.

**Schema version:** `1.0.0` (draft)

## Entity overview

```mermaid
erDiagram
    SCENE ||--o{ CHARACTER : contains
    SCENE ||--o{ OBJECT : contains
    SCENE ||--o{ EVIDENCE : contains
    SCENE ||--o{ ASSUMPTION : contains
    SCENE ||--o{ TIMELINE_EVENT : "true timeline"
    CHARACTER ||--|| BELIEF_STATE : has
    BELIEF_STATE }o--o{ OBJECT : "saw / heard"
    ASSUMPTION }o--|| CHARACTER : "held by"
    ASSUMPTION }o--o{ EVIDENCE : "exposed by"
    EVIDENCE }o--|| OBJECT : "found on"
    EVIDENCE }o--o{ CHARACTER : "visible to"
```

## Scene

| Field | Type | Notes |
|---|---|---|
| `schemaVersion` | string | `"1.0.0"` |
| `id` | string (slug) | `"the-empty-chair"` |
| `title` | string | Display name |
| `source` | `"story"` \| `"generated"` | Generated scenes get the AI disclaimer |
| `setting` | `{ roomTemplate, timeLabel, description }` | `roomTemplate` is a key into the World's asset registry, e.g. `"apartment-living"` |
| `frozenMoment` | string | One sentence shown in Ghost view |
| `characters` | Character[] | 2–5 |
| `objects` | SceneObject[] | Everything perceivable or inspectable |
| `evidence` | Evidence[] | |
| `assumptions` | Assumption[] | |
| `curse` | `{ requiredAssumptionIds: string[] }` | Expose these to lift the curse |
| `trueTimeline` | TimelineEvent[] | For the cinematic replay |
| `reflection` | `{ intro, closing }` | Text for the reflection screen |

## Character

| Field | Type | Notes |
|---|---|---|
| `id` | string | `"maya"` |
| `name` | string | |
| `tagline` | string | The hover line: "leaving the party" |
| `modelKey` | string | World asset key, e.g. `"mannequin-f-coat"` |
| `pose` | string | World pose key, e.g. `"walking-coat-in-hand"` |
| `position` | `[x, y, z]` | Metres |
| `belief` | BeliefState | |

## BeliefState

| Field | Type | Notes |
|---|---|---|
| `eyeHeight` | number | Metres. Camera height when possessed. |
| `lookAt` | `[x, y, z]` | Camera target when possessed |
| `emotion` | enum | `hurt` \| `distracted` \| `happy` \| `uneasy` \| `defensive` \| `anxious` \| `neutral` |
| `saw` | `{ objectId, attention: "high" \| "low" }[]` | Objects not listed here are in a blind spot |
| `heard` | `{ objectId, clarity: "clear" \| "muffled", fragment?: string }[]` | `fragment` is the exact words heard |
| `innerThought` | string | One line shown in the HUD when possessed |

## SceneObject

| Field | Type | Notes |
|---|---|---|
| `id` | string | `"arjun_phone"` |
| `label` | string | |
| `assetKey` | string | World asset key |
| `position` | `[x, y, z]` | |
| `kind` | `"prop"` \| `"sound-source"` \| `"character-part"` | |

## Evidence

| Field | Type | Notes |
|---|---|---|
| `id` | string | `"E1"` |
| `objectId` | string | Where it is found |
| `visibleTo` | string[] | Character IDs. **Leak rule:** only these characters can see or inspect it. |
| `title` | string | "The phone screen" |
| `text` | string | "Didi 📞 02:14, still on the call" |
| `iconKey` | string | |

## Assumption

| Field | Type | Notes |
|---|---|---|
| `id` | string | `"A1"` |
| `heldBy` | string | Character ID |
| `text` | string | Ghost text: "Arjun said they don't want me here." |
| `anchorObjectId` | string | Where the ghost text floats |
| `exposedBy` | string[] | Evidence IDs. **All** of them are required. |
| `reflection` | string | Shown after exposure |
| `importance` | `"key"` \| `"optional"` \| `"bonus"` | |

## TimelineEvent

| Field | Type | Notes |
|---|---|---|
| `t` | string | `"11:45"` |
| `description` | string | |
| `cameraHint` | string? | Optional World camera preset |

## Validation rules (beyond types)

The validator enforces these. Person B maintains the rules and the Kiro hook runs them on save.

0. IDs are unique within each collection: characters, objects, evidence and assumptions (rule ID `duplicate-id`).
1. Every referenced ID (`objectId`, `heldBy`, `visibleTo`, `exposedBy`, `anchorObjectId`) exists.
2. Every evidence item is visible to **at least one** character.
3. Every assumption is exposable. The evidence it needs is collectable from some combination of characters **other than or including** the holder.
4. At least one key assumption needs evidence from **two or more different** characters. This guarantees the "combine perspectives" core.
5. `curse.requiredAssumptionIds` contains only `key` assumptions.
6. Generated scenes: 2–4 characters, 2–4 key assumptions, and every text field under 200 characters (rule IDs `generated-character-count`, `generated-key-count`, `generated-text-length`).
7. Generated scenes: `roomTemplate`, `modelKey`, `pose`, `assetKey` and `iconKey` must be keys in the asset registry (rule ID `generated-unknown-asset`).

## Game state (runtime, not persisted)

| Field | Type |
|---|---|
| `mode` | `"title"` \| `"ghost"` \| `"possessed"` \| `"grimoire"` \| `"curse-lifted"` \| `"reflection"` \| `"your-story-input"` |
| `sceneId` | string |
| `possessedId` | string \| null |
| `collectedEvidenceIds` | Set&lt;string&gt; |
| `exposedAssumptionIds` | Set&lt;string&gt; |
| `visitedCharacterIds` | Set&lt;string&gt; |
| `settings` | `{ calmMode, muted, highContrast }` |
