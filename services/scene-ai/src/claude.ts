// The real Claude client. Follows "4.6b Claude API rules" in docs/05-team/kiro-prompts/person-b-remaining.md
// for claude-sonnet-5-5, otherwise the API answers 400:
//  - no temperature / top_p / top_k
//  - no thinking "disabled" and no budget_tokens
//      classifier: thinking { type: "between_tools" } + output_config { effort: "low" }
//      generation: no thinking field            + output_config { effort: "medium" }
//  - no assistant prefill (the last message must be from the user)
//  - check stop_reason before reading content; read text only from "text" blocks
//  - server-side refusal fallback via the beta header and fallbacks: "default"
//  - max_tokens 256 (classifier) / 16000 (generation); SDK timeout in milliseconds
// This file never logs, so user text and the API key cannot leak through it.
import Anthropic from "@anthropic-ai/sdk";
import { ClaudeRefusalError, ClaudeTruncatedError, ClaudeUnavailableError } from "./errors";
import type { ClaudeClient, ClaudeMessage, ClaudePurpose } from "./types";

export const DEFAULT_MODEL = "claude-sonnet-5-5";
export const FALLBACK_BETA = "server-side-fallback-2026-07-01";
export const CLASSIFIER_MAX_TOKENS = 256;
export const GENERATION_MAX_TOKENS = 16000;
export const REQUEST_TIMEOUT_MS = 30_000;

type CreateParams = Anthropic.Beta.MessageCreateParamsNonStreaming;

/** The parts of a response this client reads. A real BetaMessage satisfies it; so do test fakes. */
export type MessageLike = {
  stop_reason: string | null;
  content: ReadonlyArray<{ type: string; text?: unknown }>;
};

/** The one SDK call this client makes. Tests pass a fake. */
export type CreateMessage = (params: CreateParams) => Promise<MessageLike>;

/** Builds request parameters for a purpose. Pure, so the 4.6b rules can be unit-tested. */
export function buildRequest(
  model: string,
  purpose: ClaudePurpose,
  system: string,
  messages: readonly ClaudeMessage[],
): CreateParams {
  const last = messages[messages.length - 1];
  if (last === undefined || last.role !== "user") {
    throw new Error("The last message must have role 'user' (assistant prefill is not supported)");
  }
  const base = {
    model,
    system,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
    betas: [FALLBACK_BETA],
    fallbacks: "default" as const,
  };
  if (purpose === "classify") {
    return {
      ...base,
      max_tokens: CLASSIFIER_MAX_TOKENS,
      thinking: { type: "between_tools" },
      output_config: { effort: "low" },
    };
  }
  return { ...base, max_tokens: GENERATION_MAX_TOKENS, output_config: { effort: "medium" } };
}

/**
 * Reads the reply text. Checks stop_reason first, then joins only the "text" blocks.
 * @throws ClaudeRefusalError on "refusal", ClaudeTruncatedError on "max_tokens".
 */
export function extractText(message: MessageLike): string {
  if (message.stop_reason === "refusal") {
    throw new ClaudeRefusalError();
  }
  if (message.stop_reason === "max_tokens") {
    throw new ClaudeTruncatedError();
  }
  return message.content
    .flatMap((block) => (block.type === "text" && typeof block.text === "string" ? [block.text] : []))
    .join("");
}

/**
 * Turns an SDK failure into a ClaudeUnavailableError using the SDK's typed classes.
 * Rate limits, 5xx and connection problems are `busy`; everything else is a plain failure.
 */
export function toUnavailableError(error: unknown): Error {
  if (
    error instanceof ClaudeRefusalError ||
    error instanceof ClaudeTruncatedError ||
    error instanceof ClaudeUnavailableError
  ) {
    return error;
  }
  if (
    error instanceof Anthropic.RateLimitError ||
    error instanceof Anthropic.InternalServerError ||
    error instanceof Anthropic.APIConnectionError
  ) {
    return new ClaudeUnavailableError(true, { cause: error });
  }
  // Other typed API errors (400, 401, 403...) and unknown failures: not worth retrying.
  return new ClaudeUnavailableError(false, { cause: error });
}

export type ClaudeClientOptions = {
  apiKey: string;
  model?: string;
  /** For tests: replaces the real SDK call. */
  createMessage?: CreateMessage;
};

export function createClaudeClient(options: ClaudeClientOptions): ClaudeClient {
  const model = options.model ?? DEFAULT_MODEL;
  const createMessage: CreateMessage =
    options.createMessage ??
    ((() => {
      const sdk = new Anthropic({ apiKey: options.apiKey, timeout: REQUEST_TIMEOUT_MS });
      return (params: CreateParams) => sdk.beta.messages.create(params);
    })());

  return {
    async complete(system, messages, purpose) {
      const params = buildRequest(model, purpose, system, messages);
      let message: MessageLike;
      try {
        message = await createMessage(params);
      } catch (error) {
        throw toUnavailableError(error);
      }
      return extractText(message);
    },
  };
}

/** Used when no API key is configured: every call fails with a non-busy ClaudeUnavailableError. */
export const unconfiguredClaudeClient: ClaudeClient = {
  complete: () => Promise.reject(new ClaudeUnavailableError(false)),
};
