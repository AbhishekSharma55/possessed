import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Text.module.css";

export type TextTone = "default" | "muted";
export type TextSize = "sm" | "md" | "lg";

type TextProps = {
  children: ReactNode;
  as?: "p" | "span" | "div";
  tone?: TextTone;
  /** `sm` is for captions and hints only, never body text. */
  size?: TextSize;
  className?: string;
  id?: string;
};

export function Text({
  children,
  as: Tag = "p",
  tone = "default",
  size = "md",
  className,
  id,
}: TextProps) {
  return (
    <Tag id={id} className={cx(styles.text, styles[tone], styles[size], className)}>
      {children}
    </Tag>
  );
}
