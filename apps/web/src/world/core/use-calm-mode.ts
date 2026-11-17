import { useEffect, useSyncExternalStore } from "react";
import { selectCalmModeSetting } from "@/state/slices/settings-slice";
import { useGameStore } from "@/state/store";

const QUERY = "(prefers-reduced-motion: reduce)";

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
  const calmSetting = useGameStore(selectCalmModeSetting);
  const calm = prefersReducedMotion || calmSetting;

  useEffect(() => {
    document.documentElement.toggleAttribute("data-calm-mode", calm);
  }, [calm]);

  return calm;
}
