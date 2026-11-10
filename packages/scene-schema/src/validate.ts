// validateScene(input): structural check, then semantic rules, returns ok or errors.
import type { Scene } from "./index";
import { semanticRules } from "./rules";
import { SceneSchema } from "./schemas";

export const SCHEMA_VERSION = "1.0.0";

export type RuleId =
  | "structure"
  | "schema-version"
  | "duplicate-id"
  | "ref-missing"
  | "evidence-not-visible"
  | "assumption-not-exposable"
  | "no-multi-perspective-key"
  | "curse-non-key"
  | "generated-character-count"
  | "generated-key-count"
  | "generated-text-length"
  | "generated-unknown-asset";

export type ValidationError = { rule: RuleId; path: string; message: string };

export type ValidationResult =
  | { ok: true; scene: Scene }
  | { ok: false; errors: ValidationError[] };

/** Joins a Zod path like ["characters", 1, "belief"] into "characters[1].belief". */
function formatPath(path: ReadonlyArray<string | number>): string {
  let result = "";
  for (const segment of path) {
    if (typeof segment === "number") {
      result += `[${segment}]`;
    } else {
      result += result === "" ? segment : `.${segment}`;
    }
  }
  return result;
}

function hasSchemaVersion(input: unknown): input is { schemaVersion: unknown } {
  return typeof input === "object" && input !== null && "schemaVersion" in input;
}

export function validateScene(input: unknown): ValidationResult {
  // Stage 0: version check, before any structural work.
  if (hasSchemaVersion(input) && input.schemaVersion !== SCHEMA_VERSION) {
    return {
      ok: false,
      errors: [
        {
          rule: "schema-version",
          path: "schemaVersion",
          message: `expected ${SCHEMA_VERSION}, got ${String(input.schemaVersion)}`,
        },
      ],
    };
  }

  // Stage 1: structure.
  const parsed = SceneSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => ({
        rule: "structure" as const,
        path: formatPath(issue.path),
        message: issue.message,
      })),
    };
  }

  // Stage 2: semantic rules. Collect everything, not just the first error.
  const scene: Scene = parsed.data;
  const errors = semanticRules.flatMap((rule) => rule(scene));
  return errors.length > 0 ? { ok: false, errors } : { ok: true, scene };
}

/** One line per error, for logs and AI retry prompts. */
export function formatErrors(errors: ValidationError[]): string {
  return errors
    .map((error) => `[${error.rule}] ${error.path === "" ? "(root)" : error.path}: ${error.message}`)
    .join("\n");
}
