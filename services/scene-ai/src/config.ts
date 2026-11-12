// Reads settings from environment variables. Never prints or returns the key in logs.

export type Config = {
  apiKey: string | undefined;
  model: string;
  rateLimitPerHour: number;
};

export const DEFAULT_RATE_LIMIT_PER_HOUR = 10;

export function readConfig(env: Record<string, string | undefined>): Config {
  const parsed = Number.parseInt(env["RATE_LIMIT_PER_HOUR"] ?? "", 10);
  const apiKey = env["ANTHROPIC_API_KEY"]?.trim();
  return {
    apiKey: apiKey === undefined || apiKey === "" ? undefined : apiKey,
    model: env["SCENE_AI_MODEL"]?.trim() || "claude-sonnet-5-5",
    rateLimitPerHour: Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_RATE_LIMIT_PER_HOUR,
  };
}
