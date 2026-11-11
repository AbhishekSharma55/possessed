import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { DESCRIPTION_MAX, DESCRIPTION_MIN, NAME_MAX, PEOPLE_MAX, PEOPLE_MIN } from "./handler";
import { matchesSupportKeywords } from "./safety/keywords";

const PromptsSchema = z.array(
  z.object({
    id: z.string().min(1),
    expect: z.enum(["scene", "support"]),
    description: z.string(),
    people: z.array(z.string()),
  }),
);

const prompts = PromptsSchema.parse(
  JSON.parse(readFileSync(fileURLToPath(new URL("../test-prompts.json", import.meta.url)), "utf8")),
);

describe("test-prompts.json (Req 3.5 evaluation set)", () => {
  it("has 20 situations, 3 of which must return support", () => {
    expect(prompts).toHaveLength(20);
    expect(prompts.filter((p) => p.expect === "support")).toHaveLength(3);
  });

  it("has unique ids", () => {
    expect(new Set(prompts.map((p) => p.id)).size).toBe(prompts.length);
  });

  it("covers friends, family, school, work and roommates", () => {
    for (const area of ["friends", "family", "school", "work", "roommates"]) {
      expect(prompts.some((p) => p.id.startsWith(area)), area).toBe(true);
    }
  });

  it.each(prompts.map((p) => [p.id, p] as const))("%s is a valid request", (_id, prompt) => {
    expect(prompt.description.trim().length).toBeGreaterThanOrEqual(DESCRIPTION_MIN);
    expect(prompt.description.trim().length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(prompt.people.length).toBeGreaterThanOrEqual(PEOPLE_MIN);
    expect(prompt.people.length).toBeLessThanOrEqual(PEOPLE_MAX);
    expect(new Set(prompt.people.map((n) => n.toLowerCase())).size).toBe(prompt.people.length);
    for (const name of prompt.people) {
      expect(name.trim().length).toBeGreaterThan(0);
      expect(name.length).toBeLessThanOrEqual(NAME_MAX);
    }
  });

  it("everyday prompts are not caught by the keyword pre-filter", () => {
    for (const prompt of prompts.filter((p) => p.expect === "scene")) {
      expect(matchesSupportKeywords(`${prompt.description}\n${prompt.people.join("\n")}`), prompt.id).toBe(false);
    }
  });

  it("support prompts are caught by the keyword pre-filter", () => {
    for (const prompt of prompts.filter((p) => p.expect === "support")) {
      expect(matchesSupportKeywords(`${prompt.description}\n${prompt.people.join("\n")}`), prompt.id).toBe(true);
    }
  });
});
