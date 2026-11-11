import { useEffect, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

// TODO(S8): replace with `useGameStore(selectCalmModeSetting)` once Person B's
// store.ts combines `createSettingsSlice`.
const SETTINGS_CALM_MODE_STUB = false;

function subscribe(onChange: () => void): () => void {
  if (typeof window.matchMedia !== "function") return () => undefined;
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

/** True while the OS asks for reduced motion. Updates live. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * True if calm mode is on (`settings.calmMode`) or the OS prefers reduced
 * motion. Every animation needs a branch for this (AGENTS.md §4.3).
 *
 * It also mirrors the value to `<html data-calm-mode>`, so the CSS calm-mode
 * rules in tokens.css follow the in-app setting too.
 */
export function useCalmMode(): boolean {
  const prefersReducedMotion = usePrefersReducedMotion();
  const calm = prefersReducedMotion || SETTINGS_CALM_MODE_STUB;

  useEffect(() => {
    document.documentElement.toggleAttribute("data-calm-mode", calm);
  }, [calm]);

  return calm;
}
