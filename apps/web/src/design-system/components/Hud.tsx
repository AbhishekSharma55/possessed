import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./Hud.module.css";

export type HudSlotName = "topLeft" | "topRight" | "bottomLeft" | "bottomCenter" | "bottomRight";

const SLOT_NAMES: readonly HudSlotName[] = ["topLeft", "topRight", "bottomLeft", "bottomCenter", "bottomRight"];

type HudRegistry = {
  elements: Partial<Record<HudSlotName, HTMLElement>>;
  register: (name: HudSlotName, element: HTMLElement | null) => void;
};

const HudContext = createContext<HudRegistry | null>(null);

/** Wrap the app once. <Hud /> renders the regions; <HudSlot /> places content into them. */
export function HudProvider({ children }: { children: ReactNode }) {
  const [elements, setElements] = useState<Partial<Record<HudSlotName, HTMLElement>>>({});
  const register = useCallback((name: HudSlotName, element: HTMLElement | null) => {
    setElements((current) => {
      if (element === null) {
        if (current[name] === undefined) return current;
        const next = { ...current };
        delete next[name];
        return next;
      }
      return current[name] === element ? current : { ...current, [name]: element };
    });
  }, []);
  const value = useMemo(() => ({ elements, register }), [elements, register]);
  return <HudContext.Provider value={value}>{children}</HudContext.Provider>;
}

/** The single HUD layout with named slots (AGENTS.md §4.4). Mounted once by App. */
export function Hud() {
  const registry = useContext(HudContext);
  if (registry === null) {
    throw new Error("<Hud /> must be inside <HudProvider>");
  }
  const { register } = registry;
  // Stable ref callbacks: a new function each render would unregister and re-register forever.
  const refs = useMemo(
    () =>
      Object.fromEntries(
        SLOT_NAMES.map((name) => [name, (el: HTMLElement | null) => register(name, el)]),
      ) as Record<HudSlotName, (el: HTMLElement | null) => void>,
    [register],
  );
  return (
    <div className={styles.hud}>
      {SLOT_NAMES.map((name) => (
        <div key={name} className={styles[name]} data-hud-slot={name} ref={refs[name]} />
      ))}
    </div>
  );
}

export type HudSlotProps = { name: HudSlotName; children: ReactNode };

/** Renders children into a named HUD region. Renders nothing if the HUD is not mounted. */
export function HudSlot({ name, children }: HudSlotProps) {
  const registry = useContext(HudContext);
  const target = registry?.elements[name];
  return target === undefined ? null : createPortal(children, target);
}
