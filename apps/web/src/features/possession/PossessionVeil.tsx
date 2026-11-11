// The screen-side half of the possession transition: a soft ecto veil that rises and settles
// while the camera dives. Calm mode uses a short crossfade instead.
import { cx } from "@/design-system";
import { useCalmMode } from "@/world/core";
import { selectPossessedId } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { useEffect, useRef, useState } from "react";
import styles from "./PossessionVeil.module.css";

export function PossessionVeil() {
  const possessedId = useGameStore(selectPossessedId);
  const calm = useCalmMode();
  const [run, setRun] = useState(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setRun((n) => n + 1);
  }, [possessedId]);

  if (run === 0) return null;
  return (
    <div
      key={run}
      aria-hidden="true"
      className={cx(styles.veil, calm ? styles.calm : possessedId === null ? styles.leave : styles.dive)}
    />
  );
}
