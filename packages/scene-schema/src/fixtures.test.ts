// Table-driven check: each invalid fixture breaks exactly one rule (plus known overlaps).
// Generated-* fixtures use source "generated" with two key assumptions, so only the named limit breaks.
import { describe, expect, it } from "vitest";
import assumptionNotExposable from "./__fixtures__/invalid/assumption-not-exposable.json";
import curseNonKey from "./__fixtures__/invalid/curse-non-key.json";
import duplicateId from "./__fixtures__/invalid/duplicate-id.json";
import evidenceNotVisible from "./__fixtures__/invalid/evidence-not-visible.json";
import generatedCharacterCount from "./__fixtures__/invalid/generated-character-count.json";
import generatedKeyCount from "./__fixtures__/invalid/generated-key-count.json";
import generatedTextLength from "./__fixtures__/invalid/generated-text-length.json";
import generatedUnknownAsset from "./__fixtures__/invalid/generated-unknown-asset.json";
import noMultiPerspectiveKey from "./__fixtures__/invalid/no-multi-perspective-key.json";
import overheardBadListener from "./__fixtures__/invalid/overheard-bad-listener.json";
import overheardIncomplete from "./__fixtures__/invalid/overheard-incomplete.json";
import overheardIndexRange from "./__fixtures__/invalid/overheard-index-range.json";
import refMissing from "./__fixtures__/invalid/ref-missing.json";
import schemaVersion from "./__fixtures__/invalid/schema-version.json";
import structure from "./__fixtures__/invalid/structure.json";
import { validateScene, type RuleId } from "./index";

// Record<RuleId, ...> is the coverage guard: adding a RuleId without a fixture fails typecheck.
const FIXTURES: Record<RuleId, unknown> = {
  structure,
  "schema-version": schemaVersion,
  "duplicate-id": duplicateId,
  "ref-missing": refMissing,
  "evidence-not-visible": evidenceNotVisible,
  "assumption-not-exposable": assumptionNotExposable,
  "no-multi-perspective-key": noMultiPerspectiveKey,
  "curse-non-key": curseNonKey,
  "generated-character-count": generatedCharacterCount,
  "generated-key-count": generatedKeyCount,
  "generated-text-length": generatedTextLength,
  "generated-unknown-asset": generatedUnknownAsset,
  "overheard-bad-listener": overheardBadListener,
  "overheard-index-range": overheardIndexRange,
  "overheard-incomplete": overheardIncomplete,
};

/** Rules that unavoidably fire together with the fixture's own rule. */
const ALSO_EXPECTED: Partial<Record<RuleId, RuleId[]>> = {
  "assumption-not-exposable": ["evidence-not-visible", "no-multi-perspective-key"],
};

const RULE_IDS = Object.keys(FIXTURES) as RuleId[];

describe("invalid fixtures", () => {
  it("has one fixture for every rule ID", () => {
    expect(RULE_IDS).toHaveLength(15);
  });

  it.each(RULE_IDS)("%s fixture is rejected", (ruleId) => {
    const result = validateScene(FIXTURES[ruleId]);
    expect(result.ok).toBe(false);
  });

  it.each(RULE_IDS)("%s fixture reports its own rule", (ruleId) => {
    const result = validateScene(FIXTURES[ruleId]);
    const fired = result.ok ? [] : result.errors.map((e) => e.rule);
    expect(fired).toContain(ruleId);
  });

  it.each(RULE_IDS)("%s fixture breaks no other rule", (ruleId) => {
    const result = validateScene(FIXTURES[ruleId]);
    const allowed = new Set<RuleId>([ruleId, ...(ALSO_EXPECTED[ruleId] ?? [])]);
    const unexpected = result.ok ? [] : result.errors.filter((e) => !allowed.has(e.rule));
    expect(unexpected).toEqual([]);
  });
});
