import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Heading.module.css";

export type HeadingLevel = 1 | 2 | 3 | 4;

type HeadingProps = {
  level: HeadingLevel;
  children: ReactNode;
  /**
   * `title` uses Cinzel Decorative. Only for the title screen and scene names
   * (AGENTS.md §4.1). Everything else uses the default UI font.
   */
  variant?: "default" | "title";
  id?: string;
  className?: string;
};

export function Heading({ level, children, variant = "default", id, className }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      id={id}
      className={cx(styles.heading, styles[`level${level}`], styles[variant], className)}
    >
      {children}
    </Tag>
  );
}
