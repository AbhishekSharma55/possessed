// Reads settings from environment variables. Never prints or returns the key in logs.
//
// Provider (ADR-0005): OpenRouter when OPENROUTER_API_KEY is set (default model
// deepseek/deepseek-v4.1-flash-1017), otherwise Anthropic when ANTHROPIC_API_KEY is set,
// otherwise none (the service answers with an error).

export type Provider = "openrouter" | "anthropic" | "none";

export type Config = {
  provider: Provider;
  apiKey: string | undefined;
  model: string;
  rateLimitPerHour: number;
};

export const DEFAULT_RATE_LIMIT_PER_HOUR = 10;
export const DEFAULT_OPENROUTER_MODEL = "deepseek/deepseek-v4.1-flash-1017";
export const DEFAULT_ANTHROPIC_MODEL = "claude-sonnet-5-5";

function value(env: Record<string, string | undefined>, name: string): string | undefined {
  const raw = env[name]?.trim();
  return raw === undefined || raw === "" ? undefined : raw;
}

export function readConfig(env: Record<string, string | undefined>): Config {
  const parsed = Number.parseInt(env["RATE_LIMIT_PER_HOUR"] ?? "", 10);
  const rateLimitPerHour = Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_RATE_LIMIT_PER_HOUR;

  const openRouterKey = value(env, "OPENROUTER_API_KEY");
  if (openRouterKey !== undefined) {
    return {
      provider: "openrouter",
      apiKey: openRouterKey,
      model: value(env, "OPENROUTER_MODEL") ?? DEFAULT_OPENROUTER_MODEL,
      rateLimitPerHour,
    };
  }
  const anthropicKey = value(env, "ANTHROPIC_API_KEY");
  if (anthropicKey !== undefined) {
    return {
      provider: "anthropic",
      apiKey: anthropicKey,
      model: value(env, "SCENE_AI_MODEL") ?? DEFAULT_ANTHROPIC_MODEL,
      rateLimitPerHour,
    };
  }
  return {
    provider: "none",
    apiKey: undefined,
    model: value(env, "OPENROUTER_MODEL") ?? DEFAULT_OPENROUTER_MODEL,
    rateLimitPerHour,
  };
}
