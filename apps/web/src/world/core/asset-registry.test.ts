// @vitest-environment node
import { MODEL_KEYS, OBJECT_ASSET_KEYS, POSES, ROOM_TEMPLATES } from "@possessed/scene-schema";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FALLBACK_ASSET, listAssetKeys, resolveAsset } from "./asset-registry";
import { DEFAULT_POSE, poses, resolvePose } from "./poses";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("asset registry", () => {
  it.each([
    ["room", ROOM_TEMPLATES],
    ["model", MODEL_KEYS],
    ["prop", OBJECT_ASSET_KEYS],
  ] as const)("has a %s entry for every key the schema allows", (category, keys) => {
    for (const key of keys) {
      const { entry, found } = resolveAsset(key);
      expect(found, key).toBe(true);
      expect(entry.category, key).toBe(category);
    }
  });

  it("returns the fallback for an unknown key without throwing, and warns once", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(() => resolveAsset("not-a-real-key")).not.toThrow();
    expect(resolveAsset("not-a-real-key")).toEqual({ entry: FALLBACK_ASSET, found: false });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("does not treat Object prototype names as keys", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(resolveAsset("toString").found).toBe(false);
  });

  it("lists exactly the schema's keys", () => {
    expect(listAssetKeys()).toEqual({
      rooms: [...ROOM_TEMPLATES],
      models: [...MODEL_KEYS],
      props: [...OBJECT_ASSET_KEYS],
      poses: [...POSES],
    });
  });
});

describe("poses", () => {
  it("has a pose for every key the schema allows", () => {
    expect(Object.keys(poses).sort()).toEqual([...POSES].sort());
  });

  it("seats the seated poses", () => {
    expect(resolvePose("sitting-sofa").seat).toBe("sofa");
    expect(resolvePose("head-down-desk").seat).toBe("chair");
    expect(resolvePose("walking-coat-in-hand").seat).toBe("none");
  });

  it("falls back to standing-idle for an unknown pose and warns once", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(resolvePose("cartwheel")).toBe(poses[DEFAULT_POSE]);
    resolvePose("cartwheel");
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
