// Announces newly collected evidence with a toast, whether it came from a 3D click or a HUD button.
import { useEffect, useRef, useState } from "react";
import { Toast } from "@/design-system";
import { selectCollectedEvidenceIds, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";

/** How long a collect toast stays on screen. */
export const TOAST_MS = 3200;

export function InspectFeedback() {
  const collected = useGameStore(selectCollectedEvidenceIds);
  const scene = useGameStore(selectScene);
  const [message, setMessage] = useState<string | null>(null);
  const seen = useRef<ReadonlySet<string>>(collected);
  const sceneId = useRef(scene?.id);

  useEffect(() => {
    // A new scene or a reset starts from scratch without announcing anything.
    if (scene?.id !== sceneId.current || collected.size < seen.current.size) {
      sceneId.current = scene?.id;
      seen.current = collected;
      return;
    }
    const added = [...collected].filter((id) => !seen.current.has(id));
    seen.current = collected;
    const last = added[added.length - 1];
    if (last === undefined) return;
    setMessage(copy.collected(scene?.evidence.find((e) => e.id === last)?.title ?? last));
  }, [collected, scene]);

  useEffect(() => {
    if (message === null) return;
    const timer = window.setTimeout(() => setMessage(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [message]);

  return message === null ? null : <Toast>{message}</Toast>;
}
