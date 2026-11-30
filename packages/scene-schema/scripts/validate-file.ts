// CLI: validates one scene JSON file with validateScene. Used by the "Validate scene on save" hook.
// Usage: pnpm --filter @possessed/scene-schema validate <path-to-scene.json>
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { validateScene, type RuleId } from "../src/index";

declare const process: {
  argv: string[];
  env: Record<string, string | undefined>;
  exitCode: number | undefined;
  stdout: { write(text: string): void };
};

const FIX_HINTS: Record<RuleId, string> = {
  structure: "Fix the field named in the path so it matches the schema in data-model.md.",
  "schema-version": 'Set "schemaVersion" to "1.1.0".',
  "duplicate-id": "Give each item in the collection its own unique id.",
  "ref-missing": "Point the reference at an existing id, or add the missing item.",
  "evidence-not-visible": "Add at least one character id to the evidence's visibleTo list.",
  "assumption-not-exposable": "Make every evidence item in exposedBy visible to at least one character.",
  "no-multi-perspective-key":
    "Make one key assumption need evidence seen by 2+ characters, with no single character seeing all of it.",
  "curse-non-key": 'Remove the assumption from curse.requiredAssumptionIds, or set its importance to "key".',
  "generated-character-count": "Use 2 to 4 characters in generated scenes.",
  "generated-key-count": 'Use 2 to 4 assumptions with importance "key" in generated scenes.',
  "generated-text-length": "Shorten the text to under 200 characters.",
  "generated-unknown-asset": "Use a key from asset-registry.ts (room, model, pose, object or icon).",
  "overheard-bad-listener": "Use a character id as each key of heardBy.",
  "overheard-index-range": "Use word indexes between 0 and words.length - 1.",
  "overheard-incomplete": "Make sure every word index is heard by at least one character.",
};

// pnpm runs scripts inside the package folder; INIT_CWD is where the user invoked pnpm.
const argument = process.argv[2];
const file = argument === undefined ? undefined : resolve(process.env["INIT_CWD"] ?? ".", argument);
if (file === undefined) {
  process.exitCode = 2;
  throw new Error("Usage: validate-file.ts <path-to-scene.json>");
}

let json: unknown;
try {
  json = JSON.parse(readFileSync(file, "utf8"));
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  process.stdout.write(`✗ ${file} is not readable JSON: ${reason}\n`);
  process.exitCode = 1;
  json = undefined;
}

if (json !== undefined) {
  const result = validateScene(json);
  if (result.ok) {
    process.stdout.write(`✓ ${file} is a valid scene\n`);
  } else {
    process.stdout.write(`✗ ${file} has ${result.errors.length} error(s):\n`);
    for (const error of result.errors) {
      process.stdout.write(
        `- [${error.rule}] ${error.path === "" ? "(root)" : error.path}: ${error.message}\n  Fix: ${FIX_HINTS[error.rule]}\n`,
      );
    }
    process.exitCode = 1;
  }
}
