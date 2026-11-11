import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";
import styles from "./Typography.module.css";

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  level?: 1 | 2 | 3;
  /** Title font (Cinzel Decorative). Title screen and scene names only. */
  display?: boolean;
  children: ReactNode;
};

export function Heading({ level = 2, display = false, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag className={cx(styles.heading, styles[`h${level}`], display && styles.display, className)} {...rest} />;
}

export type TextProps = HTMLAttributes<HTMLParagraphElement> & {
  tone?: "default" | "muted" | "accent";
  /** `sm` is for captions and hints only, never body text. */
  size?: "sm" | "md" | "lg";
  /** Renders a span instead of a paragraph. */
  inline?: boolean;
};

export function Text({ tone = "default", size = "md", inline = false, className, ...rest }: TextProps) {
  const classes = cx(styles.text, styles[tone], styles[size], className);
  return inline ? <span className={classes} {...rest} /> : <p className={classes} {...rest} />;
}

export function Kbd({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <kbd className={cx(styles.kbd, className)} {...rest} />;
}

/** Hidden visually, still read by screen readers. */
export function VisuallyHidden({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx(styles.visuallyHidden, className)} {...rest} />;
}
