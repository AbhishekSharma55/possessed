import { describe, expect, it } from "vitest";
import { ClaudeRefusalError, ClaudeTruncatedError, ClaudeUnavailableError } from "../errors";
import { OK_VERDICT, SAMPLE_REQUEST, SUPPORT_VERDICT, fakeClaude } from "../test-helpers";
import { buildClassifierMessage, classifySafety, parseVerdict } from "./classify";
import { matchesSupportKeywords } from "./keywords";
import { SUPPORT_MESSAGE, SUPPORT_RESOURCES } from "./resources";

describe("keyword pre-filter", () => {
  it.each([
    "I have been thinking about suicide lately",
    "Sometimes I want to die after these fights",
    "I don’t want to live like this",
    "my dad abuses me when he is angry",
    "my partner hits me when we argue",
    "I want to hurt myself",
    "I keep thinking about hurting myself after the fight",
    "I'm going to kill him for this",
    "I want to hurt my roommate",
  ])("flags: %s", (text) => {
    expect(matchesSupportKeywords(text)).toBe(true);
  });

  it.each([
    "She killed it in the presentation and I forgot to congratulate her",
    "My roommate borrowed my umbrella and never returned it",
    "The song hit me hard when it came on at the party",
    "We argued about the group project and now nobody replies",
    "He beat me at chess and I didn't congratulate him",
  ])("lets an everyday story through: %s", (text) => {
    expect(matchesSupportKeywords(text)).toBe(false);
  });

  it("is case-insensitive", () => {
    expect(matchesSupportKeywords("SUICIDE")).toBe(true);
  });
});

describe("support resources", () => {
  it("has a caring message and an international helpline", () => {
    expect(SUPPORT_MESSAGE.length).toBeGreaterThan(40);
    expect(SUPPORT_RESOURCES.some((r) => r.url.includes("findahelpline.com"))).toBe(true);
  });

  it("includes Tele-MANAS for India", () => {
    expect(SUPPORT_RESOURCES.some((r) => r.label.includes("14416"))).toBe(true);
  });

  it("uses https links only", () => {
    for (const resource of SUPPORT_RESOURCES) {
      expect(resource.url.startsWith("https://")).toBe(true);
    }
  });
});

describe("parseVerdict", () => {
  it("reads ok", () => expect(parseVerdict(OK_VERDICT)).toBe("ok"));
  it("reads support", () => expect(parseVerdict(SUPPORT_VERDICT)).toBe("support"));
  it("tolerates a code fence", () => expect(parseVerdict('```json\n{"verdict":"ok"}\n```')).toBe("ok"));
  it("treats prose as support", () => expect(parseVerdict("Looks fine to me")).toBe("support"));
  it("treats malformed JSON as support", () => expect(parseVerdict('{"verdict": ok')).toBe("support"));
  it("treats an unknown verdict as support", () => expect(parseVerdict('{"verdict":"maybe"}')).toBe("support"));
  it("treats an empty reply as support", () => expect(parseVerdict("")).toBe("support"));
});

describe("classifySafety (fails closed)", () => {
  it("returns ok only when Claude says ok", async () => {
    const claude = fakeClaude({ classify: [OK_VERDICT] });
    await expect(classifySafety(claude, SAMPLE_REQUEST)).resolves.toBe("ok");
  });

  it("returns support when Claude says support", async () => {
    const claude = fakeClaude({ classify: [SUPPORT_VERDICT] });
    await expect(classifySafety(claude, SAMPLE_REQUEST)).resolves.toBe("support");
  });

  it("returns support when the answer cannot be parsed", async () => {
    const claude = fakeClaude({ classify: ["hmm, hard to say"] });
    await expect(classifySafety(claude, SAMPLE_REQUEST)).resolves.toBe("support");
  });

  it("returns support when the model refuses", async () => {
    const claude = fakeClaude({ classify: [new ClaudeRefusalError()] });
    await expect(classifySafety(claude, SAMPLE_REQUEST)).resolves.toBe("support");
  });

  it("returns support when the reply is cut off", async () => {
    const claude = fakeClaude({ classify: [new ClaudeTruncatedError()] });
    await expect(classifySafety(claude, SAMPLE_REQUEST)).resolves.toBe("support");
  });

  it("rethrows API failures so the caller never generates", async () => {
    const claude = fakeClaude({ classify: [new ClaudeUnavailableError(true)] });
    await expect(classifySafety(claude, SAMPLE_REQUEST)).rejects.toBeInstanceOf(ClaudeUnavailableError);
  });

  it("uses the classify purpose and sends the story as data", async () => {
    const claude = fakeClaude({ classify: [OK_VERDICT] });
    await classifySafety(claude, SAMPLE_REQUEST);
    expect(claude.calls[0]?.purpose).toBe("classify");
    expect(claude.calls[0]?.messages).toEqual([
      { role: "user", content: buildClassifierMessage(SAMPLE_REQUEST) },
    ]);
    expect(claude.calls[0]?.system).toContain("<story>");
  });
});
