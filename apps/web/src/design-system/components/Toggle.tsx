import { useId } from "react";
import styles from "./Toggle.module.css";

export type ToggleProps = {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
};

/** An on/off switch with a visible label. */
export function Toggle({ label, checked, onChange }: ToggleProps) {
  const id = useId();
  return (
    <span className={styles.toggle}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className={styles.track}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.thumb} />
      </button>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
    </span>
  );
}
