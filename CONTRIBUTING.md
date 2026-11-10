# Contributing

This is a two-person hackathon project. These rules keep us fast without stepping on each other's work. The full collaboration guide is in [docs/05-team/collaboration.md](docs/05-team/collaboration.md).

## Branches

- `main` is always deployable. Nobody pushes directly to `main`.
- Work on a short-lived branch named `<feature>/<short-description>`:
  - `possession/dive-transition`
  - `grimoire/drag-to-expose`
  - `ui-kit/button-variants` (shared area, both approve)
  - `contract/add-evidence-icon` (scene schema, both approve)
  - `docs/demo-script`
  - `fix/camera-jitter`

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(possession): add dissolve shader
fix(inspect): stop evidence unlocking twice
feat(ui-kit): add danger button variant
docs: update roadmap for week 2
chore: bump three to latest patch
```

## Pull requests

- Keep PRs small: one feature or fix each.
- Fill in the PR template, including a screenshot or GIF for any visual change.
- The other person reviews within 12 hours. If they are blocked, the author may merge after 24 hours with a note.
- **Any change to a shared area needs approval from both people:** the scene schema (`contract`), the design system, `world/core` and the store (`ui-kit`), and `AGENTS.md`.

## Code rules

All code rules (folder layout, design tokens, component style, 3D, state, accessibility) are in [AGENTS.md](AGENTS.md). Point your coding agent at it. Kiro loads it through `.kiro/steering/agents.md`; Claude Code loads it through `CLAUDE.md`.

## Kiro

- New features start as a spec in `.kiro/specs/<feature>/` (requirements → design → tasks) before code is written.
- Keep `.kiro/steering/` up to date when a project-wide decision changes.
- The `.kiro/` directory must stay at the repository root and must not be in `.gitignore`. It is a hackathon submission requirement.

## Decisions

Any decision that is hard to reverse (a library, a data format, a scope cut) gets a short ADR in [docs/decisions](docs/decisions/README.md).
