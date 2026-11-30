// Global keys, registered once (AGENTS.md §10): G Grimoire, Esc leave body / close, M mute,
// WASD / arrow keys drift the ghost or turn the possessed character's head (issue #20), and
// Enter possesses the person the ghost has drifted up to, or inspects the clue being looked at.
// Ignored while typing in a text field. Enter on a focused button keeps its normal meaning.
import { useEffect } from "react";
import { clearControls, pressControl, releaseControl } from "@/features/ghost-view";
import { inspectObject } from "@/features/inspect";
import { useGameStore } from "@/state/store";

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/** Buttons, links and other controls handle Enter themselves. */
function isInteractive(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.closest("button, a[href], [role='button'], [role='switch'], summary") !== null;
}

export type GlobalKeyOptions = {
  /** True when focus is on a button or link, so Enter belongs to it. */
  onInteractive?: boolean;
};

/** Pure key → action mapping, so it can be tested without a DOM. */
export function handleGlobalKey(key: string, options: GlobalKeyOptions = {}): boolean {
  const state = useGameStore.getState();
  const lower = key.toLowerCase();
  // Input is frozen while a possession transition plays (design.md timeline).
  if (state.transition !== null && (lower === "g" || key === "Escape" || key === "Enter")) {
    return false;
  }

  if (key === "Enter") {
    if (options.onInteractive) return false;
    if (state.mode === "ghost" && state.approachedCharacterId !== null) {
      state.startPossession(state.approachedCharacterId);
      return true;
    }
    if (state.mode === "possessed" && state.gazeTargetObjectId !== null) {
      inspectObject(state.gazeTargetObjectId);
      return true;
    }
    return false;
  }
  if (lower === "g") {
    if (state.mode === "ghost" || state.mode === "possessed") {
      clearControls();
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
  // Movement and look keys only matter in the 3D views.
  if (state.mode === "ghost" || state.mode === "possessed") {
    return pressControl(key);
  }
  return false;
}

export function useGlobalKeys(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      if (handleGlobalKey(event.key, { onInteractive: isInteractive(event.target) })) {
        event.preventDefault();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      releaseControl(event.key);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearControls);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearControls);
    };
  }, []);
}
