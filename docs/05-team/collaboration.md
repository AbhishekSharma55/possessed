# Collaboration Guide

## Communication

| Channel | Use |
|---|---|
| Daily 10-minute call | Sync: done, next, blocked |
| Chat | Quick questions, links, screenshots |
| GitHub Issues | Every task. One issue per deliverable in [work-split.md](work-split.md). |
| GitHub Projects board | Columns: Backlog · This week · In progress · In review · Done |
| Pull request comments | Code and design feedback |

## Daily sync template

```
Done:      <what shipped since yesterday>
Next:      <what I'm doing today>
Blocked:   <anything waiting on the other person>
Demo clip: <yes/no: did I record anything cool for the video?>
```

## Git workflow

1. Pick an issue and assign yourself.
2. Branch from `main`: `<feature>/<thing>` (e.g. `grimoire/shatter`), or `ui-kit/<thing>` / `contract/<thing>` for shared areas.
3. Commit using Conventional Commits (see [CONTRIBUTING.md](../../CONTRIBUTING.md)).
4. Open a PR and link the issue (`Closes #12`). Add a screenshot or GIF for visual changes.
5. The other person reviews within 12 hours.
6. Squash-merge to `main`.

## Branch protection on `main`

- Require a pull request before merging
- Require 1 approval, except a self-merge after 24 hours with a note
- Require status checks: lint, unit tests, schema validation (added in week 1)

## Labels

| Label | Meaning |
|---|---|
| `owner:A` | A Possession feature (title, ghost view, possession, perception, audio, Scene 1 set) |
| `owner:B` | A Curse feature (inspect, Grimoire, curse lifted, Your Story, Scene 2) |
| `ui-kit` | Touches the design system, `world/core` or `store.ts`. Both must approve. |
| `contract` | Touches the scene schema. Both must approve. |
| `P0` / `P1` / `P2` | Priority from the PRD |
| `demo` | Matters for the demo video |
| `kiro` | Kiro specs, hooks or steering |
| `blocked` | Waiting on something |

## Definition of done

A task is done when:
- [ ] It works in a production build (`pnpm build && pnpm preview`), not only in dev
- [ ] Tests pass (for engine and schema work)
- [ ] It follows [AGENTS.md](../../AGENTS.md) (tokens, primitives, folder layout)
- [ ] It meets the accessibility rules that apply to it
- [ ] The related Kiro spec tasks are ticked
- [ ] The other person has seen it

## Conflict resolution

- **Questions inside a feature:** the feature owner decides.
- **Design-system questions** (tokens, primitives, motion): Person A decides, because A builds the design system. The answer is written into `AGENTS.md` so it applies to both.
- **Schema and content-truth questions** (what is true, what a character knows): Person B decides, because B maintains the schema.
- **Scope questions:** the PRD priority decides. If both disagree, cut the item to the next lower priority.
