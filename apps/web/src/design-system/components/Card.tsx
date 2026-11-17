import type { DragEvent, ReactNode } from "react";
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
  /** Small line above the title, e.g. "Maya believes". */
  meta?: string;
  /** Line under the body, e.g. a hint after a challenge. Announced politely. */
  footer?: ReactNode;
  /** Clickable cards only: picked for an action (sets `aria-pressed`). */
  selected?: boolean;
  /** Clickable cards only. */
  disabled?: boolean;
  /** Clickable cards only: lets the card be dragged (always pair with a click path). */
  draggable?: boolean;
  onDragStart?: (event: DragEvent<HTMLElement>) => void;
};

export function Card({
  variant,
  title,
  children,
  exposed = false,
  onClick,
  className,
  meta,
  footer,
  selected,
  disabled = false,
  draggable,
  onDragStart,
}: CardProps) {
  const classes = cx(
    styles.card,
    styles[variant],
    exposed && variant === "assumption" && styles.exposed,
    onClick && !disabled && styles.clickable,
    selected && styles.selected,
    className,
  );

  const content = (
    <>
      {meta ? <span className={styles.meta}>{meta}</span> : null}
      <span className={styles.title}>{title}</span>
      {children ? <span className={styles.body}>{children}</span> : null}
      {footer ? (
        <span className={styles.footer} aria-live="polite">
          {footer}
        </span>
      ) : null}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        onClick={onClick}
        disabled={disabled}
        aria-pressed={selected}
        draggable={draggable}
        onDragStart={onDragStart}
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
