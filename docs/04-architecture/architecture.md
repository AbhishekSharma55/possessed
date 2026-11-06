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

| Module | Location | Owner | Responsibility |
|---|---|---|---|
| Scene schema | `packages/scene-schema` | **Both** (B maintains) | Types and validation for a scene. The contract. |
| Scene engine | `apps/web/src/engine` | B | Loads scenes, resolves perception, applies exposure rules, tracks progress. Pure TypeScript, no React. |
| Game state store | `apps/web/src/state` | B | Current mode, possessed character, collected evidence, exposed assumptions |
| 3D world | `apps/web/src/world` | A | Scene set, characters, cameras, possession transitions |
| Perception effects | `apps/web/src/world/effects` | A | Fog, focus blur, colour grade, ghost text, shatter |
| UI | `apps/web/src/ui` | A | Title, HUD, Grimoire, reflection, Your Story form |
| Audio | `apps/web/src/audio` | A | Ambient, hearing mix, effects |
| Story content | `apps/web/public/scenes` | B writes JSON, A provides 3D assets | Scene 1 and Scene 2 data and models |
| Scene AI service | `services/scene-ai` | B | Safety check, prompt, LLM call, validation |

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
    participant UI as World (A)
    participant S as Store
    participant E as Engine (B)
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
| Preview | Vercel preview per pull request | Review visual changes |
| Production | Vercel production (public link in README) | Judges, demo |

## Secrets

- `ANTHROPIC_API_KEY` is stored only in Vercel environment variables and never in the repository. `.env` is git-ignored and `.env.example` documents the variable names.
- The scene AI endpoint is rate-limited per IP (for example, 10 requests per hour) to protect the API budget.
