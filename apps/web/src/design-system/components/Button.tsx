import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Button.module.css";

/** The only allowed variants (AGENTS.md §4.2). One `primary` per screen. */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
/** `lg` is for the title screen only. */
export type ButtonSize = "md" | "lg";

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style"> & {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { children, variant = "secondary", size = "md", type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(styles.button, styles[variant], styles[size])}
      {...rest}
    >
      {children}
    </button>
  );
});
