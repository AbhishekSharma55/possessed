// Local dev server for POST /api/generate-scene (node:http, port 8787). Run: pnpm --filter @possessed/scene-ai dev
// Hosting is not decided yet; the real deployment wraps handleGenerateScene the same way.
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { createClaudeClient, unconfiguredClaudeClient } from "./claude";
import { readConfig } from "./config";
import { handleGenerateScene } from "./handler";
import { createRateLimiter } from "./rate-limit";

const PORT = 8787;
const MAX_BODY_BYTES = 32 * 1024;
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: rely on the real environment.
}

const config = readConfig(process.env);
const now = () => Date.now();
const deps = {
  claude:
    config.apiKey === undefined
      ? unconfiguredClaudeClient
      : createClaudeClient({ apiKey: config.apiKey, model: config.model }),
  now,
  rateLimiter: createRateLimiter({ limit: config.rateLimitPerHour, now }),
};

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size <= MAX_BODY_BYTES) chunks.push(chunk);
    });
    req.on("end", () => {
      if (size > MAX_BODY_BYTES) return resolve(undefined);
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        resolve(undefined);
      }
    });
    req.on("error", () => resolve(undefined));
  });
}

function corsHeaders(req: IncomingMessage): Record<string, string> {
  const origin = req.headers.origin;
  return origin !== undefined && LOCAL_ORIGIN.test(origin)
    ? {
        "access-control-allow-origin": origin,
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "content-type",
        vary: "origin",
      }
    : {};
}

async function send(res: ServerResponse, response: Response, extra: Record<string, string>): Promise<void> {
  const headers: Record<string, string> = { ...extra };
  response.headers.forEach((value, key) => {
    headers[key] = value;
  });
  res.writeHead(response.status, headers);
  res.end(await response.text());
}

const server = createServer((req, res) => {
  const cors = corsHeaders(req);
  if (req.method === "OPTIONS") {
    res.writeHead(204, cors).end();
    return;
  }
  if (req.method !== "POST" || req.url !== "/api/generate-scene") {
    res.writeHead(404, { "content-type": "application/json", ...cors }).end(JSON.stringify({ type: "error", message: "Not found" }));
    return;
  }
  void (async () => {
    const body = await readBody(req);
    const response = await handleGenerateScene(body, { ip: req.socket.remoteAddress ?? "unknown" }, deps);
    await send(res, response, cors);
  })();
});

server.listen(PORT, () => {
  const keyStatus = config.apiKey === undefined ? "NOT set (requests will return an error)" : "set";
  process.stdout.write(`scene-ai dev server on http://localhost:${PORT}/api/generate-scene (ANTHROPIC_API_KEY ${keyStatus})
`);
});
