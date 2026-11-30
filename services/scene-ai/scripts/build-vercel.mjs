// Assembles a Vercel deployment with the Build Output API v3 (https://vercel.com/docs/build-output-api/v3):
//   .vercel/output/static/                          the built game (apps/web/dist)
//   .vercel/output/functions/api/generate-scene.func the Your Story endpoint, bundled into one file
//   .vercel/output/config.json                      routes
// Run after `pnpm --filter @possessed/web build`. Root vercel.json runs both.
import process from "node:process";
import { build } from "esbuild";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const out = join(root, ".vercel", "output");
const dist = join(root, "apps", "web", "dist");
const func = join(out, "functions", "api", "generate-scene.func");

if (!existsSync(join(dist, "index.html"))) {
  throw new Error("apps/web/dist is missing. Run `pnpm --filter @possessed/web build` first.");
}

rmSync(out, { recursive: true, force: true });
mkdirSync(func, { recursive: true });

// 1. Static site.
cpSync(dist, join(out, "static"), { recursive: true });

// 2. The function: one ES module with every dependency inlined.
await build({
  entryPoints: [join(here, "..", "src", "vercel-function.ts")],
  outfile: join(func, "index.mjs"),
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  sourcemap: false,
  minify: false,
  legalComments: "none",
  // Some dependencies still call require() for Node built-ins.
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  logLevel: "warning",
});
writeFileSync(
  join(func, ".vc-config.json"),
  `${JSON.stringify(
    {
      runtime: "nodejs22.x",
      handler: "index.mjs",
      launcherType: "Nodejs",
      // Safety screen + generation + one repair retry can take a while.
      maxDuration: 60,
    },
    null,
    2,
  )}\n`,
);

// 3. Routes: files first (the game, its assets and the function), nothing else.
writeFileSync(join(out, "config.json"), `${JSON.stringify({ version: 3, routes: [{ handle: "filesystem" }] }, null, 2)}\n`);

process.stdout.write(`Vercel output written to ${out}\n`);
