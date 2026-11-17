// Global keys, registered once (AGENTS.md §10): G Grimoire, Esc leave body / close, M mute.
// Ignored while typing in a text field.
import { useEffect } from "react";
import { useGameStore } from "@/state/store";

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

/** Pure key → action mapping, so it can be tested without a DOM. */
export function handleGlobalKey(key: string): boolean {
  const state = useGameStore.getState();
  const lower = key.toLowerCase();
  // Input is frozen while a possession transition plays (design.md timeline).
  if (state.transition !== null && (lower === "g" || key === "Escape")) {
    return false;
  }

  if (lower === "g") {
    if (state.mode === "ghost" || state.mode === "possessed") {
      state.setMode("grimoire");
      return true;
    }
    if (state.mode === "grimoire" && state.previousMode !== null) {
      state.setMode(state.previousMode);
      return true;
    }
    return false;
  }
  if (key === "Escape") {
    if (state.mode === "grimoire" && state.previousMode !== null) {
      state.setMode(state.previousMode);
      return true;
    }
    if (state.mode === "possessed") {
      // Plays the leave-body transition; the CameraDirector leaves at its peak.
      state.startLeave();
      return true;
    }
    return false;
  }
  if (lower === "m") {
    state.setMuted(!state.settings.muted);
    return true;
  }
  return false;
}

export function useGlobalKeys(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      if (handleGlobalKey(event.key)) event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
