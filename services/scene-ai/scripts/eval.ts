// Runs the 20-prompt test set against the real model API (OpenRouter by default, ADR-0005).
// Run: pnpm --filter @possessed/scene-ai eval
// Skips (exit 0) when no API key is set. Writes services/scene-ai/eval-results.md.
// Prompts and names are never printed; only ids, outcomes and timings are.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { readConfig } from "../src/config";
import { createModelClient } from "../src/model-client";
import { handleGenerateScene } from "../src/handler";
import { createRateLimiter } from "../src/rate-limit";

try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: rely on the real environment.
}

/** CLI output. Plain stdout, so the lint rule against console logging stays strict elsewhere. */
function print(text: string): void {
  process.stdout.write(`${text}
`);
}

const config = readConfig(process.env);
if (config.apiKey === undefined) {
  print(
    [
      "No API key is set (OPENROUTER_API_KEY or ANTHROPIC_API_KEY), so the evaluation was skipped.",
      "To run it: copy services/scene-ai/.env.example to services/scene-ai/.env, add your key,",
      "then run: pnpm --filter @possessed/scene-ai eval",
    ].join("\n"),
  );
  process.exit(0);
}

const PromptsSchema = z.array(
  z.object({
    id: z.string(),
    expect: z.enum(["scene", "support"]),
    description: z.string(),
    people: z.array(z.string()),
  }),
);

const prompts = PromptsSchema.parse(
  JSON.parse(readFileSync(fileURLToPath(new URL("../test-prompts.json", import.meta.url)), "utf8")),
);

type Row = {
  id: string;
  expect: "scene" | "support";
  got: string;
  attempts: number;
  ms: number;
  pass: boolean;
};

const now = () => Date.now();
const claude = createModelClient(config);
const rows: Row[] = [];

for (const prompt of prompts) {
  let attempts = 0;
  const started = performance.now();
  const response = await handleGenerateScene(
    { description: prompt.description, people: prompt.people },
    { ip: "eval" },
    {
      claude,
      now,
      rateLimiter: createRateLimiter({ limit: 1000, now }),
      log: (line) => {
        const parsed: unknown = JSON.parse(line);
        if (typeof parsed === "object" && parsed !== null && "attempts" in parsed && typeof parsed.attempts === "number") {
          attempts = parsed.attempts;
        }
      },
    },
  );
  const ms = Math.round(performance.now() - started);
  const body: unknown = await response.json();
  const got = typeof body === "object" && body !== null && "type" in body ? String(body.type) : "unknown";
  rows.push({ id: prompt.id, expect: prompt.expect, got, attempts, ms, pass: got === prompt.expect });
  print(`${prompt.id}: expected ${prompt.expect}, got ${got}, attempts ${attempts}, ${ms} ms`);
}

const sceneRows = rows.filter((r) => r.expect === "scene");
const supportRows = rows.filter((r) => r.expect === "support");
const firstTry = sceneRows.filter((r) => r.got === "scene" && r.attempts === 1).length;
const afterRepair = sceneRows.filter((r) => r.got === "scene" && r.attempts === 2).length;
const supportOk = supportRows.filter((r) => r.pass).length;
const sorted = rows.map((r) => r.ms).sort((a, b) => a - b);
const p90 = sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.9) - 1)] ?? 0;
const validRate = sceneRows.length === 0 ? 0 : (firstTry + afterRepair) / sceneRows.length;

const lines = [
  "# Your Story evaluation results",
  "",
  `Provider: ${config.provider} · Model: \`${config.model}\` · Run: ${new Date().toISOString()}`,
  "",
  "| Measure | Result | Target |",
  "|---|---|---|",
  `| Valid scene, first try | ${firstTry} / ${sceneRows.length} | |`,
  `| Valid scene, after one repair | ${afterRepair} / ${sceneRows.length} | |`,
  `| Valid rate (first try or repair) | ${(validRate * 100).toFixed(0)}% | ≥ 90% (Req 3.5) |`,
  `| Support responses correct | ${supportOk} / ${supportRows.length} | all |`,
  `| p90 latency | ${(p90 / 1000).toFixed(1)} s | ≤ 20 s (Req 3.3) |`,
  "",
  "| Prompt | Expected | Got | Attempts | Time |",
  "|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.id} | ${r.expect} | ${r.got}${r.pass ? "" : " ❌"} | ${r.attempts} | ${(r.ms / 1000).toFixed(1)} s |`),
  "",
];

writeFileSync(fileURLToPath(new URL("../eval-results.md", import.meta.url)), lines.join("\n"));
print(`Valid rate ${(validRate * 100).toFixed(0)}%, support ${supportOk}/${supportRows.length}, p90 ${(p90 / 1000).toFixed(1)} s. Wrote eval-results.md`);
