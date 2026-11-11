# services/scene-ai

The serverless endpoint that powers **Your Story mode**. It turns a user's description of a real misunderstanding into a validated scene.

> **Status:** Built and tested with a fake Claude client. The real Claude calls and the evaluation have not been run yet (they need an API key).

- **Endpoint:** `POST /api/generate-scene`
- **Model:** Claude API (`claude-sonnet-5-5`), overridable with `SCENE_AI_MODEL`
- **Spec:** [.kiro/specs/your-story-mode](../../.kiro/specs/your-story-mode/requirements.md)
- **Decision record:** [ADR-0004](../../docs/decisions/ADR-0004-ai-output-schema-validated.md)

## How it works

```
request → validate (Zod) → rate limit → keyword screen → Claude safety screen → generate → validateScene → (one repair) → response
```

`handleGenerateScene(body, { ip }, deps)` in `src/handler.ts` is hosting-agnostic: it takes a parsed body and returns a standard `Response`. Hosting is not decided yet, so the deployed function will be a thin wrapper around it, like `src/dev-server.ts`.

Request: `{ "description": string (20-800 chars), "people": string[] (2-4 unique names) }`

Response body is one of:

| `type` | Status | Meaning |
|---|---|---|
| `scene` | 200 | A scene that passed `validateScene` with `source: "generated"` |
| `support` | 200 | Caring message and resource links, instead of a scene |
| `error` | 400, 429, 502, 503 | Bad request, rate limited (with `Retry-After`), generation failed, or API busy |

Safety fails closed: if the safety screen cannot run, the service returns an error and never generates.

## Run it

```
pnpm --filter @possessed/scene-ai dev        # dev server on http://localhost:8787/api/generate-scene
pnpm --filter @possessed/scene-ai test       # unit tests, fake Claude, no network
pnpm --filter @possessed/scene-ai typecheck
pnpm --filter @possessed/scene-ai eval       # 20-prompt evaluation against the real API
```

Copy `.env.example` to `.env` (git-ignored) and add your key. Without a key the dev server still starts and answers with an error, and `eval` prints how to run it and skips.

`eval` reports the valid rate (first try and after repair), support accuracy and p90 latency, and writes `eval-results.md`. Targets: valid rate at least 90 percent, p90 at most 20 seconds.

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | Local `.env` or hosting env vars, **never committed** | Claude API access |
| `RATE_LIMIT_PER_HOUR` | Local `.env` or hosting env vars | Requests per IP per hour. Default `10` |
| `SCENE_AI_MODEL` | Local `.env` or hosting env vars | Default `claude-sonnet-5-5` |

## Claude API rules for this model

`src/claude.ts` follows the API rules for `claude-sonnet-5-5` (listed in its header comment): no sampling parameters, no `budget_tokens` or `thinking: disabled`, no assistant prefill, `stop_reason` checked before reading content, server-side refusal fallback enabled, and typed SDK errors. `src/claude.test.ts` covers each rule with fake SDK responses.

## Privacy

User text is used for the request only. It is never stored, and the log line contains only lengths, counts and the outcome.

## Layout

| Path | Purpose |
|---|---|
| `src/handler.ts` | The endpoint logic |
| `src/claude.ts`, `src/errors.ts` | Real Claude client and its error classes |
| `src/generate.ts` | Call, parse, validate, single repair |
| `src/safety/` | Keyword pre-filter, Claude classifier, support resources |
| `src/prompts/` | `system.md`, `repair.md`, `few-shot-empty-chair.json`, `build-prompt.ts` |
| `src/rate-limit.ts` | In-memory sliding window per IP |
| `scripts/eval.ts`, `test-prompts.json` | Evaluation set and runner |
