import { cx } from "./cx";
import styles from "./Reticle.module.css";

type ReticleProps = {
  /** Brightens when something can be acted on at the centre of the view. */
  active?: boolean;
};

/**
 * A small mark at the exact centre of the screen, where the camera looks. DOM, not 3D, so it
 * costs no draw call. Decorative: the action it points at is always announced in the HUD.
 */
export function Reticle({ active = false }: ReticleProps) {
  return <div className={cx(styles.reticle, active && styles.active)} aria-hidden="true" />;
}
