# Planned Kiro Hooks

These hooks will be created in Kiro during the build (week 2, deliverable B5). They are documented here first so both team members agree on behaviour. Once created, each hook's config file will live in this folder next to this README.

| Hook | Trigger | Action | Owner |
|---|---|---|---|
| **Validate scene on save** | File saved: `apps/web/public/scenes/**/*.json` | Run the scene validator and report broken references or rule violations | B |
| **Evidence leak check** | File saved: scene JSON, or `apps/web/src/features/**`, `apps/web/src/world/**` | Check that no evidence or assumption is rendered or listed for characters outside `visibleTo` / `heldBy`. Flag any rendering code that reads `belief` directly instead of `PerceptionLayers`. | B |
| **Schema/doc sync** | File saved: `packages/scene-schema/src/**` | Compare the schema with `docs/04-architecture/data-model.md` and propose a doc update if they differ | B |
| **Reduced-motion guard** | File saved: `apps/web/src/features/**/*.tsx`, `apps/web/src/world/**/*.tsx` | Check new animations for a `calmMode` / `prefers-reduced-motion` branch | A |
| **Accessibility checklist** | Manual trigger | Walk through `docs/03-design/accessibility.md` against the current build and update ticks | A |

Every time a hook catches a real issue, log it in `docs/06-demo/kiro-usage-log.md` with a screenshot. These become evidence for the submission write-up.
