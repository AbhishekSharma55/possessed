import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCalmMode } from "./use-calm-mode";

type Listener = () => void;

function mockMatchMedia(initial: boolean) {
  let matches = initial;
  const listeners = new Set<Listener>();
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      addEventListener: (_: string, listener: Listener) => listeners.add(listener),
      removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
    })),
  );
  return {
    set(value: boolean) {
      matches = value;
      listeners.forEach((listener) => listener());
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute("data-calm-mode");
});

describe("useCalmMode", () => {
  it("is off when the OS does not ask for reduced motion", () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useCalmMode());
    expect(result.current).toBe(false);
    expect(document.documentElement).not.toHaveAttribute("data-calm-mode");
  });

  it("follows prefers-reduced-motion changes and mirrors them to <html>", () => {
    const media = mockMatchMedia(false);
    const { result } = renderHook(() => useCalmMode());

    act(() => media.set(true));
    expect(result.current).toBe(true);
    expect(document.documentElement).toHaveAttribute("data-calm-mode");

    act(() => media.set(false));
    expect(result.current).toBe(false);
    expect(document.documentElement).not.toHaveAttribute("data-calm-mode");
  });

  it("is safe without matchMedia", () => {
    vi.stubGlobal("matchMedia", undefined);
    const { result } = renderHook(() => useCalmMode());
    expect(result.current).toBe(false);
  });
});
