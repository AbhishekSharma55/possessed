import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Card.module.css";

/** The only allowed variants (AGENTS.md §4.2). */
export type CardVariant = "evidence" | "assumption" | "character";

type CardProps = {
  variant: CardVariant;
  title: string;
  children?: ReactNode;
  /** Assumption cards only: truth colour + crack once exposed. */
  exposed?: boolean;
  /** When set, the card renders as a button. */
  onClick?: () => void;
  className?: string;
};

export function Card({ variant, title, children, exposed = false, onClick, className }: CardProps) {
  const classes = cx(
    styles.card,
    styles[variant],
    exposed && variant === "assumption" && styles.exposed,
    onClick && styles.clickable,
    className,
  );

  const content = (
    <>
      <span className={styles.title}>{title}</span>
      {children ? <span className={styles.body}>{children}</span> : null}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        onClick={onClick}
        data-exposed={exposed || undefined}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={classes} data-exposed={exposed || undefined}>
      {content}
    </div>
  );
}
