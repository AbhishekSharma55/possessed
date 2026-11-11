# Hackathon Requirements: Kiroween 2026

> ⚠️ **Verification status (checked 2026-11-12).** The official Devpost rules page (kiroween.devpost.com/rules) returns 403 without a login, so it could not be read automatically. Dates below come from a third-party listing ([Internshala](https://internshala.com/competitions/?p=13309)). Rows marked **repo ✓** were checked directly in this repository. **Before submitting, open the official Devpost rules page while logged in and confirm every row marked ☐**, especially the rule on using AI tools other than Kiro.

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
| 1 | Project created during the hackathon period (reported start: Oct 30, 2026; first commit Nov 2026) | Both | ☐ |
| 2 | Public GitHub repository | B | ☐ **Repo is private today, make it public before submitting** |
| 3 | `.kiro/` directory at the repository root, **not** git-ignored | B | repo ✓ (22 tracked files, not ignored) |
| 4 | OSI-approved open-source license visible in the repo (we use MIT) | B | repo ✓ (`LICENSE`, MIT) |
| 5 | Working, publicly accessible application URL | A | ☐ |
| 6 | Demo video, **3 minutes or less**, public on YouTube (or another allowed host) | Both | ☐ |
| 7 | Written description of how Kiro was used (specs, steering, hooks, MCP, vibe coding) | B | ☐ |
| 8 | Category selected on the submission form: Costume Contest | B | ☐ |
| 9 | Any third-party assets are licensed for use, with credits listed | A | ☐ |

## Deadline

- **Reported deadline:** December 4, 2026 (third-party listing; the time and timezone are not confirmed, last year's was 2:00 PM PT).
- **Kiro credit request deadline:** December 1, 2026 (third-party listing).
- **Judging:** December 16, 2026 to January 29, 2027 (third-party listing).
- **Teams:** up to 3 members (third-party listing).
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
