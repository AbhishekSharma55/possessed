// Local dev server for POST /api/generate-scene (node:http, port 8787). Run: pnpm --filter @possessed/scene-ai dev
// The deployed function (src/vercel-function.ts) wraps handleGenerateScene the same way.
import { createServer, type IncomingMessage } from "node:http";
import { readConfig } from "./config";
import { createModelClient, keyVariable } from "./model-client";
import { createNodeHandler, SCENE_PATH } from "./node-adapter";
import { createRateLimiter } from "./rate-limit";

const PORT = 8787;
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: rely on the real environment.
}

const config = readConfig(process.env);
const now = () => Date.now();
const deps = {
  claude: createModelClient(config),
  now,
  rateLimiter: createRateLimiter({ limit: config.rateLimitPerHour, now }),
};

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

const server = createServer(createNodeHandler(deps, { headers: corsHeaders }));

server.listen(PORT, () => {
  const keyStatus =
    config.apiKey === undefined
      ? `${keyVariable(config)} NOT set (requests will return an error)`
      : `${config.provider}, model ${config.model}`;
  process.stdout.write(`scene-ai dev server on http://localhost:${PORT}${SCENE_PATH} (${keyStatus})
`);
});
