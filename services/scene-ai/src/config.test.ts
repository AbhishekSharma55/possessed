import { describe, expect, it } from "vitest";
import { DEFAULT_RATE_LIMIT_PER_HOUR, readConfig } from "./config";

describe("readConfig", () => {
  it("uses the documented defaults", () => {
    expect(readConfig({})).toEqual({ apiKey: undefined, model: "claude-sonnet-5-5", rateLimitPerHour: 10 });
    expect(DEFAULT_RATE_LIMIT_PER_HOUR).toBe(10);
  });

  it("reads the three variables", () => {
    expect(readConfig({ ANTHROPIC_API_KEY: " k ", SCENE_AI_MODEL: "m", RATE_LIMIT_PER_HOUR: "3" })).toEqual({
      apiKey: "k",
      model: "m",
      rateLimitPerHour: 3,
    });
  });

  it("treats an empty key as not set", () => {
    expect(readConfig({ ANTHROPIC_API_KEY: "" }).apiKey).toBeUndefined();
  });

  it.each(["abc", "0", "-5", ""])("falls back to 10 for RATE_LIMIT_PER_HOUR=%j", (value) => {
    expect(readConfig({ RATE_LIMIT_PER_HOUR: value }).rateLimitPerHour).toBe(10);
  });
});
