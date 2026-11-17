// After 90 s without progress, offer a hint (evidence-and-curse Req 4.1). Any progress resets it.
import { useEffect, useState } from "react";
import { selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { hintText } from "./use-hint-text";

/** Idle time before a hint is offered (evidence-and-curse Req 4.1). */
export const IDLE_HINT_MS = 90_000;

export type IdleHint = { text: string; dismiss: () => void } | null;

export function useIdleHint(delayMs: number = IDLE_HINT_MS, now: () => number = Date.now): IdleHint {
  const scene = useGameStore(selectScene);
  const lastProgressAt = useGameStore((s) => s.lastProgressAt);
  const requestHint = useGameStore((s) => s.requestHint);
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    setText(null);
    if (scene === null) return;
    // lastProgressAt is 0 before any progress; then count from when this hook started.
    const since = lastProgressAt === 0 ? now() : lastProgressAt;
    const wait = Math.max(0, delayMs - (now() - since));
    const timer = setTimeout(() => {
      const hint = requestHint();
      setText(hint === null ? null : hintText(scene, hint));
    }, wait);
    return () => clearTimeout(timer);
  }, [scene, lastProgressAt, requestHint, delayMs, now]);

  return text === null ? null : { text, dismiss: () => setText(null) };
}
