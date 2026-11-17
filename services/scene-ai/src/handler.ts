// POST /api/generate-scene, independent of any hosting provider.
// Pipeline: validate request, rate limit, keyword screen, Claude safety screen, generate, validate.
// Privacy: user text is never stored, and the log line carries only lengths, counts and the outcome.
import type { Scene } from "@possessed/scene-schema";
import { z } from "zod";
import { generateScene } from "./generate";
import { classifySafety } from "./safety/classify";
import { matchesSupportKeywords } from "./safety/keywords";
import { SUPPORT_MESSAGE, SUPPORT_RESOURCES } from "./safety/resources";
import { ClaudeUnavailableError } from "./errors";
import type { ApiResponseBody, ClaudeClient, RateLimiter } from "./types";

export const DESCRIPTION_MIN = 20;
export const DESCRIPTION_MAX = 800;
export const PEOPLE_MIN = 2;
export const PEOPLE_MAX = 4;
export const NAME_MAX = 40;

export type Deps = {
  claude: ClaudeClient;
  now: () => number;
  rateLimiter: RateLimiter;
  /** Receives one JSON line per request. Defaults to stdout. Never contains user text. */
  log?: (line: string) => void;
};

export type RequestContext = { ip: string };

const RequestSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(DESCRIPTION_MIN, `description must be at least ${DESCRIPTION_MIN} characters`)
      .max(DESCRIPTION_MAX, `description must be at most ${DESCRIPTION_MAX} characters`),
    people: z
      .array(z.string().trim().min(1, "each name must not be empty").max(NAME_MAX, `each name must be at most ${NAME_MAX} characters`))
      .min(PEOPLE_MIN, `add at least ${PEOPLE_MIN} people`)
      .max(PEOPLE_MAX, `add at most ${PEOPLE_MAX} people`)
      .refine((names) => new Set(names.map((n) => n.toLowerCase())).size === names.length, {
        message: "names must be different from each other",
      }),
  })
  .strict();

type Body = ApiResponseBody<Scene>;

function json(body: Body, status: number, headers?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

const MESSAGES = {
  busy: "The ghost is busy right now. Please try again in a few minutes. Your text is still in the form.",
  failed: "Something went wrong on our side. Please try again in a moment. Your text is still in the form.",
  notScene:
    "We couldn't turn that into a scene this time. Your text is still in the form. Adding a little more detail about who saw what can help.",
  tooMany: "That's a lot of stories for one hour. Please come back a little later.",
} as const;

/** Request problems, described without echoing what the user typed. */
function describeRequestProblem(error: z.ZodError): string {
  const first = error.issues[0];
  if (first === undefined) return "The request was not valid.";
  return first.path.length === 0 ? "The request was not valid." : first.message;
}

type Outcome =
  | "scene"
  | "support-keyword"
  | "support-classifier"
  | "invalid-request"
  | "rate-limited"
  | "busy"
  | "failed"
  | "not-a-scene";

export async function handleGenerateScene(body: unknown, ctx: RequestContext, deps: Deps): Promise<Response> {
  const started = deps.now();
  const log = deps.log ?? ((line: string) => void process.stdout.write(`${line}
`));
  let descriptionLength = 0;
  let peopleCount = 0;
  let attempts = 0;

  const finish = (outcome: Outcome, response: Response): Response => {
    log(
      JSON.stringify({
        event: "generate-scene",
        outcome,
        descriptionLength,
        peopleCount,
        attempts,
        ms: deps.now() - started,
      }),
    );
    return response;
  };

  // 1. Request validation
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return finish("invalid-request", json({ type: "error", message: describeRequestProblem(parsed.error) }, 400));
  }
  const request = parsed.data;
  descriptionLength = request.description.length;
  peopleCount = request.people.length;

  // 2. Rate limit
  const decision = deps.rateLimiter.check(ctx.ip);
  if (!decision.allowed) {
    return finish(
      "rate-limited",
      json({ type: "error", message: MESSAGES.tooMany }, 429, { "retry-after": String(decision.retryAfterSeconds) }),
    );
  }

  const support = (): Body => ({
    type: "support",
    message: SUPPORT_MESSAGE,
    resources: SUPPORT_RESOURCES.map((r) => ({ ...r })),
  });

  // 3a. Fast keyword screen, then 3b. Claude screen. Both run before any generation.
  if (matchesSupportKeywords(`${request.description}\n${request.people.join("\n")}`)) {
    return finish("support-keyword", json(support(), 200));
  }
  try {
    if ((await classifySafety(deps.claude, request)) === "support") {
      return finish("support-classifier", json(support(), 200));
    }
  } catch (error) {
    // Fail closed: if the screen cannot run, nothing is generated.
    const busy = error instanceof ClaudeUnavailableError && error.busy;
    return finish(busy ? "busy" : "failed", json({ type: "error", message: busy ? MESSAGES.busy : MESSAGES.failed }, busy ? 503 : 502));
  }

  // 4. Generate (with one repair retry inside)
  const outcome = await generateScene(deps.claude, request);
  attempts = outcome.attempts;
  if (outcome.ok) {
    return finish("scene", json({ type: "scene", scene: outcome.scene }, 200));
  }
  if (outcome.reason === "unavailable") {
    return finish(
      outcome.busy ? "busy" : "failed",
      json({ type: "error", message: outcome.busy ? MESSAGES.busy : MESSAGES.failed }, outcome.busy ? 503 : 502),
    );
  }
  return finish("not-a-scene", json({ type: "error", message: MESSAGES.notScene }, 502));
}
