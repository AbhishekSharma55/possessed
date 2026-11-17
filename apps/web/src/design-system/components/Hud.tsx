import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./Hud.module.css";

/** The only HUD slots (AGENTS.md §4.4). Features never position themselves freely. */
export const HUD_SLOTS = [
  "topLeft",
  "topRight",
  "bottomLeft",
  "bottomCenter",
  "bottomRight",
] as const;

export type HudSlotName = (typeof HUD_SLOTS)[number];

type HudRegions = Partial<Record<HudSlotName, HTMLElement>>;

type HudContextValue = {
  regions: HudRegions;
  registerRegion: (name: HudSlotName, element: HTMLElement | null) => void;
};

const HudContext = createContext<HudContextValue | null>(null);

type HudProviderProps = {
  children: ReactNode;
};

/** Wraps the app once (in `App.tsx`) so screens and `<Hud>` share slot targets. */
export function HudProvider({ children }: HudProviderProps) {
  const [regions, setRegions] = useState<HudRegions>({});

  const registerRegion = useCallback((name: HudSlotName, element: HTMLElement | null) => {
    setRegions((current) => {
      if ((current[name] ?? null) === element) return current;
      const next = { ...current };
      if (element) next[name] = element;
      else delete next[name];
      return next;
    });
  }, []);

  const value = useMemo(() => ({ regions, registerRegion }), [regions, registerRegion]);

  return <HudContext.Provider value={value}>{children}</HudContext.Provider>;
}

function useHudContext(component: string): HudContextValue {
  const context = useContext(HudContext);
  if (!context) throw new Error(`<${component}> must be rendered inside <HudProvider>.`);
  return context;
}

/**
 * The single HUD layer on `--z-hud`, mounted once by `App.tsx`. It is
 * transparent to pointer events except for the content placed in its slots.
 */
export function Hud() {
  const { registerRegion } = useHudContext("Hud");
  // Stable callback refs: an inline ref would re-register on every render and loop.
  const refs = useMemo(
    () =>
      Object.fromEntries(
        HUD_SLOTS.map((name) => [
          name,
          (element: HTMLDivElement | null) => registerRegion(name, element),
        ]),
      ) as Record<HudSlotName, (element: HTMLDivElement | null) => void>,
    [registerRegion],
  );

  return (
    <div className={styles.hud} data-testid="hud">
      {HUD_SLOTS.map((name) => (
        <div
          key={name}
          ref={refs[name]}
          className={`${styles.region} ${styles[name] ?? ""}`}
          data-hud-slot={name}
        />
      ))}
    </div>
  );
}

type HudSlotProps = {
  name: HudSlotName;
  children: ReactNode;
};

/** Renders `children` into a named HUD slot: <HudSlot name="bottomRight">…</HudSlot>. */
export function HudSlot({ name, children }: HudSlotProps) {
  const { regions } = useHudContext("HudSlot");
  const target = regions[name];
  return target ? createPortal(children, target) : null;
}
