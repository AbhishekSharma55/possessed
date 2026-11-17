import { cloneElement, useId, useState, type KeyboardEvent, type ReactElement } from "react";
import styles from "./Tooltip.module.css";

type TooltipProps = {
  content: string;
  /** A single focusable element, e.g. an <IconButton>. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  placement?: "top" | "bottom";
};

/**
 * Shows `content` on hover and keyboard focus, linked with `aria-describedby`.
 * Esc hides it while the trigger has focus (WCAG 1.4.13).
 */
export function Tooltip({ content, children, placement = "top" }: TooltipProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  function hideOnEscape(event: KeyboardEvent<HTMLSpanElement>) {
    if (event.key === "Escape" && visible) setVisible(false);
  }

  return (
    <span
      className={styles.wrapper}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onKeyDown={hideOnEscape}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span
        id={id}
        role="tooltip"
        className={styles.tooltip}
        data-placement={placement}
        data-visible={visible}
      >
        {content}
      </span>
    </span>
  );
}
