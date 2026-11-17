import { describe, expect, it } from "vitest";
import { create } from "zustand";
import { createSettingsSlice, initialSettings, selectCalmModeSetting } from "./settings-slice";

// A throwaway store for the test only. The real store lives in state/store.ts (S8).
function makeStore() {
  return create(createSettingsSlice);
}

describe("settings slice", () => {
  it("starts with everything off", () => {
    expect(makeStore().getState().settings).toEqual(initialSettings);
  });

  it("setCalmMode updates only calmMode", () => {
    const store = makeStore();
    store.getState().setMuted(true);
    store.getState().setCalmMode(true);
    expect(store.getState().settings).toEqual({ calmMode: true, muted: true, highContrast: false });
    expect(selectCalmModeSetting(store.getState())).toBe(true);
  });

  it("setMuted and setHighContrast toggle their flags", () => {
    const store = makeStore();
    store.getState().setMuted(true);
    store.getState().setHighContrast(true);
    store.getState().setMuted(false);
    expect(store.getState().settings).toEqual({
      calmMode: false,
      muted: false,
      highContrast: true,
    });
  });
});

describe("hasPossessed", () => {
  it("is set once and remembered in localStorage", () => {
    globalThis.localStorage?.removeItem("possessed:has-possessed");
    const store = create(createSettingsSlice);
    expect(store.getState().hasPossessed).toBe(false);
    store.getState().markPossessed();
    expect(store.getState().hasPossessed).toBe(true);
    // A new visit (new store) reads it back.
    expect(create(createSettingsSlice).getState().hasPossessed).toBe(true);
    globalThis.localStorage?.removeItem("possessed:has-possessed");
  });
});
