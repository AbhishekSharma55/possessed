# ADR-0005: Your Story mode uses OpenRouter (DeepSeek V4.1 Flash) by default

- **Status:** Accepted
- **Date:** 2026-11-30
- **Deciders:** Project owner (the project now has a single owner)

## Context
The stack named the Claude API (`claude-sonnet-5-5`) for Your Story mode. We have an OpenRouter key and no Anthropic key, and the 20-prompt eval has never been run for that reason. OpenRouter serves `deepseek/deepseek-v4.1-flash-1017` through an OpenAI-compatible chat completions API with JSON mode and a `reasoning` effort setting, at a low cost per scene.

## Decision
1. The scene-ai service picks its provider from the environment: **OpenRouter when `OPENROUTER_API_KEY` is set** (model `OPENROUTER_MODEL`, default `deepseek/deepseek-v4.1-flash-1017`), otherwise Anthropic when `ANTHROPIC_API_KEY` is set (model `SCENE_AI_MODEL`, default `claude-sonnet-5-5`).
2. `src/openrouter.ts` implements the same `ClaudeClient` seam as `src/claude.ts`, with plain `fetch` (no new dependency). The handler, safety screen, generation, single repair retry and `validateScene()` are unchanged, so ADR-0004 still holds.
3. Request rules: system prompt first, last message from the user, JSON mode, `reasoning.effort` `none` for the safety screen and `low` for generation, reasoning text excluded. `finish_reason: "length"` counts as truncated (one repair), a content filter or refusal counts as a refusal (support for the screen, an error for generation), and 408/429/5xx or network failures count as busy.
4. Keys live only in `services/scene-ai/.env` (git-ignored) or the host's environment variables.

## Consequences
- ✅ Your Story mode can run with the key we have, and the eval can finally run.
- ✅ Claude stays available as a fallback with no code change.
- ❌ A different model can produce scenes of different quality. The eval (≥ 90% valid, p90 ≤ 20 s) decides whether the default stays.
- ❌ OpenRouter forwards requests to the model's provider, so user text passes through one more service. It is still never stored or logged by us.
