// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { FALLBACK_ASSET, listAssetKeys, resolveAsset } from "./asset-registry";
import { poses, resolvePose } from "./poses";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("asset registry", () => {
  it("resolves a registered key to its entry", () => {
    const { entry, found } = resolveAsset("apartment-living");
    expect(found).toBe(true);
    expect(entry).toMatchObject({ kind: "primitive", category: "room" });
  });

  it("resolves the Scene 1 mannequin keys as models", () => {
    for (const key of ["mannequin-f-coat", "mannequin-m-phone"]) {
      expect(resolveAsset(key).entry.category).toBe("model");
    }
  });

  it("returns the fallback for an unknown key without throwing, and warns once", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(() => resolveAsset("not-a-real-key")).not.toThrow();
    const result = resolveAsset("not-a-real-key");
    expect(result).toEqual({ entry: FALLBACK_ASSET, found: false });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("does not treat Object prototype names as keys", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(resolveAsset("toString").found).toBe(false);
  });

  it("lists every registered key once, grouped by category", () => {
    const keys = listAssetKeys();
    expect(keys.rooms).toEqual(["apartment-living"]);
    expect(keys.models).toEqual(
      expect.arrayContaining(["mannequin-f-coat", "mannequin-m-phone", "mannequin-f-phone"]),
    );
    expect(keys.props).toEqual(expect.arrayContaining(["phone", "gift-box", "candle"]));
    expect(keys.poses).toEqual(Object.keys(poses));

    const all = [...keys.rooms, ...keys.models, ...keys.props];
    for (const key of all) expect(resolveAsset(key).found).toBe(true);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("poses", () => {
  it("resolves a known pose", () => {
    expect(resolvePose("seated").seated).toBe(true);
  });

  it("falls back to standing for an unknown pose and warns once", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(resolvePose("cartwheel")).toBe(poses.standing);
    resolvePose("cartwheel");
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
