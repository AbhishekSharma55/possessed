// The one way ghost view enters a character: queue the dive. The CameraDirector plays it and
// possesses at the peak (design.md timeline).
import { useGameStore } from "@/state/store";

export function usePossess(): (characterId: string) => void {
  return useGameStore((s) => s.startPossession);
}
