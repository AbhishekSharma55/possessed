import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { unconfiguredClaudeClient } from "./claude";
import { clientIp, createNodeHandler, SCENE_PATH } from "./node-adapter";
import { createRateLimiter } from "./rate-limit";

let server: Server | null = null;

async function start(trustProxy = false): Promise<string> {
  const now = () => 0;
  server = createServer(
    createNodeHandler(
      { claude: unconfiguredClaudeClient, now, rateLimiter: createRateLimiter({ limit: 10, now }), log: () => undefined },
      { trustProxy },
    ),
  );
  await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server!.address() as AddressInfo).port}`;
}

afterEach(async () => {
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
  server = null;
});

describe("node adapter", () => {
  it("answers 404 for other paths and methods", async () => {
    const base = await start();
    expect((await fetch(`${base}/nope`, { method: "POST" })).status).toBe(404);
    expect((await fetch(`${base}${SCENE_PATH}`)).status).toBe(404);
  });

  it("answers 400 with a JSON error for a bad body, without echoing it", async () => {
    const base = await start();
    const response = await fetch(`${base}${SCENE_PATH}`, { method: "POST", body: "{not json" });
    expect(response.status).toBe(400);
    const body = (await response.json()) as { type: string; message: string };
    expect(body.type).toBe("error");
    expect(body.message).not.toContain("not json");
  });

  it("fails closed with an error (never a scene) when no model key is configured", async () => {
    const base = await start();
    const response = await fetch(`${base}${SCENE_PATH}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ description: "My friend left the party early and I think she was upset.", people: ["Asha", "Ravi"] }),
    });
    expect(response.status).toBe(502);
    expect(((await response.json()) as { type: string }).type).toBe("error");
  });

  it("reads the first x-forwarded-for hop only when the proxy is trusted", () => {
    const req = { headers: { "x-forwarded-for": "203.0.113.5, 10.0.0.1" }, socket: { remoteAddress: "10.0.0.2" } };
    expect(clientIp(req as never)).toBe("203.0.113.5");
    expect(clientIp({ headers: {}, socket: { remoteAddress: "10.0.0.2" } } as never)).toBe("10.0.0.2");
  });
});
