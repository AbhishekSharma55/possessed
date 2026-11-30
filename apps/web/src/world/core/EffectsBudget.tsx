import {
  Bloom,
  EffectComposer,
  Noise,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { FXAAEffect, ToneMappingMode } from "postprocessing";
import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  allocateEffectSlots,
  MAX_ACTIVE_EFFECTS,
  type EffectPriority,
  type EffectSlotRequest,
} from "./effects-budget";
import { useQualityTier } from "./quality";
import { useCalmMode } from "./use-calm-mode";

type EffectRequest = EffectSlotRequest & { element: ReactElement };

type EffectsApi = {
  register: (id: string, priority: EffectPriority, element: ReactElement) => void;
  unregister: (id: string) => void;
};

export type EffectsBudgetStatus = {
  /** Every registered effect id, in registration order. */
  registered: string[];
  /** Ids that currently have a slot, in render order. */
  active: string[];
};

// Split contexts: effect owners only use the stable API, so they never
// re-render when another effect registers.
const ApiContext = createContext<EffectsApi | null>(null);
const RequestsContext = createContext<readonly EffectRequest[]>([]);

type EffectsBudgetProviderProps = {
  children: ReactNode;
};

/** Holds effect registrations. Mounted once by <SceneCanvas>. */
export function EffectsBudgetProvider({ children }: EffectsBudgetProviderProps) {
  const [requests, setRequests] = useState<readonly EffectRequest[]>([]);
  const nextOrder = useRef(0);

  const register = useCallback<EffectsApi["register"]>((id, priority, element) => {
    setRequests((current) => {
      const existing = current.find((request) => request.id === id);
      if (existing) {
        return current.map((request) =>
          request.id === id ? { ...request, priority, element } : request,
        );
      }
      nextOrder.current += 1;
      return [...current, { id, priority, element, order: nextOrder.current }];
    });
  }, []);

  const unregister = useCallback<EffectsApi["unregister"]>((id) => {
    setRequests((current) => current.filter((request) => request.id !== id));
  }, []);

  const api = useMemo(() => ({ register, unregister }), [register, unregister]);

  return (
    <ApiContext.Provider value={api}>
      <RequestsContext.Provider value={requests}>{children}</RequestsContext.Provider>
    </ApiContext.Provider>
  );
}

/**
 * Registers a postprocessing effect with the budget (AGENTS.md §6). Only the
 * top 4 by priority render; the rest wait for a free slot. Unregisters on
 * unmount. `id` must be unique; a second registration with the same id
 * replaces the first.
 *
 *   useEffectSlot("fog", "fog", <FogEffect density={…} />);
 */
export function useEffectSlot(id: string, priority: EffectPriority, element: ReactElement) {
  const api = useContext(ApiContext);
  if (!api) throw new Error("useEffectSlot must be used inside <SceneCanvas>.");
  const { register, unregister } = api;

  useLayoutEffect(() => {
    register(id, priority, element);
  }, [id, priority, element, register]);

  useLayoutEffect(() => () => unregister(id), [id, unregister]);
}

/** Which effects are registered and which are active. For dev readouts. */
export function useEffectsBudgetStatus(): EffectsBudgetStatus {
  const requests = useContext(RequestsContext);
  return useMemo(
    () => ({
      registered: requests.map((request) => request.id),
      active: allocateEffectSlots(requests, MAX_ACTIVE_EFFECTS).map((request) => request.id),
    }),
    [requests],
  );
}

/**
 * The single <EffectComposer> (rendered by <SceneCanvas> inside the canvas): the active
 * perception effects, then the always-on camera lens.
 */
export function EffectsBudget() {
  const requests = useContext(RequestsContext);
  const active = useMemo(() => allocateEffectSlots(requests, MAX_ACTIVE_EFFECTS), [requests]);
  const calm = useCalmMode();
  const tier = useQualityTier();

  // Minimal quality: no composer at all. Each full-screen pass costs as much as the scene
  // itself on a weak GPU. The renderer still tone-maps (ACES) straight to the screen; fog,
  // ghost text and the HUD carry the perception, only the colour grades and focus are lost.
  if (tier === 0) return null;

  return (
    // No MSAA: 4x cost too much on integrated GPUs at 125%+ scaling (Intel UHD 630, Nov 2026).
    // FXAA at the end smooths edges for a fraction of that cost.
    <EffectComposer multisampling={0}>
      <>
        {active.map((request) => (
          <Fragment key={request.id}>{request.element}</Fragment>
        ))}
        <CameraLens calm={calm} />
      </>
    </EffectComposer>
  );
}

/**
 * The "filmed with a camera" finish, always on and outside the 4-slot perception budget:
 * highlight bloom on flames, bulbs and windows, ACES filmic tone mapping, a soft lens
 * vignette, fine film grain and FXAA. Grain is the only moving part, so calm mode drops it.
 */
function CameraLens({ calm }: { calm: boolean }) {
  // FXAA, not SMAA: SMAA ships lookup images that cost ~58 KB gzipped of the JS budget.
  const fxaa = useMemo(() => new FXAAEffect(), []);
  useEffect(() => () => fxaa.dispose(), [fxaa]);
  // Adaptive quality: bloom runs at half resolution, gets cheaper on tier 1 and is dropped on
  // tier 0; grain only runs at full quality (and never in calm mode).
  const tier = useQualityTier();
  return (
    <>
      <Bloom
        mipmapBlur
        levels={tier === 2 ? 4 : 3}
        resolutionScale={0.5}
        luminanceThreshold={0.9}
        luminanceSmoothing={0.2}
        intensity={0.7}
        radius={0.7}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.32} darkness={0.5} />
      {calm || tier < 2 ? <></> : <Noise premultiply opacity={0.28} />}
      <primitive object={fxaa} />
    </>
  );
}
