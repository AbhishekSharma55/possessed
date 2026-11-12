# Kiro Hooks

Each hook's config file lives in this folder. Hooks marked **active** exist as JSON files here and run when their trigger fires (new hooks load on the next Kiro session start).

| Hook | Trigger | Action | Owner | Status |
|---|---|---|---|---|
| **Validate scene on save** (`validate-scene-on-save.json`) | File saved: `apps/web/public/scenes/**/*.json` | Run the scene validator and report broken references or rule violations | B | **Active** |
| **Evidence leak check** (`evidence-leak-check.json`) | File saved: scene JSON, or `apps/web/src/features/**`, `apps/web/src/world/**` | Check that no evidence or assumption is rendered or listed for characters outside `visibleTo` / `heldBy`. Flag any rendering code that reads `belief` directly instead of `PerceptionLayers`. Report only, never edits. | B | **Active** |
| **Schema/doc sync** (`schema-doc-sync.json`) | File saved: `packages/scene-schema/src/**` | Compare the schema with `docs/04-architecture/data-model.md` and propose a doc update if they differ. Report only, never edits. | B | **Active** |
| **Reduced-motion guard** | File saved: `apps/web/src/features/**/*.tsx`, `apps/web/src/world/**/*.tsx` | Check new animations for a `calmMode` / `prefers-reduced-motion` branch | A | Planned |
| **Accessibility checklist** | Manual trigger | Walk through `docs/03-design/accessibility.md` against the current build and update ticks | A | Planned |

Every time a hook catches a real issue, log it in `docs/06-demo/kiro-usage-log.md` with a screenshot. These become evidence for the submission write-up.
