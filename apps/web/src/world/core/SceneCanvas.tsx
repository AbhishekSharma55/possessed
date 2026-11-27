import { Canvas } from "@react-three/fiber";
import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { EffectsBudget, EffectsBudgetProvider } from "./EffectsBudget";
import { palette } from "./materials";
import styles from "./SceneCanvas.module.css";

type Register = (id: string, node: ReactNode) => void;
type Unregister = (id: string) => void;

// Two contexts: the stable register API (used by every <SceneContent>) and the
// changing content list (used only by the canvas). Screens therefore never
// re-render when 3D content changes.
const RegisterContext = createContext<{ register: Register; unregister: Unregister } | null>(null);
const ContentContext = createContext<ReadonlyArray<readonly [string, ReactNode]>>([]);

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

type SceneCanvasProps = {
  /** The DOM app (screens). 3D content reaches the canvas via <SceneContent>. */
  children: ReactNode;
  /** Shown instead of the canvas when WebGL is unavailable. */
  fallback?: ReactNode;
};

/**
 * The ONE <Canvas> in the app (AGENTS.md §6), mounted by `App.tsx` on
 * `--z-canvas`. Features add 3D with <SceneContent>, never their own <Canvas>.
 */
export function SceneCanvas({ children, fallback = null }: SceneCanvasProps) {
  const [content, setContent] = useState<ReadonlyArray<readonly [string, ReactNode]>>([]);
  const [webgl] = useState(hasWebGL);

  const register = useCallback<Register>((id, node) => {
    setContent((current) => {
      const index = current.findIndex(([key]) => key === id);
      if (index === -1) return [...current, [id, node] as const];
      const next = current.slice();
      next[index] = [id, node] as const;
      return next;
    });
  }, []);

  const unregister = useCallback<Unregister>((id) => {
    setContent((current) => current.filter(([key]) => key !== id));
  }, []);

  const api = useMemo(() => ({ register, unregister }), [register, unregister]);

  return (
    <RegisterContext.Provider value={api}>
      <ContentContext.Provider value={content}>
        <EffectsBudgetProvider>
          <div className={styles.canvas} data-testid="scene-canvas">
            {webgl ? <WorldCanvas /> : fallback}
          </div>
          {children}
        </EffectsBudgetProvider>
      </ContentContext.Provider>
    </RegisterContext.Provider>
  );
}

function WorldCanvas() {
  const content = useContext(ContentContext);
  return (
    <Canvas
      // One soft-edged (PCF) shadow map from each room's sun or moon light.
      shadows="percentage"
      dpr={[1, 1.5]}
      // 60° vertical: a wide interior lens, so a room seen from inside fits the frame.
      camera={{ position: [0, 1.6, 6], fov: 60, near: 0.05, far: 100 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      // The canvas is decorative for assistive tech; every interaction has a
      // DOM/keyboard path (AGENTS.md §10).
      aria-hidden="true"
    >
      <color attach="background" args={[palette.void]} />
      {content.map(([id, node]) => (
        <Fragment key={id}>{node}</Fragment>
      ))}
      <EffectsBudget />
    </Canvas>
  );
}

type SceneContentProps = {
  /** R3F elements (meshes, lights, effects) to render inside the shared canvas. */
  children: ReactNode;
};

/**
 * Renders 3D children into the shared <SceneCanvas> from anywhere in the DOM
 * tree (e.g. a screen component). Unmounting removes them.
 */
export function SceneContent({ children }: SceneContentProps) {
  const api = useContext(RegisterContext);
  if (!api) throw new Error("<SceneContent> must be rendered inside <SceneCanvas>.");
  const id = useId();
  const { register, unregister } = api;

  useLayoutEffect(() => {
    register(id, children);
  }, [id, children, register]);

  useLayoutEffect(() => () => unregister(id), [id, unregister]);

  return null;
}
