import type { ReactNode } from "react";
import styles from "./Kbd.module.css";

type KbdProps = {
  children: ReactNode;
};

/** A keyboard key hint, e.g. <Kbd>Esc</Kbd>. */
export function Kbd({ children }: KbdProps) {
  return <kbd className={styles.kbd}>{children}</kbd>;
}
