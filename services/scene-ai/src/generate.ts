// Scene generation: call Claude, parse the JSON, validate, and repair once if needed.
import { formatErrors, validateScene, type Scene } from "@possessed/scene-schema";
import { ClaudeRefusalError, ClaudeTruncatedError, ClaudeUnavailableError } from "./errors";
import { buildRepairPrompt, buildSystemPrompt, buildUserPrompt } from "./prompts/build-prompt";
import type { ClaudeClient, ClaudeMessage, SceneRequest } from "./types";

export type GenerateOutcome =
  | { ok: true; scene: Scene; attempts: 1 | 2 }
  | { ok: false; reason: "refusal" | "invalid"; attempts: 1 | 2 }
  | { ok: false; reason: "unavailable"; busy: boolean; attempts: 1 | 2 };

/** Pulls a JSON value out of a reply, tolerating code fences and surrounding prose. */
export function extractJson(reply: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(reply);
  const candidate = fenced?.[1] ?? reply;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) {
    return undefined;
  }
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return undefined;
  }
}

/**
 * Checks that go beyond validateScene:
 * - every reflection string is a question (Req 4.3),
 * - the characters are exactly the people the user named.
 * Lines use the same "[rule] path: message" shape as formatErrors.
 */
export function softIssues(scene: Scene, request: SceneRequest): string[] {
  const issues: string[] = [];
  const questions: { path: string; value: string }[] = [
    ...scene.assumptions.map((a, i) => ({ path: `assumptions[${i}].reflection`, value: a.reflection })),
    { path: "reflection.intro", value: scene.reflection.intro },
    { path: "reflection.closing", value: scene.reflection.closing },
  ];
  for (const { path, value } of questions) {
    if (!value.trim().endsWith("?")) {
      issues.push(`[reflection-question] ${path}: reflection text must be phrased as a question ending with "?"`);
    }
  }
  const expected = request.people.map((name) => name.trim());
  const actual = scene.characters.map((c) => c.name.trim());
  const sameNames = expected.length === actual.length && expected.every((name) => actual.includes(name));
  if (!sameNames) {
    issues.push(
      `[character-names] characters: character names must be exactly: ${expected.join(", ")} (got: ${actual.join(", ")})`,
    );
  }
  return issues;
}

type Checked = { scene: Scene } | { issues: string };

/** Parses and checks one reply. `source` is forced to "generated" so the generated-scene limits always apply. */
function checkReply(reply: string, request: SceneRequest): Checked {
  const parsed = extractJson(reply);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return { issues: "[json] (root): the reply was not a single JSON object" };
  }
  const result = validateScene({ ...parsed, source: "generated" });
  if (!result.ok) {
    return { issues: formatErrors(result.errors) };
  }
  const soft = softIssues(result.scene, request);
  return soft.length > 0 ? { issues: soft.join("\n") } : { scene: result.scene };
}

type Attempt =
  | { kind: "scene"; scene: Scene }
  | { kind: "issues"; issues: string; reply: string | undefined }
  | { kind: "stop"; outcome: Exclude<GenerateOutcome, { ok: true }> };

async function runAttempt(
  claude: ClaudeClient,
  system: string,
  messages: readonly ClaudeMessage[],
  request: SceneRequest,
  attempts: 1 | 2,
): Promise<Attempt> {
  let reply: string;
  try {
    reply = await claude.complete(system, messages, "generate");
  } catch (error) {
    if (error instanceof ClaudeRefusalError) {
      return { kind: "stop", outcome: { ok: false, reason: "refusal", attempts } };
    }
    if (error instanceof ClaudeTruncatedError) {
      return {
        kind: "issues",
        issues: "[output-truncated] (root): the reply was cut off. Make the scene shorter and keep every text brief.",
        reply: undefined,
      };
    }
    const busy = error instanceof ClaudeUnavailableError ? error.busy : false;
    return { kind: "stop", outcome: { ok: false, reason: "unavailable", busy, attempts } };
  }
  const checked = checkReply(reply, request);
  return "scene" in checked
    ? { kind: "scene", scene: checked.scene }
    : { kind: "issues", issues: checked.issues, reply: reply.trim() === "" ? undefined : reply };
}

/** Generates a scene. One repair retry with the problems listed; a second failure is final. */
export async function generateScene(claude: ClaudeClient, request: SceneRequest): Promise<GenerateOutcome> {
  const system = buildSystemPrompt();
  const userPrompt = buildUserPrompt(request);

  const first = await runAttempt(claude, system, [{ role: "user", content: userPrompt }], request, 1);
  if (first.kind === "scene") return { ok: true, scene: first.scene, attempts: 1 };
  if (first.kind === "stop") return first.outcome;

  // The last message must be from the user (no assistant prefill).
  const repair = buildRepairPrompt(first.issues);
  const messages: ClaudeMessage[] =
    first.reply === undefined
      ? [{ role: "user", content: `${userPrompt}\n\n${repair}` }]
      : [
          { role: "user", content: userPrompt },
          { role: "assistant", content: first.reply },
          { role: "user", content: repair },
        ];
  const second = await runAttempt(claude, system, messages, request, 2);
  if (second.kind === "scene") return { ok: true, scene: second.scene, attempts: 2 };
  if (second.kind === "stop") return second.outcome;
  return { ok: false, reason: "invalid", attempts: 2 };
}
