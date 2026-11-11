import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";
import styles from "./Card.module.css";

export type CardVariant = "evidence" | "assumption" | "character";

export type CardProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  /** `evidence`: found-document feel. `assumption`: handwritten ghost text. `character`: hover card. */
  variant: CardVariant;
  title?: ReactNode;
  /** Small line above the title, for example the character who holds an assumption. */
  meta?: ReactNode;
  /** Assumption state: truth colour plus a crack once exposed. */
  exposed?: boolean;
  /** Selected for a challenge (non-drag flow). */
  selected?: boolean;
  /** Shown under the body, for example a hint after a challenge. */
  footer?: ReactNode;
  disabled?: boolean;
};

/**
 * A card. With `onClick` it renders as a button (keyboard and screen-reader friendly);
 * without it, as a plain article.
 */
export function Card({
  variant,
  title,
  meta,
  exposed = false,
  selected = false,
  footer,
  disabled = false,
  className,
  children,
  onClick,
  ...rest
}: CardProps) {
  const classes = cx(
    styles.card,
    styles[variant],
    exposed && styles.exposed,
    selected && styles.selected,
    onClick !== undefined && styles.interactive,
    className,
  );
  const content = (
    <>
      {meta !== undefined && <span className={styles.meta}>{meta}</span>}
      {title !== undefined && <span className={styles.title}>{title}</span>}
      {children !== undefined && <span className={styles.body}>{children}</span>}
      {footer !== undefined && <span className={styles.footer}>{footer}</span>}
    </>
  );

  if (onClick !== undefined) {
    return (
      <button
        type="button"
        className={classes}
        onClick={onClick}
        aria-pressed={selected}
        disabled={disabled}
        {...rest}
      >
        {content}
      </button>
    );
  }
  return (
    <article className={classes} {...rest}>
      {content}
    </article>
  );
}
