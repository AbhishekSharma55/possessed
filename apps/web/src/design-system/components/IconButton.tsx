import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx";
import styles from "./IconButton.module.css";

type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "style" | "children" | "aria-label"
> & {
  /** Required accessible name, e.g. "Mute sound". Becomes `aria-label`. */
  label: string;
  /** An icon from `design-system/icons`. */
  icon: ReactNode;
  variant?: "ghost" | "secondary";
  /** For toggles like mute: sets `aria-pressed`. */
  pressed?: boolean;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, variant = "ghost", pressed, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      className={cx(styles.iconButton, styles[variant])}
      {...rest}
    >
      {icon}
    </button>
  );
});
