import type { HTMLAttributes } from "react";
import { cx } from "../cx";
import styles from "./Panel.module.css";

export type PanelProps = HTMLAttributes<HTMLDivElement> & {
  /** `compact` uses less padding, for HUD lines. */
  density?: "comfortable" | "compact";
};

/** Any boxed surface. Text over the 3D canvas always sits on a Panel. */
export function Panel({ density = "comfortable", className, ...rest }: PanelProps) {
  return <div className={cx(styles.panel, density === "compact" && styles.compact, className)} {...rest} />;
}
