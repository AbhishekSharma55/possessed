# Hackathon Requirements: Kiroween 2026

> ⚠️ **Verification status.** The details below were collected during early research and **have not yet been checked against the official Devpost page by the team**. Before the end of planning, Person B must open the official rules page and tick every row in the "Verified" column. If anything differs, the official page wins and this file must be updated.

## Categories

| Category | Focus |
|---|---|
| Resurrection | Bring dead or obsolete technology back to life |
| Frankenstein | Stitch together technologies that do not normally go together |
| Skeleton Crew | One reusable foundation, two distinct applications |
| **Costume Contest** ← *our category* | Exceptional, polished, Halloween-inspired UI where the spooky design enhances functionality |

## Judging criteria (as understood)

| Criterion | How POSSESSED addresses it |
|---|---|
| Potential impact | Perspective-taking and assumption-checking apply to schools, teams and personal relationships |
| Technological implementation | Real-time perspective rendering, a belief-state engine, AI scene generation with schema validation |
| Design / quality of idea | The Halloween theme *is* the mechanic (possession = perspective) |
| Innovation | A spatial, per-character re-rendering of one moment, rather than chat role-play |
| Presentation | A three-minute video built around a single "possession" reveal |

## Submission requirements

| # | Requirement | Owner | Verified |
|---|---|---|---|
| 1 | Project created during the hackathon period (reported start: after Oct 30, 2026) | Both | ☐ |
| 2 | Public GitHub repository | B | ☐ |
| 3 | `.kiro/` directory at the repository root, **not** git-ignored | B | ☐ |
| 4 | OSI-approved open-source license visible in the repo (we use MIT) | B | ☐ |
| 5 | Working, publicly accessible application URL | A | ☐ |
| 6 | Demo video, **3 minutes or less**, public on YouTube (or another allowed host) | Both | ☐ |
| 7 | Written description of how Kiro was used (specs, steering, hooks, MCP, vibe coding) | B | ☐ |
| 8 | Category selected on the submission form: Costume Contest | B | ☐ |
| 9 | Any third-party assets are licensed for use, with credits listed | A | ☐ |

## Deadline

- **Reported deadline:** December 4, 2026, 2:00 PM Pacific Time (= December 5, 2026, 3:30 AM IST).
- **Our internal deadline:** **December 3, 2026, 11:59 PM IST.** We submit a full day early. Devpost uploads and YouTube processing can be slow.

## How we will show Kiro usage

Judges want to see Kiro used meaningfully, not as a checkbox. Our plan:

| Kiro feature | Our use |
|---|---|
| **Specs** | Every major feature has `requirements.md`, `design.md` and `tasks.md` in `.kiro/specs/` |
| **Steering** | `product.md`, `tech.md`, `structure.md` and `visual-language.md` keep both people and Kiro consistent |
| **Hooks** | Validate scene files against the schema on save, check that no scene leaks information between perspectives, and keep the accessibility checklist updated |
| **Vibe coding** | Shader experiments and transition tuning, documented with before/after notes |
| **MCP** | Only if it genuinely helps (for example, docs lookup for React Three Fiber). We will not add it just to tick a box. |

The submission write-up will include screenshots of specs and hooks in action. Person B collects these throughout the build in `docs/06-demo/kiro-usage-log.md`.
