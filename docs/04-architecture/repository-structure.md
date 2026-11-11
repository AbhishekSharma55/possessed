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
│   │   ├── agents.md                   Loads AGENTS.md into every Kiro session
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
│       └── src/                        (planned, exact layout in AGENTS.md §3)
│           ├── app/                    App.tsx + mode → screen map
│           ├── design-system/          SHARED: tokens, primitives, Hud slots
│           ├── world/core/             SHARED: SceneCanvas, asset registry, EffectsBudget
│           ├── engine/                 Pure TS game logic, one file per feature
│           ├── state/                  SHARED store.ts + one slice per feature
│           └── features/               One folder per feature (UI + 3D + hooks)
│               ├── title/ ghost-view/ possession/ perception/ audio/     A
│               └── inspect/ grimoire/ curse-lifted/ your-story/          B
│
├── services/
│   └── scene-ai/                       Serverless API for Your Story mode
│       ├── README.md
│       ├── test-prompts.json           20-prompt evaluation set
│       ├── scripts/eval.ts             Evaluation against the real API
│       └── src/
│           ├── prompts/                System, repair and few-shot prompts
│           ├── safety/                 Keyword screen, classifier, support resources
│           ├── handler.ts              Endpoint logic (hosting-agnostic)
│           ├── generate.ts             Call, validate, single repair
│           ├── claude.ts               Real Claude client
│           ├── rate-limit.ts           Per-IP sliding window
│           └── dev-server.ts           Local server on port 8787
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
├── AGENTS.md                           Shared rules for every coding agent
├── CLAUDE.md                           Imports AGENTS.md for Claude Code
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## Ownership map

Work is split by feature. The full table is in [AGENTS.md §2](../../AGENTS.md).

| Path | Owner | Reviewer |
|---|---|---|
| `apps/web/src/features/{title,ghost-view,possession,perception,audio}`, `engine/perception.ts`, `state/slices/{possession,settings}-slice.ts` | Person A | Person B |
| `apps/web/src/features/{inspect,grimoire,curse-lifted,your-story}`, `engine/{evidence,exposure,curse}.ts`, `state/slices/{scene,evidence}-slice.ts` | Person B | Person A |
| `apps/web/src/design-system`, `world/core`, `state/store.ts`, `engine/scene-loader.ts` | **Both must approve** (`ui-kit`) | — |
| `apps/web/public/scenes` | A (belief states), B (evidence, assumptions, timeline, reflection) | The other |
| `apps/web/public/models`, `audio` | Owner of the feature that uses them | The other |
| `packages/scene-schema`, `AGENTS.md` | **Both must approve** | — |
| `services/scene-ai` | Person B | Person A |
| `.kiro/` | Person B (Person A adds specs for World features) | Both |
| `docs/` | Author of each doc | The other person |

## Naming conventions

- Folders and files: `kebab-case` (`possession-transition.tsx`)
- React components: `PascalCase` export names (`PossessionTransition`)
- IDs inside scene JSON: `snake_case` for objects (`arjun_phone`), short codes for evidence and assumptions (`E1`, `A1`)
- Branches: `<feature>/…`, `ui-kit/…`, `contract/…`, `docs/…`, `fix/…`
