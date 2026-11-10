import { IconBase, type IconProps } from "./Icon";

/** Question mark in a circle: help. */
export function HelpIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.75 9.5a2.25 2.25 0 1 1 3.2 2.04c-.57.27-.95.83-.95 1.46v.5" />
      <path d="M12 16.75h.01" />
    </IconBase>
  );
}
