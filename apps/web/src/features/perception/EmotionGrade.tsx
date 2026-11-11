// A subtle full-screen colour grade from the possessed character's emotion (10–20% strength).
import { selectPerception } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import styles from "./EmotionGrade.module.css";

export function EmotionGrade() {
  const layers = useGameStore(selectPerception);
  if (layers === null || layers.emotion === "neutral") return null;
  return <div aria-hidden="true" className={styles.grade} data-emotion={layers.emotion} />;
}
