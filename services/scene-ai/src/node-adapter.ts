// Runs handleGenerateScene behind a Node (req, res) server: the local dev server and the
// deployed function both use this, so they behave the same.
import type { IncomingMessage, ServerResponse } from "node:http";
import { handleGenerateScene, type Deps } from "./handler";

export const MAX_BODY_BYTES = 32 * 1024;
export const SCENE_PATH = "/api/generate-scene";

/** Reads a JSON body up to MAX_BODY_BYTES. Anything too big or unparseable becomes undefined (a 400). */
export function readJsonBody(req: IncomingMessage): Promise<unknown> {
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

async function send(res: ServerResponse, response: Response, extra: Record<string, string>): Promise<void> {
  const headers: Record<string, string> = { ...extra };
  response.headers.forEach((value, key) => {
    headers[key] = value;
  });
  res.writeHead(response.status, headers);
  res.end(await response.text());
}

/** The client IP: the first x-forwarded-for hop behind a proxy, else the socket address. */
export function clientIp(req: IncomingMessage): string {
  const forwarded = req.headers["x-forwarded-for"];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim();
  return first || req.socket.remoteAddress || "unknown";
}

export type NodeHandlerOptions = {
  /** Extra response headers per request, e.g. CORS for the local dev server. */
  headers?: (req: IncomingMessage) => Record<string, string>;
  /** Trust x-forwarded-for (only behind a proxy you control, such as Vercel). */
  trustProxy?: boolean;
};

export function createNodeHandler(deps: Deps, options: NodeHandlerOptions = {}) {
  return (req: IncomingMessage, res: ServerResponse): void => {
    const extra = options.headers?.(req) ?? {};
    if (req.method === "OPTIONS") {
      res.writeHead(204, extra).end();
      return;
    }
    const path = (req.url ?? "").split("?")[0];
    if (req.method !== "POST" || path !== SCENE_PATH) {
      res
        .writeHead(404, { "content-type": "application/json", ...extra })
        .end(JSON.stringify({ type: "error", message: "Not found" }));
      return;
    }
    void (async () => {
      const body = await readJsonBody(req);
      const ip = options.trustProxy ? clientIp(req) : (req.socket.remoteAddress ?? "unknown");
      const response = await handleGenerateScene(body, { ip }, deps);
      await send(res, response, extra);
    })();
  };
}
