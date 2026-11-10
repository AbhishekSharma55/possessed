# Contributing

This is a two-person hackathon project. These rules keep us fast without stepping on each other's work. The full collaboration guide is in [docs/05-team/collaboration.md](docs/05-team/collaboration.md).

## Branches

- `main` is always deployable. Nobody pushes directly to `main`.
- Work on a short-lived branch named `<area>/<short-description>`:
  - `world/possession-transition`
  - `mind/belief-engine`
  - `docs/demo-script`
  - `fix/camera-jitter`

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(world): add possession dissolve shader
fix(mind): stop evidence unlocking twice
docs: update roadmap for week 2
chore: bump three to latest patch
```

## Pull requests

- Keep PRs small: one feature or fix each.
- Fill in the PR template, including a screenshot or GIF for any visual change.
- The other person reviews within 12 hours. If they are blocked, the author may merge after 24 hours with a note.
- **Any change to the scene schema needs approval from both people.** It is the contract between our workstreams.

## Kiro

- New features start as a spec in `.kiro/specs/<feature>/` (requirements → design → tasks) before code is written.
- Keep `.kiro/steering/` up to date when a project-wide decision changes.
- The `.kiro/` directory must stay at the repository root and must not be in `.gitignore`. It is a hackathon submission requirement.

## Decisions

Any decision that is hard to reverse (a library, a data format, a scope cut) gets a short ADR in [docs/decisions](docs/decisions/README.md).
