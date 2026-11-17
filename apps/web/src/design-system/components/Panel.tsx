import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Panel.module.css";

type PanelProps = Omit<HTMLAttributes<HTMLElement>, "className" | "style"> & {
  children: ReactNode;
  as?: "div" | "section" | "aside";
  padding?: "sm" | "md" | "lg";
  className?: string;
};

/**
 * Translucent, blurred surface. Any text over the 3D canvas sits on a Panel
 * (readable-first rule, AGENTS.md §4.2).
 */
export function Panel({
  children,
  as: Tag = "div",
  padding = "md",
  className,
  ...rest
}: PanelProps) {
  return (
    <Tag className={cx(styles.panel, styles[padding], className)} {...rest}>
      {children}
    </Tag>
  );
}
