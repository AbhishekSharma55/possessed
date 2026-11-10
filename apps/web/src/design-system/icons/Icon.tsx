import type { ReactNode } from "react";

export type IconProps = {
  /**
   * Accessible name. Leave empty when the icon sits inside a labelled control
   * (e.g. <IconButton label="…">); the icon is then hidden from screen readers.
   */
  title?: string;
};

type IconBaseProps = IconProps & {
  children: ReactNode;
};

/** Shared 24 px, 1.5 px stroke, `currentColor` frame for every icon. */
export function IconBase({ title, children }: IconBaseProps) {
  const labelled = Boolean(title);
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      aria-hidden={labelled ? undefined : true}
      role={labelled ? "img" : undefined}
    >
      {labelled ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}
