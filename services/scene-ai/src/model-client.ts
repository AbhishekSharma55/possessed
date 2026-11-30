// Picks the model client for the configured provider (ADR-0005). The rest of the service only
// sees the ClaudeClient seam, so switching providers changes nothing else.
import { createClaudeClient, unconfiguredClaudeClient } from "./claude";
import type { Config } from "./config";
import { createOpenRouterClient } from "./openrouter";
import type { ClaudeClient } from "./types";

export function createModelClient(config: Config): ClaudeClient {
  if (config.apiKey === undefined || config.provider === "none") return unconfiguredClaudeClient;
  if (config.provider === "openrouter") {
    return createOpenRouterClient({ apiKey: config.apiKey, model: config.model });
  }
  return createClaudeClient({ apiKey: config.apiKey, model: config.model });
}

/** Which environment variable holds the key, for start-up messages (never the key itself). */
export function keyVariable(config: Config): string {
  return config.provider === "anthropic" ? "ANTHROPIC_API_KEY" : "OPENROUTER_API_KEY";
}
