import { useId } from "react";
import styles from "./Toggle.module.css";

type ToggleProps = {
  /** Visible label, also the switch's accessible name. */
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Optional hint shown under the label and linked as the description. */
  description?: string;
  disabled?: boolean;
};

/** On/off switch (`role="switch"`), e.g. calm mode, mute, high contrast. */
export function Toggle({ label, checked, onChange, description, disabled }: ToggleProps) {
  const labelId = useId();
  const descriptionId = useId();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      disabled={disabled}
      className={styles.toggle}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.text}>
        <span id={labelId} className={styles.label}>
          {label}
        </span>
        {description ? (
          <span id={descriptionId} className={styles.description}>
            {description}
          </span>
        ) : null}
      </span>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
    </button>
  );
}
