import { IconBase, type IconProps } from "./Icon";

/** Speaker with sound waves: sound is on. */
export function UnmuteIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6" />
      <path d="M18.5 6.5a7.5 7.5 0 0 1 0 11" />
    </IconBase>
  );
}
