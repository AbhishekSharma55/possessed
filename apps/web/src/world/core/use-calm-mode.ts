// Calm mode: the in-app toggle OR the OS "reduce motion" setting (AGENTS.md §4.3).
import { useEffect, useState } from "react";
import { selectSettings } from "@/state/selectors";
import { useGameStore } from "@/state/store";

const QUERY = "(prefers-reduced-motion: reduce)";

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(QUERY).matches;
}

export function useCalmMode(): boolean {
  const { calmMode } = useGameStore(selectSettings);
  const [reduced, setReduced] = useState(prefersReducedMotion);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia(QUERY);
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return calmMode || reduced;
}
