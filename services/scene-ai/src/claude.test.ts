import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import {
  CLASSIFIER_MAX_TOKENS,
  DEFAULT_MODEL,
  FALLBACK_BETA,
  GENERATION_MAX_TOKENS,
  buildRequest,
  createClaudeClient,
  extractText,
  toUnavailableError,
  type CreateMessage,
  type MessageLike,
} from "./claude";
import { ClaudeRefusalError, ClaudeTruncatedError, ClaudeUnavailableError } from "./errors";

const userMessage = [{ role: "user" as const, content: "hello" }];

function reply(text: string, stopReason: string | null = "end_turn"): MessageLike {
  return { stop_reason: stopReason, content: [{ type: "text", text }] };
}

function apiError(status: number): Error {
  return Anthropic.APIError.generate(status, { type: "error", error: { message: "x" } }, "x", new Headers());
}

describe("buildRequest (4.6b parameter rules)", () => {
  const forbidden = ["temperature", "top_p", "top_k"];

  it.each(["classify", "generate"] as const)("never sends sampling parameters (%s)", (purpose) => {
    const sent = Object.keys(buildRequest(DEFAULT_MODEL, purpose, "system", userMessage));
    for (const key of forbidden) {
      expect(sent, key).not.toContain(key);
    }
  });

  it.each(["classify", "generate"] as const)("never sends budget_tokens or thinking disabled (%s)", (purpose) => {
    const params = buildRequest(DEFAULT_MODEL, purpose, "system", userMessage);
    expect(JSON.stringify(params)).not.toContain("budget_tokens");
    expect(JSON.stringify(params)).not.toContain('"disabled"');
  });

  it("classifier: thinking is exactly { type: 'between_tools' }, effort low, 256 tokens", () => {
    const params = buildRequest(DEFAULT_MODEL, "classify", "system", userMessage);
    expect(params.thinking).toEqual({ type: "between_tools" });
    expect(params.output_config).toEqual({ effort: "low" });
    expect(params.max_tokens).toBe(256);
    expect(CLASSIFIER_MAX_TOKENS).toBe(256);
  });

  it("generation: no thinking field, effort medium, 16000 tokens", () => {
    const params = buildRequest(DEFAULT_MODEL, "generate", "system", userMessage);
    expect(params).not.toHaveProperty("thinking");
    expect(params.output_config).toEqual({ effort: "medium" });
    expect(params.max_tokens).toBe(16000);
    expect(GENERATION_MAX_TOKENS).toBe(16000);
  });

  it.each(["classify", "generate"] as const)("enables server-side refusal fallback (%s)", (purpose) => {
    const params = buildRequest(DEFAULT_MODEL, purpose, "system", userMessage);
    expect(params.betas).toEqual(["server-side-fallback-2026-07-01"]);
    expect(FALLBACK_BETA).toBe("server-side-fallback-2026-07-01");
    expect(params.fallbacks).toBe("default");
  });

  it("passes the model and system prompt through", () => {
    const params = buildRequest("claude-sonnet-5-5", "generate", "be kind", userMessage);
    expect(params.model).toBe("claude-sonnet-5-5");
    expect(params.system).toBe("be kind");
  });

  it("rejects an assistant prefill (last message from the assistant)", () => {
    expect(() =>
      buildRequest(DEFAULT_MODEL, "generate", "s", [
        { role: "user", content: "a" },
        { role: "assistant", content: "{" },
      ]),
    ).toThrow(/last message must have role 'user'/);
  });

  it("rejects an empty message list", () => {
    expect(() => buildRequest(DEFAULT_MODEL, "generate", "s", [])).toThrow(/role 'user'/);
  });

  it("accepts a conversation that ends with the user after an assistant turn", () => {
    expect(() =>
      buildRequest(DEFAULT_MODEL, "generate", "s", [
        { role: "user", content: "a" },
        { role: "assistant", content: "b" },
        { role: "user", content: "c" },
      ]),
    ).not.toThrow();
  });
});

describe("extractText (stop_reason first, text blocks only)", () => {
  it("returns the text of a normal reply", () => {
    expect(extractText(reply("hello"))).toBe("hello");
  });

  it("throws ClaudeRefusalError on a refusal", () => {
    expect(() => extractText(reply("sorry", "refusal"))).toThrow(ClaudeRefusalError);
  });

  it("checks stop_reason before reading content (a refusal with no content still refuses)", () => {
    expect(() => extractText({ stop_reason: "refusal", content: [] })).toThrow(ClaudeRefusalError);
  });

  it("throws ClaudeTruncatedError on max_tokens even when some text arrived", () => {
    expect(() => extractText(reply('{"partial":', "max_tokens"))).toThrow(ClaudeTruncatedError);
  });

  it("ignores blocks that are not text and joins the text blocks", () => {
    const message: MessageLike = {
      stop_reason: "end_turn",
      content: [
        { type: "thinking", text: "private reasoning" },
        { type: "text", text: "{\"a\":" },
        { type: "tool_use" },
        { type: "text", text: "1}" },
      ],
    };
    expect(extractText(message)).toBe('{"a":1}');
  });

  it("returns an empty string when there are no text blocks", () => {
    expect(extractText({ stop_reason: "end_turn", content: [{ type: "thinking" }] })).toBe("");
  });

  it("ignores a text block whose text is not a string", () => {
    expect(extractText({ stop_reason: "end_turn", content: [{ type: "text", text: 5 }] })).toBe("");
  });
});

