# Architecture

## Overview

POSSESSED is a **static web app with one small serverless API**. Story mode runs entirely in the browser. Only Your Story mode calls the server.

```mermaid
flowchart TB
    subgraph Browser["Browser: apps/web"]
        UI[React UI<br/>HUD, Grimoire, screens]
        R3F[3D renderer<br/>React Three Fiber]
        FX[Perception effects<br/>shaders + postprocessing]
        AUD[Audio engine]
        ST[Game state store<br/>Zustand]
        ENG[Scene engine<br/>perception resolver,<br/>exposure rules]
    end

    subgraph Shared["packages/scene-schema"]
        SCH[Scene schema<br/>Zod types + validators]
    end

    subgraph Server["services/scene-ai (serverless)"]
        API[POST /api/generate-scene]
        SAFE[Input safety check]
        LLM[Claude API call]
        VAL[Schema validation + repair]
    end

    SCENES[(Story scenes<br/>static JSON + 3D assets)]

    SCENES --> ENG
    UI <--> ST
    R3F <--> ST
    ENG --> ST
    ENG --> FX
    ENG --> AUD
    SCH -.types.-> ENG
    SCH -.types.-> VAL
    UI -->|Your Story text| API
    API --> SAFE --> LLM --> VAL
    VAL -->|scene JSON| ENG
```

## Modules

Work is split **by feature** (see [work-split.md](../05-team/work-split.md)). Layers still exist, but each layer has one file or folder per feature, so each owner builds their feature through every layer. Coding rules for every layer are in [AGENTS.md](../../AGENTS.md).

**Shared layers** (built in week 1, both approve changes):

| Module | Location | Responsibility |
|---|---|---|
| Scene schema | `packages/scene-schema` | Types and validation for a scene. The contract. (B maintains) |
| Design system | `apps/web/src/design-system` | Tokens, fonts, DOM primitives, `Hud` slots, motion. (A builds) |
| 3D core | `apps/web/src/world/core` | Single `SceneCanvas`, asset registry, `RoomLoader`, `CharacterFigure`, `EffectsBudget`. (A builds) |
| Store + loader | `apps/web/src/state/store.ts`, `engine/scene-loader.ts` | One Zustand store from slices, `mode` state machine, scene loading. (B builds) |

**Feature modules:**

| Feature | Owner | Engine (pure TS) | State slice | UI / 3D | Server |
|---|---|---|---|---|---|
| Title + onboarding | A | — | `settings-slice` | `features/title` | — |
| Ghost view | A | — | `possession-slice` | `features/ghost-view` | — |
| Possession transition | A | — | `possession-slice` | `features/possession` | — |
| Perception layers | A | `perception.ts` | `possession-slice` | `features/perception` | — |
| Audio | A | — | `settings-slice` | `features/audio` | — |
| Evidence & inspect | B | `evidence.ts` | `evidence-slice` | `features/inspect` | — |
| Grimoire | B | `exposure.ts` | `evidence-slice` | `features/grimoire` | — |
| Curse lifted + reflection | B | `curse.ts` | `scene-slice` | `features/curse-lifted` | — |
| Your Story mode | B | — | `scene-slice` | `features/your-story` | `services/scene-ai` |

## Key design choices

1. **The engine is pure TypeScript.** Game logic is testable without a browser and has no dependency on React or Three.js. See [ADR-0002](../decisions/ADR-0002-schema-first-contract.md).
2. **Schema-first.** Both workstreams build against the schema from day 1. Person A uses a mock scene, Person B uses unit tests.
3. **AI output is just another scene.** A generated scene goes through exactly the same validator and renderer as a handcrafted one. There is no special rendering path.
4. **Generated scenes use a generic room.** AI never generates 3D geometry. It picks from a fixed set of room templates and props. This keeps quality high and output safe.
5. **No database.** Progress lives in memory, plus `localStorage` for "scene completed" flags. This is enough for a hackathon and avoids a backend we would need to maintain.

## Runtime sequence: possessing a character

```mermaid
sequenceDiagram
    participant P as Player
    participant UI as Possession feature (A)
    participant S as Store
    participant E as engine/perception.ts (A)
    P->>UI: click character "maya"
    UI->>S: requestPossession("maya")
    S->>E: resolvePerception(scene, "maya")
    E-->>S: PerceptionLayers
    S-->>UI: possessed = maya, layers
    UI->>UI: play possession transition
    UI->>UI: apply fog, focus, ghost text, grade, audio mix
    P->>UI: inspect "arjun_phone"? (not visible to Maya)
    Note over UI: not inspectable, so no outline is drawn
```

## Environments

| Environment | URL | Purpose |
|---|---|---|
| Local | `localhost:5173` | Development |
| Preview | `pnpm build && pnpm preview` locally (hosted previews once hosting is chosen) | Review visual changes |
| Production | Hosting not decided yet (public link goes in README) | Judges, demo |

## Secrets

- `OPENROUTER_API_KEY` (and the optional fallback `ANTHROPIC_API_KEY`) is stored only in a local `.env` or the hosting provider's environment variables, never in the repository. `.env` is git-ignored and `.env.example` documents the variable names.
- The scene AI endpoint is rate-limited per IP (for example, 10 requests per hour) to protect the API budget.
