import { IconBase, type IconProps } from "./Icon";

/** Closed book: the Grimoire. */
export function BookIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v14.5H7.5A2.5 2.5 0 0 0 5 20z" />
      <path d="M5 20a1 1 0 0 0 1 1h13v-3.5" />
      <path d="M12 7.5v5M9.5 10h5" />
    </IconBase>
  );
}
