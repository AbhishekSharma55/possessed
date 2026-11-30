![CI](https://github.com/MuskanVerma24/possessed/actions/workflows/ci.yml/badge.svg)

# POSSESSED

> **You can only understand someone by becoming them.**

POSSESSED is a browser-based, Halloween-themed perspective-taking experience built for the **Kiroween 2026 — Costume Contest** category.

You play a ghost. You drift into a scene where something went wrong between people: an argument, a misunderstanding, a broken trust. You can **possess** any person in the scene. When you do, the whole world re-renders through *their* perception: what they knew, what they missed, what they feared, and what they assumed. The curse on the scene only lifts when you work out what really happened and who assumed what.

The haunted theme is not decoration. **Possession is the core mechanic**, and it is literally the act of seeing the world through another person's eyes.

---

## Project status

**Phase: Feature complete, polishing for submission.** Every feature is built and tested.

| Area | Status |
|---|---|
| Scene schema 1.1.0, validator, mock scene | 🟢 Done |
| Design system ("royal" finish), realistic rooms, figures, camera lens | 🟢 Done |
| Title, ghost drift, possession, look-around, perception, overheard sentence | 🟢 Done |
| Evidence, Grimoire, curse lifted, reflection | 🟢 Done |
| Audio (drone, whoosh, heartbeat, shatter chime, swell) | 🟢 Done (per-sound hearing mix cut) |
| Calm mode, high contrast, keyboard and screen-reader path | 🟢 Done |
| Your Story mode (AI service + screens) | 🟢 Done (eval with a real API key pending) |
| Playwright smoke test in CI | 🟢 Done |
| Vercel deployment config (static site + `/api/generate-scene`) | 🟢 Done, not yet deployed |
| Live URL, integrated-GPU fps run, Your Story eval, demo video, submission | ⚪ To do (needs accounts and a key) |

## How to play

- **Ghost view:** drift with **WASD** or the **arrow keys** and **drag** to turn. Move close to a person and press **Enter**, or click them, to possess them.
- **Inside someone:** **drag** or use the **arrow keys** to look around. A clue glows only when you look at it: click or press **Enter** to inspect it. The **Overheard** strip fills in the words this person heard.
- **G** opens the Grimoire, where you use evidence to expose assumptions. **Esc** leaves a body or closes a panel. **M** mutes.
- Every action also has a button, so the game works with only Tab and Enter.

## Run locally

Requires Node 24+ and pnpm.

```
pnpm install
pnpm --filter @possessed/web dev          # the game, http://localhost:5173
pnpm --filter @possessed/scene-ai dev     # optional: Your Story mode on :8787
pnpm -r --workspace-concurrency=1 test    # all unit tests
pnpm --filter @possessed/web e2e          # smoke test on the production build
```

Your Story mode needs `OPENROUTER_API_KEY` in `services/scene-ai/.env` (see `.env.example`). Never commit that file.

## Deploy (Vercel)

The repository is set up for Vercel with no extra configuration beyond the key:

1. Import the GitHub repository at [vercel.com/new](https://vercel.com/new). Keep the root directory as the repository root; `vercel.json` sets the install and build commands.
2. In **Project → Settings → Environment Variables**, add `OPENROUTER_API_KEY` (and optionally `OPENROUTER_MODEL`, `RATE_LIMIT_PER_HOUR`).
3. Deploy. The build writes `.vercel/output` (Build Output API v3): the game as static files plus one Node function at `/api/generate-scene`, bundled into a single file by `services/scene-ai/scripts/build-vercel.mjs`.

To check the deployment output locally: `pnpm --filter @possessed/web build && pnpm --filter @possessed/scene-ai build:vercel`.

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
│   └── hooks/                  Agent hooks: leak check, scene validation, schema-doc sync, reduced motion
├── apps/
│   └── web/                    The game (React + React Three Fiber)
├── services/
│   └── scene-ai/               AI scene-generation service for Your Story mode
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

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React + TypeScript + Vite |
| 3D | React Three Fiber, drei, postprocessing |
| State | Zustand |
| Schema & validation | Zod (shared package) |
| AI scene generation | OpenRouter (DeepSeek V4.1 Flash) via a serverless function, Claude API as fallback |
| Hosting | Vercel (static site + one Node function), see Deploy above |

The reasoning is in [docs/04-architecture/tech-stack.md](docs/04-architecture/tech-stack.md) and [docs/decisions](docs/decisions/).

---

## Hackathon

- **Event:** Kiroween 2026 (Devpost)
- **Category:** Costume Contest: exceptional, Halloween-inspired UI where the spooky design enhances the functionality
- **Requirements we must meet:** see [docs/01-research/hackathon-requirements.md](docs/01-research/hackathon-requirements.md)

---

## License

[MIT](LICENSE)
