// The first-time hint (Req 1.3): shown within 3 s of entering ghost view, until the player has
// possessed someone. A short delay lets the frozen scene be seen first.
import { useEffect, useState } from "react";

export const HINT_DELAY_MS = 1500;

export function useFirstTimeHint(needed: boolean): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!needed) {
      setVisible(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setVisible(true), HINT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [needed]);
  return needed && visible;
}
