import { describe, expect, it } from "vitest";
import { ClaudeRefusalError, ClaudeTruncatedError, ClaudeUnavailableError } from "./errors";
import { extractJson, generateScene } from "./generate";
import { SAMPLE_REQUEST, fakeClaude, sceneWith, validSceneJson } from "./test-helpers";

describe("extractJson", () => {
  it("parses plain JSON", () => expect(extractJson('{"a":1}')).toEqual({ a: 1 }));
  it("tolerates a json code fence", () => expect(extractJson('```json\n{"a":1}\n```')).toEqual({ a: 1 }));
  it("tolerates a bare code fence", () => expect(extractJson('```\n{"a":1}\n```')).toEqual({ a: 1 }));
  it("tolerates prose around the object", () => expect(extractJson('Here you go: {"a":1} Enjoy')).toEqual({ a: 1 }));
  it("returns undefined for text without an object", () => expect(extractJson("no json here")).toBeUndefined());
  it("returns undefined for broken JSON", () => expect(extractJson('{"a":')).toBeUndefined());
});

describe("generateScene", () => {
  it("returns a valid scene on the first try", async () => {
    const claude = fakeClaude({ generate: [validSceneJson()] });
    const outcome = await generateScene(claude, SAMPLE_REQUEST);
    expect(outcome.ok).toBe(true);
    expect(outcome.attempts).toBe(1);
    expect(outcome.ok && outcome.scene.source).toBe("generated");
    expect(claude.callsFor("generate")).toHaveLength(1);
  });

  it("accepts JSON inside a code fence", async () => {
    const claude = fakeClaude({ generate: ["```json\n" + validSceneJson() + "\n```"] });
    const outcome = await generateScene(claude, SAMPLE_REQUEST);
    expect(outcome.ok).toBe(true);
    expect(outcome.attempts).toBe(1);
  });

  it("forces source to generated so the generated limits apply", async () => {
    const asStory = sceneWith((scene) => {
      scene.source = "story";
    });
    const outcome = await generateScene(fakeClaude({ generate: [asStory] }), SAMPLE_REQUEST);
    expect(outcome.ok && outcome.scene.source).toBe("generated");
  });

  it("repairs once: invalid first, valid second", async () => {
    const tooLong = sceneWith((scene) => {
      scene.title = "x".repeat(250);
    });
    const claude = fakeClaude({ generate: [tooLong, validSceneJson()] });
    const outcome = await generateScene(claude, SAMPLE_REQUEST);
    expect(outcome.ok).toBe(true);
    expect(outcome.attempts).toBe(2);
    const second = claude.callsFor("generate")[1];
    const last = second?.messages[second.messages.length - 1];
    expect(last?.role).toBe("user");
    expect(last?.content).toContain("[generated-text-length] title");
    expect(second?.messages.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
  });

  it("returns an invalid outcome after two failures (no third call)", async () => {
    const broken = sceneWith((scene) => {
      scene.title = "x".repeat(250);
    });
    const claude = fakeClaude({ generate: [broken, broken, validSceneJson()] });
    const outcome = await generateScene(claude, SAMPLE_REQUEST);
    expect(outcome).toEqual({ ok: false, reason: "invalid", attempts: 2 });
    expect(claude.callsFor("generate")).toHaveLength(2);
  });

  it("repairs a reply that is not JSON at all", async () => {
    const claude = fakeClaude({ generate: ["I'm sorry, here is a story...", validSceneJson()] });
    const outcome = await generateScene(claude, SAMPLE_REQUEST);
    expect(outcome.ok).toBe(true);
    expect(outcome.attempts).toBe(2);
    expect(claude.callsFor("generate")[1]?.messages.at(-1)?.content).toContain("[json]");
  });

  it("repairs when a reflection is not a question", async () => {
    const statement = sceneWith((scene) => {
      const first = scene.assumptions[0];
      if (first) first.reflection = "Half-heard words fill themselves in with our fears.";
    });
    const claude = fakeClaude({ generate: [statement, validSceneJson()] });
    const outcome = await generateScene(claude, SAMPLE_REQUEST);
    expect(outcome.attempts).toBe(2);
    expect(claude.callsFor("generate")[1]?.messages.at(-1)?.content).toContain(
      "[reflection-question] assumptions[0].reflection",
    );
  });

  it("repairs when the intro or closing is not a question", async () => {
    const statement = sceneWith((scene) => {
      scene.reflection.closing = "Asking is kinder than guessing.";
    });
    const claude = fakeClaude({ generate: [statement, validSceneJson()] });
    await generateScene(claude, SAMPLE_REQUEST);
    expect(claude.callsFor("generate")[1]?.messages.at(-1)?.content).toContain("reflection.closing");
  });

  it("fails when reflections stay statements after the repair", async () => {
    const statement = sceneWith((scene) => {
      scene.reflection.closing = "Asking is kinder than guessing.";
    });
    const outcome = await generateScene(fakeClaude({ generate: [statement, statement] }), SAMPLE_REQUEST);
    expect(outcome).toEqual({ ok: false, reason: "invalid", attempts: 2 });
  });

  it("requires the characters to be the user's names", async () => {
    const claude = fakeClaude({ generate: [validSceneJson(), validSceneJson()] });
    const outcome = await generateScene(claude, { ...SAMPLE_REQUEST, people: ["Maya", "Arjun", "Priya"] });
    expect(outcome).toEqual({ ok: false, reason: "invalid", attempts: 2 });
    expect(claude.callsFor("generate")[1]?.messages.at(-1)?.content).toContain("[character-names]");
  });

  it("treats a refusal as final (no repair)", async () => {
    const claude = fakeClaude({ generate: [new ClaudeRefusalError(), validSceneJson()] });
    const outcome = await generateScene(claude, SAMPLE_REQUEST);
    expect(outcome).toEqual({ ok: false, reason: "refusal", attempts: 1 });
    expect(claude.callsFor("generate")).toHaveLength(1);
  });

  it("sends a max_tokens cut-off to the single repair retry", async () => {
    const claude = fakeClaude({ generate: [new ClaudeTruncatedError(), validSceneJson()] });
    const outcome = await generateScene(claude, SAMPLE_REQUEST);
    expect(outcome.ok).toBe(true);
    expect(outcome.attempts).toBe(2);
    const second = claude.callsFor("generate")[1];
    expect(second?.messages).toHaveLength(1);
    expect(second?.messages[0]?.role).toBe("user");
    expect(second?.messages[0]?.content).toContain("[output-truncated]");
  });

  it("fails after two cut-offs", async () => {
    const claude = fakeClaude({ generate: [new ClaudeTruncatedError(), new ClaudeTruncatedError()] });
    expect(await generateScene(claude, SAMPLE_REQUEST)).toEqual({ ok: false, reason: "invalid", attempts: 2 });
  });

  it("reports a busy API", async () => {
    const claude = fakeClaude({ generate: [new ClaudeUnavailableError(true)] });
    expect(await generateScene(claude, SAMPLE_REQUEST)).toEqual({
      ok: false,
      reason: "unavailable",
      busy: true,
      attempts: 1,
    });
  });

  it("reports an API failure during the repair attempt", async () => {
    const broken = sceneWith((scene) => {
      scene.title = "x".repeat(250);
    });
    const claude = fakeClaude({ generate: [broken, new ClaudeUnavailableError(false)] });
    expect(await generateScene(claude, SAMPLE_REQUEST)).toEqual({
      ok: false,
      reason: "unavailable",
      busy: false,
      attempts: 2,
    });
  });

  it("uses the system prompt with the registry and the generate purpose", async () => {
    const claude = fakeClaude({ generate: [validSceneJson()] });
    await generateScene(claude, SAMPLE_REQUEST);
    expect(claude.calls[0]?.purpose).toBe("generate");
    expect(claude.calls[0]?.system).toContain('"generic-room"');
    expect(claude.calls[0]?.messages.at(-1)?.role).toBe("user");
  });
});
