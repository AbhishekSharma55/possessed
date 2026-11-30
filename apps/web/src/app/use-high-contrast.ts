// Mirrors settings.highContrast to `<html data-high-contrast>`, where tokens.css swaps in the
// high-contrast values. Registered once by App.tsx, like the global keys.
import { useEffect } from "react";
import { selectSettings } from "@/state/selectors";
import { useGameStore } from "@/state/store";

export function useHighContrast(): void {
  const { highContrast } = useGameStore(selectSettings);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-high-contrast", highContrast);
  }, [highContrast]);
}
