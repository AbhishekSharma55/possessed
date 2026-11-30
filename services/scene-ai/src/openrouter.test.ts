import { describe, expect, it, vi } from "vitest";
import { ClaudeRefusalError, ClaudeTruncatedError, ClaudeUnavailableError } from "./errors";
import {
  DEFAULT_OPENROUTER_MODEL,
  OPENROUTER_URL,
  buildChatRequest,
  createOpenRouterClient,
  extractChatText,
  isBusyStatus,
  type PostJson,
} from "./openrouter";

const userMessage = [{ role: "user" as const, content: "hello" }];

function okBody(content: string, finish = "stop") {
  return { choices: [{ finish_reason: finish, message: { content } }] };
}

function fakePost(status: number, body: unknown) {
  return vi.fn<PostJson>().mockResolvedValue({ status, json: () => Promise.resolve(body) });
}

describe("buildChatRequest", () => {
  it("puts the system prompt first and keeps the conversation in order", () => {
    const request = buildChatRequest("m", "generate", "be kind", [
      { role: "user", content: "a" },
      { role: "assistant", content: "b" },
      { role: "user", content: "c" },
    ]);
    expect(request.messages.map((m) => m.role)).toEqual(["system", "user", "assistant", "user"]);
    expect(request.messages[0]?.content).toBe("be kind");
    expect(request.model).toBe("m");
  });

  it("classifier: no reasoning, 256 tokens, JSON mode", () => {
    const request = buildChatRequest(DEFAULT_OPENROUTER_MODEL, "classify", "s", userMessage);
    expect(request.reasoning).toEqual({ effort: "none", exclude: true });
    expect(request.max_tokens).toBe(256);
    expect(request.response_format).toEqual({ type: "json_object" });
  });

  it("generation: low reasoning, 16000 tokens, JSON mode", () => {
    const request = buildChatRequest(DEFAULT_OPENROUTER_MODEL, "generate", "s", userMessage);
    expect(request.reasoning).toEqual({ effort: "low", exclude: true });
    expect(request.max_tokens).toBe(16000);
  });

  it("rejects an assistant prefill and an empty conversation", () => {
    expect(() => buildChatRequest("m", "generate", "s", [{ role: "assistant", content: "{" }])).toThrow(/role 'user'/);
    expect(() => buildChatRequest("m", "generate", "s", [])).toThrow(/role 'user'/);
  });
});

describe("extractChatText", () => {
  it("returns the reply text", () => {
    expect(extractChatText(okBody('{"verdict":"ok"}'))).toBe('{"verdict":"ok"}');
  });

  it("treats a cut-off reply as truncated", () => {
    expect(() => extractChatText(okBody('{"partial":', "length"))).toThrow(ClaudeTruncatedError);
  });

  it("treats a content filter or a refusal as a refusal", () => {
    expect(() => extractChatText(okBody("", "content_filter"))).toThrow(ClaudeRefusalError);
    expect(() =>
      extractChatText({ choices: [{ finish_reason: "stop", message: { content: "", refusal: "I can't help" } }] }),
    ).toThrow(ClaudeRefusalError);
  });

  it("treats an error inside a 200 body like its status code", () => {
    expect(() => extractChatText({ error: { code: 429, message: "slow down" } })).toThrow(
      expect.objectContaining({ name: "ClaudeUnavailableError", busy: true }),
    );
    expect(() => extractChatText({ error: { code: 400, message: "bad" } })).toThrow(
      expect.objectContaining({ busy: false }),
    );
  });

  it("treats a body with no choices as busy, and non-string content as empty", () => {
    expect(() => extractChatText({})).toThrow(ClaudeUnavailableError);
    expect(extractChatText({ choices: [{ finish_reason: "stop", message: { content: 5 } }] })).toBe("");
  });
});

describe("isBusyStatus", () => {
  it.each([408, 429, 500, 502, 503])("%i is worth retrying later", (status) => {
    expect(isBusyStatus(status)).toBe(true);
  });
  it.each([400, 401, 402, 403, 404])("%i is not", (status) => {
    expect(isBusyStatus(status)).toBe(false);
  });
});

describe("createOpenRouterClient with a fake HTTP call", () => {
  it("posts the request with the key and returns the text", async () => {
    const post = fakePost(200, okBody("ok"));
    const client = createOpenRouterClient({ apiKey: "test-key", post });
    await expect(client.complete("sys", userMessage, "classify")).resolves.toBe("ok");
    const [url, init] = post.mock.calls[0]!;
    expect(url).toBe(OPENROUTER_URL);
    expect(init.headers["authorization"]).toBe("Bearer test-key");
    const sent = JSON.parse(init.body) as { model: string };
    expect(sent.model).toBe(DEFAULT_OPENROUTER_MODEL);
  });

  it("uses the configured model", async () => {
    const post = fakePost(200, okBody("ok"));
    await createOpenRouterClient({ apiKey: "k", model: "other/model", post }).complete("s", userMessage, "generate");
    expect((JSON.parse(post.mock.calls[0]![1].body) as { model: string }).model).toBe("other/model");
  });

  it("maps HTTP 429 to busy and 401 to a plain failure", async () => {
    await expect(
      createOpenRouterClient({ apiKey: "k", post: fakePost(429, {}) }).complete("s", userMessage, "generate"),
    ).rejects.toMatchObject({ name: "ClaudeUnavailableError", busy: true });
    await expect(
      createOpenRouterClient({ apiKey: "k", post: fakePost(401, {}) }).complete("s", userMessage, "generate"),
    ).rejects.toMatchObject({ name: "ClaudeUnavailableError", busy: false });
  });

  it("maps a network failure or timeout to busy", async () => {
    const post = vi.fn<PostJson>().mockRejectedValue(new Error("offline"));
    await expect(createOpenRouterClient({ apiKey: "k", post }).complete("s", userMessage, "generate")).rejects.toMatchObject({
      busy: true,
    });
  });

  it("does not call the API when the request is invalid", async () => {
    const post = fakePost(200, okBody("ok"));
    await expect(
      createOpenRouterClient({ apiKey: "k", post }).complete("s", [{ role: "assistant", content: "{" }], "generate"),
    ).rejects.toThrow(/role 'user'/);
    expect(post).not.toHaveBeenCalled();
  });
});
