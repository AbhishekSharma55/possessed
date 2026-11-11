import {
  ICON_KEYS,
  MODEL_KEYS,
  OBJECT_ASSET_KEYS,
  POSES,
  ROOM_TEMPLATES,
  formatErrors,
  validateScene,
} from "@possessed/scene-schema";
import { describe, expect, it } from "vitest";
import { softIssues } from "../generate";
import { SAMPLE_REQUEST } from "../test-helpers";
import { buildRepairPrompt, buildSystemPrompt, buildUserPrompt, loadFewShotExample } from "./build-prompt";

describe("few-shot example", () => {
  it("passes validateScene with source generated", () => {
    const example = loadFewShotExample();
    const result = validateScene(example);
    expect(result.ok, result.ok ? "" : formatErrors(result.errors)).toBe(true);
    expect(result.ok && result.scene.source).toBe("generated");
  });

  it("has 3 characters and 2 key assumptions (a reduced Scene 1)", () => {
    const result = validateScene(loadFewShotExample());
    expect(result.ok && result.scene.characters.length).toBe(3);
    expect(result.ok && result.scene.assumptions.filter((a) => a.importance === "key").length).toBe(2);
  });

  it("follows its own rules: reflections are questions and the names match", () => {
    const result = validateScene(loadFewShotExample());
    expect(result.ok && softIssues(result.scene, SAMPLE_REQUEST)).toEqual([]);
  });
});

describe("buildSystemPrompt", () => {
  const prompt = buildSystemPrompt();

  it("injects every asset registry key", () => {
    for (const key of [...ROOM_TEMPLATES, ...MODEL_KEYS, ...POSES, ...OBJECT_ASSET_KEYS, ...ICON_KEYS]) {
      expect(prompt, key).toContain(`"${key}"`);
    }
  });

  it("leaves no unfilled placeholders", () => {
    expect(prompt).not.toMatch(/\{\{[A-Z_]+\}\}/);
  });

  it("includes the few-shot example", () => {
    expect(prompt).toContain('"id": "the-empty-chair"');
  });

  it("states the product rules: no villains, no judging, information only (ADR-0003)", () => {
    expect(prompt).toContain("no villains");
    expect(prompt).toContain("Never judge");
    expect(prompt).toContain("Never by identity");
  });

  it("asks for questions in reflection text (Req 4.3) and generic-room", () => {
    expect(prompt).toContain("phrased as a question");
    expect(prompt).toContain('"generic-room"');
  });

  it("sets the generated-scene limits", () => {
    expect(prompt).toContain("under 200 characters");
    expect(prompt).toContain("between 2 and 4");
  });
});

describe("buildUserPrompt", () => {
  it("lists the names and fences the story as data", () => {
    const prompt = buildUserPrompt(SAMPLE_REQUEST);
    expect(prompt).toContain("Maya, Arjun, Kabir");
    expect(prompt).toContain("<story>");
    expect(prompt).toContain(SAMPLE_REQUEST.description);
    expect(prompt).toContain("</story>");
  });
});

describe("buildRepairPrompt", () => {
  it("includes the formatted errors", () => {
    const errors = formatErrors([
      { rule: "generated-text-length", path: "title", message: "text is 250 characters" },
    ]);
    const prompt = buildRepairPrompt(errors);
    expect(prompt).toContain("[generated-text-length] title: text is 250 characters");
    expect(prompt).not.toContain("{{ERRORS}}");
  });

  it("does not misread dollar patterns in the errors", () => {
    expect(buildRepairPrompt("price is $& and $1")).toContain("price is $& and $1");
  });
});