describe("toUnavailableError (typed SDK classes)", () => {
  it("maps RateLimitError to a busy error", () => {
    const mapped = toUnavailableError(apiError(429));
    expect(apiError(429)).toBeInstanceOf(Anthropic.RateLimitError);
    expect(mapped).toBeInstanceOf(ClaudeUnavailableError);
    expect((mapped as ClaudeUnavailableError).busy).toBe(true);
  });

  it.each([500, 502, 503, 529])("maps a %i server error to a busy error", (status) => {
    const mapped = toUnavailableError(apiError(status));
    expect(mapped).toBeInstanceOf(ClaudeUnavailableError);
    expect((mapped as ClaudeUnavailableError).busy).toBe(true);
  });

  it("maps a connection failure to a busy error", () => {
    const mapped = toUnavailableError(new Anthropic.APIConnectionError({ message: "offline" }));
    expect((mapped as ClaudeUnavailableError).busy).toBe(true);
  });

  it.each([400, 401, 403])("maps a %i client error to a non-busy failure", (status) => {
    const mapped = toUnavailableError(apiError(status));
    expect(mapped).toBeInstanceOf(ClaudeUnavailableError);
    expect((mapped as ClaudeUnavailableError).busy).toBe(false);
  });

  it("maps unknown errors to a non-busy failure", () => {
    expect((toUnavailableError(new Error("boom")) as ClaudeUnavailableError).busy).toBe(false);
  });

  it("keeps our own error classes unchanged", () => {
    const refusal = new ClaudeRefusalError();
    expect(toUnavailableError(refusal)).toBe(refusal);
  });

  it("does not decide by message text", () => {
    const lookalike = new Error("429 rate limit exceeded");
    expect((toUnavailableError(lookalike) as ClaudeUnavailableError).busy).toBe(false);
  });
});

describe("createClaudeClient with a fake SDK", () => {
  it("sends the built request and returns the reply text", async () => {
    const create = vi.fn<CreateMessage>().mockResolvedValue(reply("ok"));
    const client = createClaudeClient({ apiKey: "test", createMessage: create });
    await expect(client.complete("sys", userMessage, "classify")).resolves.toBe("ok");
    expect(create).toHaveBeenCalledTimes(1);
    const sent = create.mock.calls[0]?.[0];
    expect(sent?.model).toBe(DEFAULT_MODEL);
    expect(sent?.thinking).toEqual({ type: "between_tools" });
    expect(sent?.fallbacks).toBe("default");
  });

  it("uses the configured model", async () => {
    const create = vi.fn<CreateMessage>().mockResolvedValue(reply("ok"));
    const client = createClaudeClient({ apiKey: "test", model: "other-model", createMessage: create });
    await client.complete("sys", userMessage, "generate");
    expect(create.mock.calls[0]?.[0].model).toBe("other-model");
  });

  it("rejects with ClaudeRefusalError when the model refuses", async () => {
    const create = vi.fn<CreateMessage>().mockResolvedValue(reply("", "refusal"));
    const client = createClaudeClient({ apiKey: "test", createMessage: create });
    await expect(client.complete("s", userMessage, "generate")).rejects.toBeInstanceOf(ClaudeRefusalError);
  });

  it("rejects with ClaudeTruncatedError on max_tokens", async () => {
    const create = vi.fn<CreateMessage>().mockResolvedValue(reply("{", "max_tokens"));
    const client = createClaudeClient({ apiKey: "test", createMessage: create });
    await expect(client.complete("s", userMessage, "generate")).rejects.toBeInstanceOf(ClaudeTruncatedError);
  });

  it("maps a rate limit from the SDK to a busy ClaudeUnavailableError", async () => {
    const create = vi.fn<CreateMessage>().mockRejectedValue(apiError(429));
    const client = createClaudeClient({ apiKey: "test", createMessage: create });
    await expect(client.complete("s", userMessage, "generate")).rejects.toMatchObject({
      name: "ClaudeUnavailableError",
      busy: true,
    });
  });

  it("does not call the SDK when the request is invalid (assistant last)", async () => {
    const create = vi.fn<CreateMessage>();
    const client = createClaudeClient({ apiKey: "test", createMessage: create });
    await expect(
      client.complete("s", [{ role: "assistant", content: "{" }], "generate"),
    ).rejects.toThrow(/role 'user'/);
    expect(create).not.toHaveBeenCalled();
  });
});
