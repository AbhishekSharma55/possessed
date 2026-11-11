// Announces newly collected evidence with a toast, whether it came from a 3D click or a HUD button.
import { useEffect, useRef } from "react";
import { useToast } from "@/design-system";
import { selectCollectedEvidenceIds, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";

export function InspectFeedback() {
  const collected = useGameStore(selectCollectedEvidenceIds);
  const scene = useGameStore(selectScene);
  const toast = useToast();
  const seen = useRef<ReadonlySet<string>>(collected);
  const sceneId = useRef(scene?.id);

  useEffect(() => {
    // A new scene or a reset starts from scratch without announcing anything.
    if (scene?.id !== sceneId.current || collected.size < seen.current.size) {
      sceneId.current = scene?.id;
      seen.current = collected;
      return;
    }
    for (const id of collected) {
      if (!seen.current.has(id)) {
        const title = scene?.evidence.find((e) => e.id === id)?.title ?? id;
        toast.show(copy.collected(title));
      }
    }
    seen.current = collected;
  }, [collected, scene, toast]);

  return null;
}
