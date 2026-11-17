// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { duration, durationTokens, ease, easeTokens } from "./motion";

// Vitest strips CSS imports (even `?raw`), so read the file from disk.
const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");

/** Reads a custom property from the first `:root {` block (full-motion values). */
function readRootToken(name: string): string {
  const rootBlock = css.slice(css.indexOf(":root {"), css.indexOf("}", css.indexOf(":root {")));
  const match = rootBlock.match(new RegExp(`${name}:\\s*([^;]+);`));
  if (!match?.[1]) throw new Error(`Token ${name} not found in tokens.css`);
  return match[1].trim();
}

describe("motion.ts ↔ tokens.css parity", () => {
  it.each(Object.entries(durationTokens))("duration %s matches %s", (key, token) => {
    const value = duration[key as keyof typeof duration];
    expect(readRootToken(token)).toBe(`${value}ms`);
  });

  it.each(Object.entries(easeTokens))("ease %s matches %s", (key, token) => {
    const points = ease[key as keyof typeof ease];
    expect(readRootToken(token)).toBe(`cubic-bezier(${points.join(", ")})`);
  });

  it("collapses long motion to the crossfade in calm mode", () => {
    const calmBlock = css.slice(css.indexOf(":root[data-calm-mode]"));
    for (const token of ["--dur-possess", "--dur-leave", "--dur-shatter", "--dur-curse-flood"]) {
      expect(calmBlock).toContain(`${token}: var(--dur-crossfade);`);
    }
    expect(calmBlock).toContain("--motion-distance: 0px;");
  });
});
