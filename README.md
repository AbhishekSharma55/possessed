![CI](https://github.com/MuskanVerma24/possessed/actions/workflows/ci.yml/badge.svg)

# POSSESSED

> **You can only understand someone by becoming them.**

POSSESSED is a browser-based, Halloween-themed perspective-taking experience built for the **Kiroween 2026 — Costume Contest** category.

You play a ghost. You drift into a scene where something went wrong between people: an argument, a misunderstanding, a broken trust. You can **possess** any person in the scene. When you do, the whole world re-renders through *their* perception: what they knew, what they missed, what they feared, and what they assumed. The curse on the scene only lifts when you work out what really happened and who assumed what.

The haunted theme is not decoration. **Possession is the core mechanic**, and it is literally the act of seeing the world through another person's eyes.

---

## Project status

**Phase: Planning.** No application code has been written yet. This repository currently holds the research, product, design, architecture and team plans that the build will follow.

| Phase | Dates (2026) | Status |
|---|---|---|
| Planning & research | Nov 6 – Nov 8 | 🟡 In progress |
| Foundations | Nov 9 – Nov 15 | ⚪ Not started |
| Core possession loop | Nov 16 – Nov 22 | ⚪ Not started |
| AI scene mode & second scene | Nov 23 – Nov 29 | ⚪ Not started |
| Polish, demo video, submission | Nov 30 – Dec 4 | ⚪ Not started |

See [docs/05-team/roadmap.md](docs/05-team/roadmap.md) for the detailed plan.

---

## Start here

If you are new to this repository, read these in order:

1. [Vision](docs/00-overview/vision.md): what we are building and why, in two minutes.
2. [Product requirements](docs/02-product/prd.md): features, scope and what is out of scope.
3. [Work split](docs/05-team/work-split.md): which features each team member owns.
4. [AGENTS.md](AGENTS.md): the coding rules every person and agent follows.
5. [Architecture](docs/04-architecture/architecture.md): how the system fits together.
6. [Demo script](docs/06-demo/demo-script.md): the three-minute video we are building towards.

---

## Repository structure

```
.
├── .kiro/                      Kiro configuration (required by the hackathon)
│   ├── steering/               Persistent project context for Kiro
│   ├── specs/                  Feature specs: requirements → design → tasks
│   └── hooks/                  Planned agent hooks (documented, not yet active)
├── apps/
│   └── web/                    Frontend application (to be built)
├── services/
│   └── scene-ai/               AI scene-generation service (to be built)
├── packages/
│   └── scene-schema/           Shared scene contract used by every feature
├── docs/
│   ├── 00-overview/            Vision and glossary
│   ├── 01-research/            Hackathon rules, prior winners, competitors
│   ├── 02-product/             PRD, user flows, scene scripts
│   ├── 03-design/              Visual language, perspective system, accessibility
│   ├── 04-architecture/        System design, data model, tech stack
│   ├── 05-team/                Work split, roadmap, collaboration rules
│   ├── 06-demo/                Demo video script and submission checklist
│   └── decisions/              Architecture Decision Records (ADRs)
├── .github/                    Issue and pull request templates
├── AGENTS.md                   Shared rules for every coding agent (Kiro, Claude, Cursor…)
├── CLAUDE.md                   Points Claude Code at AGENTS.md
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

A full explanation of every folder is in [docs/04-architecture/repository-structure.md](docs/04-architecture/repository-structure.md).

---

## Team

Work is split **by feature**. Each person builds their features end-to-end: engine logic, state, UI, 3D and server code.

| Role | Features | Owns end-to-end |
|---|---|---|
| **Person A** | 🕯️ *Possession* | Title + onboarding, ghost view, possession transition, perception layers, audio, Scene 1 set, performance, demo video |
| **Person B** | 🧠 *The Curse* | Evidence & inspect, Grimoire, curse lifted + reflection, Your Story mode (AI service + UI), Scene 2, Kiro hooks, submission |

Both build on the same **shared areas** (design system, 3D core, store, [scene schema](packages/scene-schema/README.md)). Every coding agent follows one rule file, [AGENTS.md](AGENTS.md), so the frontend stays consistent. Details: [docs/05-team/work-split.md](docs/05-team/work-split.md).

---

## Planned tech stack

| Layer | Choice |
|---|---|
| Frontend | React + TypeScript + Vite |
| 3D | React Three Fiber, drei, postprocessing |
| State | Zustand |
| Schema & validation | Zod (shared package) |
| AI scene generation | Claude API via a serverless function |
| Hosting | Not decided yet |

The reasoning is in [docs/04-architecture/tech-stack.md](docs/04-architecture/tech-stack.md) and [docs/decisions](docs/decisions/).

---

## Hackathon

- **Event:** Kiroween 2026 (Devpost)
- **Category:** Costume Contest: exceptional, Halloween-inspired UI where the spooky design enhances the functionality
- **Requirements we must meet:** see [docs/01-research/hackathon-requirements.md](docs/01-research/hackathon-requirements.md)

---

## License

[MIT](LICENSE)
