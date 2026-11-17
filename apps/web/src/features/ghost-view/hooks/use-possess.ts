// The one way ghost view enters a character. Task A3 routes this through the possession
// transition (dive, then `requestPossession` at the peak); for now it possesses directly.
import { useGameStore } from "@/state/store";

export function usePossess(): (characterId: string) => void {
  return useGameStore((s) => s.requestPossession);
}
