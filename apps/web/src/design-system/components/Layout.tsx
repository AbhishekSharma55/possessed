import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";
import styles from "./Layout.module.css";

export type OverlayProps = HTMLAttributes<HTMLDivElement> & {
  /** Accessible name of the dialog. */
  label: string;
  /** Translucent lets the 3D world show through (Grimoire). */
  translucent?: boolean;
  children: ReactNode;
};

/** Every modal or fullscreen layer. Esc handling lives in app/ (global keys). */
export function Overlay({ label, translucent = false, className, children, ...rest }: OverlayProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className={cx(styles.overlay, translucent ? styles.translucent : styles.solid, className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export type ScreenShellProps = HTMLAttributes<HTMLElement> & {
  /** Accessible name of the screen region. */
  label: string;
  width?: "narrow" | "content" | "wide";
  align?: "center" | "start";
  children: ReactNode;
};

/** Wraps every full screen: a centred, scrollable column on top of the canvas. */
export function ScreenShell({
  label,
  width = "content",
  align = "center",
  className,
  children,
  ...rest
}: ScreenShellProps) {
  return (
    <main aria-label={label} className={cx(styles.shell, styles[align], className)} {...rest}>
      <div className={cx(styles.column, styles[width])}>{children}</div>
    </main>
  );
}

export type StackProps = HTMLAttributes<HTMLDivElement> & {
  gap?: 2 | 3 | 4 | 6 | 8;
  direction?: "column" | "row";
  wrap?: boolean;
};

/** Spacing helper so features never write their own gap values. */
export function Stack({ gap = 4, direction = "column", wrap = false, className, ...rest }: StackProps) {
  return (
    <div
      className={cx(styles.stack, styles[`gap${gap}`], direction === "row" && styles.row, wrap && styles.wrap, className)}
      {...rest}
    />
  );
}
