import { describe, expect, it } from "vitest";
import { PACKAGE_NAME } from "./index";

describe("@possessed/scene-schema", () => {
  it("exposes its public entry point", () => {
    expect(PACKAGE_NAME).toBe("@possessed/scene-schema");
  });
});
