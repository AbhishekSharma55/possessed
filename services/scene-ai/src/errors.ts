// Errors raised by the Claude client. Callers branch on these classes, never on message text.

/** The model declined (stop_reason "refusal"). Classifier: treat as support. Generation: error. */
export class ClaudeRefusalError extends Error {
  constructor() {
    super("The model declined to answer (stop_reason: refusal)");
    this.name = "ClaudeRefusalError";
  }
}

/** The reply hit max_tokens and is incomplete. Counts as a failed attempt (one repair retry). */
export class ClaudeTruncatedError extends Error {
  constructor() {
    super("The reply was cut off (stop_reason: max_tokens)");
    this.name = "ClaudeTruncatedError";
  }
}

/** Rate limit, 5xx, network or any other API failure. `busy` means trying again later may work. */
export class ClaudeUnavailableError extends Error {
  readonly busy: boolean;

  constructor(busy: boolean, options?: { cause?: unknown }) {
    super(busy ? "Claude is busy or unreachable" : "Claude API request failed", options);
    this.name = "ClaudeUnavailableError";
    this.busy = busy;
  }
}
