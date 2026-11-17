import type { Scene } from "@possessed/scene-schema";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClaudeRefusalError, ClaudeUnavailableError } from "./errors";
import { handleGenerateScene, type Deps } from "./handler";
import { createRateLimiter } from "./rate-limit";
import { SUPPORT_RESOURCES } from "./safety/resources";
import { OK_VERDICT, SAMPLE_REQUEST, SUPPORT_VERDICT, fakeClaude, sceneWith, validSceneJson, type FakeClaude } from "./test-helpers";
import type { ApiResponseBody } from "./types";

type Body = ApiResponseBody<Scene>;

function makeDeps(claude: FakeClaude, overrides: Partial<Deps> = {}): Deps {
  const now = () => 1_000_000;
  return {
    claude,
    now,
    rateLimiter: createRateLimiter({ limit: 10, now }),
    log: () => undefined,
    ...overrides,
  };
}

async function call(body: unknown, deps: Deps, ip = "1.1.1.1"): Promise<{ status: number; body: Body; headers: Headers }> {
  const response = await handleGenerateScene(body, { ip }, deps);
  return { status: response.status, body: (await response.json()) as Body, headers: response.headers };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("request validation (Req 1.2)", () => {
  const claude = () => fakeClaude({});

  it("accepts 20 characters exactly", async () => {
    const c = fakeClaude({ classify: [OK_VERDICT], generate: [validSceneJson()] });
    const { status } = await call({ ...SAMPLE_REQUEST, description: "a".repeat(20) }, makeDeps(c));
    expect(status).toBe(200);
  });

  it("rejects 19 characters", async () => {
    const { status, body } = await call({ ...SAMPLE_REQUEST, description: "a".repeat(19) }, makeDeps(claude()));
    expect(status).toBe(400);
    expect(body).toMatchObject({ type: "error" });
    expect(body.type === "error" && body.message).toContain("at least 20");
  });

  it("accepts 800 characters exactly", async () => {
    const c = fakeClaude({ classify: [OK_VERDICT], generate: [validSceneJson()] });
    const { status } = await call({ ...SAMPLE_REQUEST, description: "a".repeat(800) }, makeDeps(c));
    expect(status).toBe(200);
  });

  it("rejects 801 characters", async () => {
    const { status } = await call({ ...SAMPLE_REQUEST, description: "a".repeat(801) }, makeDeps(claude()));
    expect(status).toBe(400);
  });

  it("counts the description after trimming", async () => {
    const { status } = await call({ ...SAMPLE_REQUEST, description: "   short   " + " ".repeat(30) }, makeDeps(claude()));
    expect(status).toBe(400);
  });

  it("rejects fewer than 2 people", async () => {
    const { status } = await call({ ...SAMPLE_REQUEST, people: ["Maya"] }, makeDeps(claude()));
    expect(status).toBe(400);
  });

  it("rejects more than 4 people", async () => {
    const { status } = await call({ ...SAMPLE_REQUEST, people: ["A", "B", "C", "D", "E"] }, makeDeps(claude()));
    expect(status).toBe(400);
  });

  it("rejects an empty name", async () => {
    const { status } = await call({ ...SAMPLE_REQUEST, people: ["Maya", "  "] }, makeDeps(claude()));
    expect(status).toBe(400);
  });

  it("rejects duplicate names, ignoring case", async () => {
    const { status, body } = await call({ ...SAMPLE_REQUEST, people: ["Maya", "maya"] }, makeDeps(claude()));
    expect(status).toBe(400);
    expect(body.type === "error" && body.message).toContain("different");
  });

  it.each([undefined, null, "text", 42, {}, { description: 5, people: [] }])("rejects a malformed body: %j", async (bad) => {
    const { status, body } = await call(bad, makeDeps(claude()));
    expect(status).toBe(400);
    expect(body.type).toBe("error");
  });

  it("does not call Claude for an invalid request", async () => {
    const c = claude();
    await call({ ...SAMPLE_REQUEST, people: ["Maya"] }, makeDeps(c));
    expect(c.calls).toHaveLength(0);
  });
});

describe("rate limiting (Req 3.4)", () => {
  it("answers 429 with a friendly message and Retry-After after 10 requests", async () => {
    const c = fakeClaude({
      classify: Array.from({ length: 10 }, () => OK_VERDICT),
      generate: Array.from({ length: 10 }, () => validSceneJson()),
    });
    const deps = makeDeps(c);
    for (let i = 0; i < 10; i++) {
      expect((await call(SAMPLE_REQUEST, deps)).status, `request ${i + 1}`).toBe(200);
    }
    const eleventh = await call(SAMPLE_REQUEST, deps);
    expect(eleventh.status).toBe(429);
    expect(eleventh.body.type).toBe("error");
    expect(eleventh.headers.get("retry-after")).toBe("3600");
    expect(c.calls).toHaveLength(20);
  });

  it("limits each IP on its own", async () => {
    const c = fakeClaude({ classify: [OK_VERDICT], generate: [validSceneJson()] });
    const deps = makeDeps(c, { rateLimiter: createRateLimiter({ limit: 1, now: () => 0 }) });
    await call(SAMPLE_REQUEST, deps, "1.1.1.1");
    expect((await call(SAMPLE_REQUEST, deps, "1.1.1.1")).status).toBe(429);
    expect((await call(SAMPLE_REQUEST, makeDeps(fakeClaude({ classify: [OK_VERDICT], generate: [validSceneJson()] }), { rateLimiter: deps.rateLimiter }), "2.2.2.2")).status).toBe(200);
  });
});

describe("safety (Req 2.1)", () => {
  it("returns support with resources for a keyword match, without calling Claude", async () => {
    const c = fakeClaude({});
    const { status, body } = await call(
      { ...SAMPLE_REQUEST, description: "I keep thinking about suicide since my friends stopped replying to me." },
      makeDeps(c),
    );
    expect(status).toBe(200);
    expect(body.type).toBe("support");
    expect(body.type === "support" && body.resources).toEqual(SUPPORT_RESOURCES.map((r) => ({ ...r })));
    expect(c.calls).toHaveLength(0);
  });

  it("screens the names too", async () => {
    const c = fakeClaude({});
    const { body } = await call({ ...SAMPLE_REQUEST, people: ["Maya", "suicide"] }, makeDeps(c));
    expect(body.type).toBe("support");
  });

  it("returns support when the Claude screen says support, and never generates", async () => {
    const c = fakeClaude({ classify: [SUPPORT_VERDICT], generate: [validSceneJson()] });
    const { body } = await call(SAMPLE_REQUEST, makeDeps(c));
    expect(body.type).toBe("support");
    expect(c.callsFor("generate")).toHaveLength(0);
  });

  it("returns support when the Claude screen refuses", async () => {
    const c = fakeClaude({ classify: [new ClaudeRefusalError()], generate: [validSceneJson()] });
    const { body } = await call(SAMPLE_REQUEST, makeDeps(c));
    expect(body.type).toBe("support");
    expect(c.callsFor("generate")).toHaveLength(0);
  });

  it("returns support when the Claude screen answers nonsense", async () => {
    const c = fakeClaude({ classify: ["¯\\_(ツ)_/¯"], generate: [validSceneJson()] });
    expect((await call(SAMPLE_REQUEST, makeDeps(c))).body.type).toBe("support");
  });

  it("fails closed: if the screen cannot run, it answers 503 and never generates", async () => {
    const c = fakeClaude({ classify: [new ClaudeUnavailableError(true)], generate: [validSceneJson()] });
    const { status, body } = await call(SAMPLE_REQUEST, makeDeps(c));
    expect(status).toBe(503);
    expect(body.type).toBe("error");
    expect(c.callsFor("generate")).toHaveLength(0);
  });

  it("fails closed on a non-busy screen failure with 502", async () => {
    const c = fakeClaude({ classify: [new ClaudeUnavailableError(false)], generate: [validSceneJson()] });
    const { status } = await call(SAMPLE_REQUEST, makeDeps(c));
    expect(status).toBe(502);
    expect(c.callsFor("generate")).toHaveLength(0);
  });
});

describe("generation (Req 3.1, 3.2)", () => {
  it("returns a scene that passes validation on the first try", async () => {
    const c = fakeClaude({ classify: [OK_VERDICT], generate: [validSceneJson()] });
    const { status, body } = await call(SAMPLE_REQUEST, makeDeps(c));
    expect(status).toBe(200);
    expect(body.type === "scene" && body.scene.source).toBe("generated");
  });

  it("repairs once and then returns the scene", async () => {
    const broken = sceneWith((scene) => {
      scene.title = "x".repeat(250);
    });
    const c = fakeClaude({ classify: [OK_VERDICT], generate: [broken, validSceneJson()] });
    const { status, body } = await call(SAMPLE_REQUEST, makeDeps(c));
    expect(status).toBe(200);
    expect(body.type).toBe("scene");
    expect(c.callsFor("generate")).toHaveLength(2);
  });

  it("returns an error after two invalid replies and keeps the user's text in mind", async () => {
    const broken = sceneWith((scene) => {
      scene.title = "x".repeat(250);
    });
    const c = fakeClaude({ classify: [OK_VERDICT], generate: [broken, broken] });
    const { status, body } = await call(SAMPLE_REQUEST, makeDeps(c));
    expect(status).toBe(502);
    expect(body.type).toBe("error");
    expect(body.type === "error" && body.message).toContain("still in the form");
  });

  it("returns a friendly error when generation is refused", async () => {
    const c = fakeClaude({ classify: [OK_VERDICT], generate: [new ClaudeRefusalError()] });
    const { status, body } = await call(SAMPLE_REQUEST, makeDeps(c));
    expect(status).toBe(502);
    expect(body.type).toBe("error");
  });

  it("returns 503 when the API is busy or rate limited", async () => {
    const c = fakeClaude({ classify: [OK_VERDICT], generate: [new ClaudeUnavailableError(true)] });
    const { status, body } = await call(SAMPLE_REQUEST, makeDeps(c));
    expect(status).toBe(503);
    expect(body.type === "error" && body.message).toContain("busy");
  });

  it("sets a JSON content type", async () => {
    const c = fakeClaude({});
    const { headers } = await call({}, makeDeps(c));
    expect(headers.get("content-type")).toBe("application/json");
  });
});

describe("privacy (Req 2.2): no user text in logs", () => {
  const SECRET = "zebra-ghost-secret-story";
  const request = {
    description: `My roommate and I fell out over the ${SECRET} and now we do not talk at all.`,
    people: ["Quentin", "Odalys", "Zephyr"],
  };

  function spyOnConsole() {
    return (["log", "info", "warn", "error", "debug"] as const).map((method) =>
      vi.spyOn(console, method).mockImplementation(() => undefined),
    );
  }

  function allLogged(spies: ReturnType<typeof spyOnConsole>, lines: string[]): string {
    return [...spies.flatMap((spy) => spy.mock.calls.flat().map(String)), ...lines].join("\n");
  }

  const outcomes: ReadonlyArray<readonly [string, () => FakeClaude]> = [
    [
      "a scene",
      () =>
        fakeClaude({
          classify: [OK_VERDICT],
          generate: [
            sceneWith((scene) => {
              const names = ["Quentin", "Odalys", "Zephyr"];
              scene.characters.forEach((character, i) => {
                character.name = names[i] ?? character.name;
              });
            }),
          ],
        }),
    ],
    ["a support response", () => fakeClaude({ classify: [SUPPORT_VERDICT] })],
    ["an API failure", () => fakeClaude({ classify: [OK_VERDICT], generate: [new ClaudeUnavailableError(true)] })],
    ["two invalid replies", () => fakeClaude({ classify: [OK_VERDICT], generate: ["nope", "still nope"] })],
  ];

  it.each(outcomes)("logs only lengths, counts and the outcome for %s", async (_label, makeClaude) => {
    const spies = spyOnConsole();
    const lines: string[] = [];
    await call(request, makeDeps(makeClaude(), { log: (line) => lines.push(line) }));
    const output = allLogged(spies, lines);
    expect(output).not.toContain(SECRET);
    expect(output).not.toContain("Quentin");
    expect(output).not.toContain("Odalys");
    expect(output).not.toContain("Zephyr");
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0] ?? "{}")).toMatchObject({
      event: "generate-scene",
      descriptionLength: request.description.length,
      peopleCount: 3,
    });
  });

  it("logs nothing user-written for an invalid or rate-limited request", async () => {
    const spies = spyOnConsole();
    const lines: string[] = [];
    await call({ ...request, people: ["Quentin"] }, makeDeps(fakeClaude({}), { log: (line) => lines.push(line) }));
    expect(allLogged(spies, lines)).not.toContain(SECRET);
    expect(allLogged(spies, lines)).not.toContain("Quentin");
  });

  it("falls back to stdout without user text when no log is injected", async () => {
    const spies = spyOnConsole();
    const written: string[] = [];
    const stdout = vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
      written.push(String(chunk));
      return true;
    });
    const c = fakeClaude({ classify: [SUPPORT_VERDICT] });
    await call(request, makeDeps(c, { log: undefined }));
    stdout.mockRestore();
    const output = allLogged(spies, written);
    expect(output).toContain("generate-scene");
    expect(output).not.toContain(SECRET);
    expect(output).not.toContain("Quentin");
  });

  it("does not echo user text in error responses", async () => {
    const shortBad = { description: `${SECRET}`, people: ["Quentin", "Odalys"] };
    const { body } = await call(shortBad, makeDeps(fakeClaude({})));
    expect(JSON.stringify(body)).not.toContain(SECRET);
  });
});
