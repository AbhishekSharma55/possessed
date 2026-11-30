// Public API of @possessed/scene-ai: a hosting-agnostic handler plus its building blocks.
export { handleGenerateScene } from "./handler";
export type { Deps, RequestContext } from "./handler";
export { createClaudeClient, unconfiguredClaudeClient } from "./claude";
export { createOpenRouterClient } from "./openrouter";
export { createModelClient } from "./model-client";
export { createRateLimiter } from "./rate-limit";
export { readConfig, type Config, type Provider } from "./config";
export type { ApiResponseBody, ClaudeClient, RateLimiter } from "./types";
