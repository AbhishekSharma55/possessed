# Repository Structure

This document explains every top-level folder and the planned layout of the code folders once the build starts. Folders marked *(planned)* do not exist yet.

```
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── feature.md
│   │   └── bug.md
│   └── pull_request_template.md
│
├── .kiro/                              ← Hackathon requirement. Must stay at the root.
│   ├── steering/                       Always-on context for Kiro
│   │   ├── product.md                  What POSSESSED is and its rules
│   │   ├── tech.md                     Stack, conventions, constraints
│   │   ├── structure.md                Where code goes
│   │   └── visual-language.md          Art direction rules for UI work
│   ├── specs/                          One folder per feature
│   │   ├── scene-schema/               requirements.md · design.md · tasks.md
│   │   ├── possession-experience/      requirements.md · design.md · tasks.md
│   │   ├── evidence-and-curse/         requirements.md · design.md · tasks.md
│   │   └── your-story-mode/            requirements.md · design.md · tasks.md
│   └── hooks/
│       └── README.md                   Planned hooks (activated during the build)
│
├── apps/
│   └── web/                            Frontend (Vite + React + R3F)
│       ├── README.md
│       ├── public/                     (planned)
│       │   ├── scenes/                 Scene JSON files
│       │   ├── models/                 .glb assets
│       │   └── audio/
│       └── src/                        (planned)
│           ├── engine/                 Mind: pure TS game logic
│           ├── state/                  Mind: Zustand store
│           ├── world/                  World: 3D scene, characters, cameras
│           │   └── effects/            World: fog, focus, grade, ghost text, shatter
│           ├── ui/                     World: screens and HUD
│           └── audio/                  World: audio engine
│
├── services/
│   └── scene-ai/                       Serverless API for Your Story mode
│       ├── README.md
│       └── src/                        (planned)
│           ├── prompts/                System and few-shot prompts
│           ├── safety/                 Input screening
│           └── generate-scene.ts       Endpoint handler
│
├── packages/
│   └── scene-schema/                   The shared contract (Zod)
│       ├── README.md
│       └── src/                        (planned)
│
├── docs/
│   ├── 00-overview/                    Vision, glossary
│   ├── 01-research/                    Rules, prior projects, competitors, concept selection
│   ├── 02-product/                     PRD, user flows, scene scripts
│   ├── 03-design/                      Visual language, perspective system, accessibility
│   ├── 04-architecture/                This file, architecture, data model, tech stack
│   ├── 05-team/                        Work split, roadmap, collaboration
│   ├── 06-demo/                        Demo script, submission checklist, Kiro usage log
│   └── decisions/                      ADRs
│
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## Ownership map

| Path | Owner | Reviewer |
|---|---|---|
| `apps/web/src/world`, `ui`, `audio` | Person A | Person B |
| `apps/web/src/engine`, `state` | Person B | Person A |
| `apps/web/public/scenes` | Person B | Person A |
| `apps/web/public/models`, `audio` | Person A | Person B |
| `packages/scene-schema` | **Both must approve** | — |
| `services/scene-ai` | Person B | Person A |
| `.kiro/` | Person B (Person A adds specs for World features) | Both |
| `docs/` | Author of each doc | The other person |

## Naming conventions

- Folders and files: `kebab-case` (`possession-transition.tsx`)
- React components: `PascalCase` export names (`PossessionTransition`)
- IDs inside scene JSON: `snake_case` for objects (`arjun_phone`), short codes for evidence and assumptions (`E1`, `A1`)
- Branches: `world/…`, `mind/…`, `docs/…`, `fix/…`
