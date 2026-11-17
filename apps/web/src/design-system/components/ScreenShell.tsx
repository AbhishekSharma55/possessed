import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./ScreenShell.module.css";

type ScreenShellProps = {
  children: ReactNode;
  /** Accessible name of the screen's main landmark. */
  label: string;
  /** `solid` hides the 3D canvas; `translucent` lets it show through dimmed. */
  backdrop?: "solid" | "translucent";
  /** Vertical placement of the content column. */
  align?: "start" | "center";
  width?: "narrow" | "wide";
};

/**
 * Full-screen wrapper on `--z-screen`. Every screen registered in
 * `app/screens.ts` that covers the canvas is wrapped in one (AGENTS.md §4.2).
 */
export function ScreenShell({
  children,
  label,
  backdrop = "solid",
  align = "start",
  width = "wide",
}: ScreenShellProps) {
  return (
    <main aria-label={label} className={cx(styles.shell, styles[backdrop], styles[align])}>
      <div className={cx(styles.content, styles[width])}>{children}</div>
    </main>
  );
}
