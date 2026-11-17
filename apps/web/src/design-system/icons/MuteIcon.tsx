import { IconBase, type IconProps } from "./Icon";

/** Speaker with a cross: sound is off. */
export function MuteIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M16.5 9.5l5 5M21.5 9.5l-5 5" />
    </IconBase>
  );
}
