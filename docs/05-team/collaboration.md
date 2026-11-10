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
2. Branch from `main`: `world/<thing>` or `mind/<thing>`.
3. Commit using Conventional Commits (see [CONTRIBUTING.md](../../CONTRIBUTING.md)).
4. Open a PR and link the issue (`Closes #12`). Add a screenshot or GIF for visual changes.
5. The other person reviews within 12 hours.
6. Squash-merge to `main`. Vercel deploys automatically.

## Branch protection on `main`

- Require a pull request before merging
- Require 1 approval, except a self-merge after 24 hours with a note
- Require status checks: lint, unit tests, schema validation (added in week 1)

## Labels

| Label | Meaning |
|---|---|
| `world` | Person A's area |
| `mind` | Person B's area |
| `contract` | Touches the scene schema. Both must approve. |
| `P0` / `P1` / `P2` | Priority from the PRD |
| `demo` | Matters for the demo video |
| `kiro` | Kiro specs, hooks or steering |
| `blocked` | Waiting on something |

## Definition of done

A task is done when:
- [ ] It works on the deployed preview, not only locally
- [ ] Tests pass (for engine and schema work)
- [ ] It meets the accessibility rules that apply to it
- [ ] The related Kiro spec tasks are ticked
- [ ] The other person has seen it

## Conflict resolution

- **Design questions** (how it looks): Person A decides.
- **Logic and content questions** (what is true, what a character knows): Person B decides.
- **Scope questions:** the PRD priority decides. If both disagree, cut the item to the next lower priority.
