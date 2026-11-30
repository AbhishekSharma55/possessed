import { describe, expect, it } from "vitest";
import { DEFAULT_RATE_LIMIT_PER_HOUR, readConfig } from "./config";
import { createModelClient, keyVariable } from "./model-client";
import { unconfiguredClaudeClient } from "./claude";

describe("readConfig", () => {
  it("has no provider and the OpenRouter default model when no key is set", () => {
    expect(readConfig({})).toEqual({
      provider: "none",
      apiKey: undefined,
      model: "deepseek/deepseek-v4.1-flash-1017",
      rateLimitPerHour: 10,
    });
    expect(DEFAULT_RATE_LIMIT_PER_HOUR).toBe(10);
  });

  it("uses OpenRouter when OPENROUTER_API_KEY is set, with OPENROUTER_MODEL", () => {
    expect(readConfig({ OPENROUTER_API_KEY: " k ", OPENROUTER_MODEL: "deepseek/x", RATE_LIMIT_PER_HOUR: "3" })).toEqual({
      provider: "openrouter",
      apiKey: "k",
      model: "deepseek/x",
      rateLimitPerHour: 3,
    });
  });

  it("prefers OpenRouter when both keys are set", () => {
    expect(readConfig({ OPENROUTER_API_KEY: "o", ANTHROPIC_API_KEY: "a" }).provider).toBe("openrouter");
  });

  it("falls back to Anthropic with SCENE_AI_MODEL when only ANTHROPIC_API_KEY is set", () => {
    expect(readConfig({ ANTHROPIC_API_KEY: "a", SCENE_AI_MODEL: "m" })).toMatchObject({
      provider: "anthropic",
      apiKey: "a",
      model: "m",
    });
    expect(readConfig({ ANTHROPIC_API_KEY: "a" }).model).toBe("claude-sonnet-5-5");
  });

  it("treats empty keys as not set", () => {
    expect(readConfig({ OPENROUTER_API_KEY: "", ANTHROPIC_API_KEY: " " }).apiKey).toBeUndefined();
  });

  it.each(["abc", "0", "-5", ""])("falls back to 10 for RATE_LIMIT_PER_HOUR=%j", (value) => {
    expect(readConfig({ RATE_LIMIT_PER_HOUR: value }).rateLimitPerHour).toBe(10);
  });
});

describe("createModelClient", () => {
  it("returns the unconfigured client when no key is set", () => {
    expect(createModelClient(readConfig({}))).toBe(unconfiguredClaudeClient);
  });

  it("names the right key variable for start-up messages", () => {
    expect(keyVariable(readConfig({ OPENROUTER_API_KEY: "k" }))).toBe("OPENROUTER_API_KEY");
    expect(keyVariable(readConfig({ ANTHROPIC_API_KEY: "k" }))).toBe("ANTHROPIC_API_KEY");
    expect(keyVariable(readConfig({}))).toBe("OPENROUTER_API_KEY");
  });
});
