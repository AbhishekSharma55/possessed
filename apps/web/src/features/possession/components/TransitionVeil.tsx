import { useCallback } from "react";
import { registerVeil } from "../veil";
import styles from "./TransitionVeil.module.css";

/** Full-screen void layer whose opacity the CameraDirector drives during transitions. */
export function TransitionVeil() {
  const ref = useCallback((element: HTMLDivElement | null) => registerVeil(element), []);
  return <div ref={ref} className={styles.veil} aria-hidden="true" />;
}
