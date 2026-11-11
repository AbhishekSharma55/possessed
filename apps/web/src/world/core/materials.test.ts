// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emotionTints, emotionTintTokens, palette, paletteTokens } from "./materials";

const css = readFileSync(new URL("../../design-system/tokens.css", import.meta.url), "utf8");

function readToken(name: string): string {
  const match = css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match?.[1]) throw new Error(`Colour token ${name} not found in tokens.css`);
  return match[1];
}

describe("materials.ts ↔ tokens.css parity", () => {
  it.each(Object.entries(paletteTokens))("palette %s matches %s", (key, token) => {
    const hex = palette[key as keyof typeof palette];
    expect(hex.toLowerCase()).toBe(readToken(token).toLowerCase());
  });

  it.each(Object.entries(emotionTintTokens))("emotion %s matches %s", (key, token) => {
    const hex = emotionTints[key as keyof typeof emotionTints];
    expect(hex.toLowerCase()).toBe(readToken(token).toLowerCase());
  });
});
