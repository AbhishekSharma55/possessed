import { EffectComposer } from "@react-three/postprocessing";
import {
  createContext,
  Fragment,
  useCallback,
  useContext,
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
 * The single <EffectComposer> (rendered by <SceneCanvas> inside the canvas).
 * With no active effects it renders nothing, so no extra pass runs.
 */
export function EffectsBudget() {
  const requests = useContext(RequestsContext);
  const active = useMemo(() => allocateEffectSlots(requests, MAX_ACTIVE_EFFECTS), [requests]);

  if (active.length === 0) return null;

  return (
    // No MSAA: 4x cost too much on integrated GPUs at 125%+ scaling (Intel UHD 630, Nov 2026).
    <EffectComposer multisampling={0}>
      {active.map((request) => (
        <Fragment key={request.id}>{request.element}</Fragment>
      ))}
    </EffectComposer>
  );
}
