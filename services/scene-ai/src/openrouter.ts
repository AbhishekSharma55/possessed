// The OpenRouter client (default model: deepseek/deepseek-v4.1-flash-1017), behind the same
// ClaudeClient seam as src/claude.ts, so the handler, safety screen and generation do not change.
// Uses the OpenAI-compatible chat completions API with plain fetch (no SDK, no new dependency).
//
// Rules this client follows:
//  - system prompt as the first message; the last message must be from the user
//  - JSON mode (response_format json_object): both the classifier and generation answer in JSON
//  - reasoning: "none" for the short safety call, "low" for generation; reasoning text excluded
//  - finish_reason "length" → truncated, "content_filter" or a refusal → refusal
//  - 429, 408 and 5xx (and network errors / timeouts) are "busy"; other failures are not
// This file never logs, so user text and the API key cannot leak through it.
import { ClaudeRefusalError, ClaudeTruncatedError, ClaudeUnavailableError } from "./errors";
import type { ClaudeClient, ClaudeMessage, ClaudePurpose } from "./types";

export const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
export const DEFAULT_OPENROUTER_MODEL = "deepseek/deepseek-v4.1-flash-1017";
export const OPENROUTER_CLASSIFIER_MAX_TOKENS = 256;
export const OPENROUTER_GENERATION_MAX_TOKENS = 16000;
/** Generation writes a whole scene as JSON, so it gets longer than the Claude client's 30 s. */
export const OPENROUTER_TIMEOUT_MS = 90_000;

export type ChatRequest = {
  model: string;
  messages: { role: "system" | "user" | "assistant"; content: string }[];
  max_tokens: number;
  response_format: { type: "json_object" };
  reasoning: { effort: "none" | "low"; exclude: true };
};

/** The parts of a chat completion this client reads. */
export type ChatResponseLike = {
  choices?: ReadonlyArray<{
    finish_reason?: string | null;
    message?: { content?: unknown; refusal?: unknown };
  }>;
  error?: { code?: unknown; message?: unknown };
};

/** One HTTP call. Tests pass a fake; the real one is fetch. */
export type PostJson = (
  url: string,
  init: { method: "POST"; headers: Record<string, string>; body: string; signal: AbortSignal },
) => Promise<{ status: number; json: () => Promise<unknown> }>;

/** Builds the request body for a purpose. Pure, so the rules can be unit-tested. */
export function buildChatRequest(
  model: string,
  purpose: ClaudePurpose,
  system: string,
  messages: readonly ClaudeMessage[],
): ChatRequest {
  const last = messages[messages.length - 1];
  if (last === undefined || last.role !== "user") {
    throw new Error("The last message must have role 'user' (assistant prefill is not supported)");
  }
  return {
    model,
    messages: [{ role: "system", content: system }, ...messages.map((m) => ({ role: m.role, content: m.content }))],
    max_tokens: purpose === "classify" ? OPENROUTER_CLASSIFIER_MAX_TOKENS : OPENROUTER_GENERATION_MAX_TOKENS,
    response_format: { type: "json_object" },
    reasoning: { effort: purpose === "classify" ? "none" : "low", exclude: true },
  };
}

/** Status codes worth trying again later. */
export function isBusyStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

/**
 * Reads the reply text from a successful (HTTP 200) body. OpenRouter can also put an error
 * inside a 200 body, which is treated like the matching HTTP status.
 * @throws ClaudeRefusalError, ClaudeTruncatedError or ClaudeUnavailableError.
 */
export function extractChatText(body: ChatResponseLike): string {
  if (body.error !== undefined) {
    const code = typeof body.error.code === "number" ? body.error.code : 0;
    throw new ClaudeUnavailableError(isBusyStatus(code));
  }
  const choice = body.choices?.[0];
  if (choice === undefined) {
    throw new ClaudeUnavailableError(true);
  }
  const refusal = choice.message?.refusal;
  if (choice.finish_reason === "content_filter" || (typeof refusal === "string" && refusal.trim() !== "")) {
    throw new ClaudeRefusalError();
  }
  if (choice.finish_reason === "length") {
    throw new ClaudeTruncatedError();
  }
  const content = choice.message?.content;
  return typeof content === "string" ? content : "";
}

export type OpenRouterClientOptions = {
  apiKey: string;
  model?: string;
  /** For tests: replaces the real HTTP call. */
  post?: PostJson;
};

const realPost: PostJson = async (url, init) => {
  const response = await fetch(url, init);
  return { status: response.status, json: () => response.json() as Promise<unknown> };
};

export function createOpenRouterClient(options: OpenRouterClientOptions): ClaudeClient {
  const model = options.model ?? DEFAULT_OPENROUTER_MODEL;
  const post = options.post ?? realPost;
  const headers = {
    authorization: `Bearer ${options.apiKey}`,
    "content-type": "application/json",
    // Optional OpenRouter attribution headers (app name in their dashboard).
    "http-referer": "https://github.com/MuskanVerma24/possessed",
    "x-title": "POSSESSED",
  };

  return {
    async complete(system, messages, purpose) {
      const request = buildChatRequest(model, purpose, system, messages);
      let status: number;
      let body: unknown;
      try {
        const response = await post(OPENROUTER_URL, {
          method: "POST",
          headers,
          body: JSON.stringify(request),
          signal: AbortSignal.timeout(OPENROUTER_TIMEOUT_MS),
        });
        status = response.status;
        body = await response.json().catch(() => undefined);
      } catch (error) {
        // Network failure or timeout.
        throw new ClaudeUnavailableError(true, { cause: error });
      }
      if (status < 200 || status >= 300) {
        throw new ClaudeUnavailableError(isBusyStatus(status));
      }
      if (typeof body !== "object" || body === null) {
        throw new ClaudeUnavailableError(true);
      }
      return extractChatText(body as ChatResponseLike);
    },
  };
}
