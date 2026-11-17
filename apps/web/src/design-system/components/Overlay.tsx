import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "../icons";
import { duration } from "../motion";
import { cx } from "./cx";
import { getFocusable } from "./focusable";
import { Heading } from "./Heading";
import { IconButton } from "./IconButton";
import styles from "./Overlay.module.css";

type OverlayProps = {
  open: boolean;
  /** Called by the close button. Esc is bound globally in `app/`, not here. */
  onClose: () => void;
  /** Visible heading, also the dialog's accessible name. */
  title: string;
  children: ReactNode;
  /** Accessible name for the close button. */
  closeLabel?: string;
  /** Element to focus when the overlay opens. Defaults to the first focusable. */
  initialFocusRef?: RefObject<HTMLElement>;
  size?: "md" | "fullscreen";
};

/**
 * Modal layer on `--z-overlay`. Traps focus while open and restores focus to the
 * previously focused element on close. Enter/exit are a short fade + slide; in
 * calm mode the slide distance is 0, so it is a pure fade.
 */
export function Overlay({
  open,
  onClose,
  title,
  children,
  closeLabel = "Close",
  initialFocusRef,
  size = "md",
}: OverlayProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [rendered, setRendered] = useState(open);

  // Keep the overlay mounted for the exit fade.
  useEffect(() => {
    if (open) {
      setRendered(true);
      return undefined;
    }
    const timer = window.setTimeout(() => setRendered(false), duration.ui);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Initial focus on open, focus restore on close. This must be a passive effect:
  // React restores focus to the previously focused node at the end of a commit,
  // which would undo a restore done in a layout-effect cleanup.
  useEffect(() => {
    if (!open) return undefined;
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    if (dialog) {
      const target = initialFocusRef?.current ?? getFocusable(dialog)[0] ?? dialog;
      target.focus();
    }
    return () => {
      returnFocusRef.current?.focus();
      returnFocusRef.current = null;
    };
  }, [open, initialFocusRef]);

  function trapTab(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab" || !dialogRef.current) return;
    const focusable = getFocusable(dialogRef.current);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) {
      event.preventDefault();
      return;
    }
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  // `open` renders immediately (so initial focus can land in this commit);
  // `rendered` keeps the dialog mounted during the exit fade.
  if (!open && !rendered) return null;

  return createPortal(
    <div className={styles.backdrop} data-state={open ? "open" : "closed"}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx(styles.dialog, size === "fullscreen" && styles.fullscreen)}
        onKeyDown={trapTab}
      >
        <header className={styles.header}>
          <Heading level={2} id={titleId}>
            {title}
          </Heading>
          <IconButton label={closeLabel} icon={<CloseIcon />} onClick={onClose} />
        </header>
        <div className={styles.body}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}
