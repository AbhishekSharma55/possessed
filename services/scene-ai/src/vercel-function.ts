// The deployed POST /api/generate-scene function (Vercel, Node runtime, Build Output API v3).
// scripts/build-vercel.mjs bundles this file into one ES module, so the deployment does not
// depend on how the host resolves workspace packages or TypeScript.
// Keys come only from the host's environment variables (never from a file in the bundle).
import { readConfig } from "./config";
import { createModelClient } from "./model-client";
import { createNodeHandler } from "./node-adapter";
import { createRateLimiter } from "./rate-limit";

const config = readConfig(process.env);
const now = () => Date.now();

// The app and the function share one origin on the deployment, so no CORS headers are needed.
// The per-IP rate limit lives in memory, per warm instance: enough to protect the API budget.
export default createNodeHandler(
  {
    claude: createModelClient(config),
    now,
    rateLimiter: createRateLimiter({ limit: config.rateLimitPerHour, now }),
  },
  { trustProxy: true },
);
