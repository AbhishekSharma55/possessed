import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Toast.module.css";

type ToastProps = {
  children: ReactNode;
  tone?: "default" | "curse";
};

/**
 * A short status message on `--z-toast`, announced politely. Presentational
 * only: the caller decides when it mounts and unmounts.
 */
export function Toast({ children, tone = "default" }: ToastProps) {
  return (
    <div role="status" aria-live="polite" className={cx(styles.toast, styles[tone])}>
      {children}
    </div>
  );
}
