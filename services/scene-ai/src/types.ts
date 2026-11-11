// Shared types for the scene-ai service. No SDK or Node imports here, so tests can use fakes.

export type ClaudeMessage = { role: "user" | "assistant"; content: string };

/** "classify" is the short safety call, "generate" builds the scene. They use different API settings. */
export type ClaudePurpose = "classify" | "generate";

/**
 * Small seam over the Claude API. Tests use a fake; `src/claude.ts` holds the real one.
 * Rejects with ClaudeRefusalError, ClaudeTruncatedError or ClaudeUnavailableError (see errors.ts).
 */
export interface ClaudeClient {
  complete(system: string, messages: readonly ClaudeMessage[], purpose: ClaudePurpose): Promise<string>;
}

export type RateLimitDecision = { allowed: true } | { allowed: false; retryAfterSeconds: number };

export interface RateLimiter {
  check(ip: string): RateLimitDecision;
}

export type SceneRequest = { description: string; people: string[] };

export type SupportResource = { label: string; url: string };

/** Body of every response from POST /api/generate-scene (design.md). */
export type ApiResponseBody<SceneT> =
  | { type: "scene"; scene: SceneT }
  | { type: "support"; message: string; resources: SupportResource[] }
  | { type: "error"; message: string };
