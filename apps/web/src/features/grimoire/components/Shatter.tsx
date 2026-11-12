// Glass fragments that drift upward and fade (0.8 s). Calm mode: a single soft fade instead.
import styles from "./Shatter.module.css";

const FRAGMENTS = 9;

type ShatterProps = { calm: boolean };

export function Shatter({ calm }: ShatterProps) {
  if (calm) return <span aria-hidden="true" className={styles.calmFade} />;
  return (
    <span aria-hidden="true" className={styles.shatter}>
      {Array.from({ length: FRAGMENTS }, (_, i) => (
        <span key={i} className={styles.fragment} data-index={i} />
      ))}
    </span>
  );
}
