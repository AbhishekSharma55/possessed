# services/scene-ai

The serverless endpoint that powers **Your Story mode**. It turns a user's description of a real misunderstanding into a validated scene.

> **Status:** Not started. Planned for week 3 (deliverables B11–B13).

- **Endpoint:** `POST /api/generate-scene`
- **Model:** Claude API (`claude-sonnet-5-5`)
- **Spec:** [.kiro/specs/your-story-mode](../../.kiro/specs/your-story-mode/requirements.md)
- **Decision record:** [ADR-0004](../../docs/decisions/ADR-0004-ai-output-schema-validated.md)

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | Vercel env only, **never committed** | Claude API access |
| `RATE_LIMIT_PER_HOUR` | Vercel env | Default `10` |
