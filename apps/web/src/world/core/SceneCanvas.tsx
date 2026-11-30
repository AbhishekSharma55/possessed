import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { EffectsBudget, EffectsBudgetProvider } from "./EffectsBudget";
import { palette } from "./materials";
import {
  belowBudget,
  consumeShadowRefresh,
  getQualityTier,
  lowerQuality,
  QUALITY_FLOOR_FPS,
  QUALITY_SETTLE_MS,
  QUALITY_WINDOW_MS,
  refreshShadows,
  setQualityTier,
  TIER_DPR,
  useQualityTier,
} from "./quality";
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
  // Any change to the 3D content (a scene load, a feature mounting) redraws the static shadows.
  useEffect(() => refreshShadows(), [content]);
  return (
    <Canvas
      // One soft-edged (PCF) shadow map from each room's sun or moon light, drawn only when
      // the frozen scene changes (see QualityGovernor), not every frame.
      shadows="percentage"
      dpr={Math.min(TIER_DPR[2], typeof window === "undefined" ? 1 : window.devicePixelRatio || 1)}
      onCreated={({ gl, scene, camera }) => {
        gl.shadowMap.autoUpdate = false;
        refreshShadows();
        // Dev only: a handle for profiling from the browser console (never in production).
        if (import.meta.env.DEV) {
          (window as unknown as { __possessed?: unknown }).__possessed = {
            gl,
            scene,
            camera,
            setQualityTier,
          };
        }
      }}
      // 60° vertical: a wide interior lens, so a room seen from inside fits the frame.
      camera={{ position: [0, 1.6, 6], fov: 60, near: 0.05, far: 100 }}
      // No canvas MSAA: the scene renders into the composer's own target and FXAA smooths the
      // edges, so a 4× multisampled default framebuffer would only cost GPU memory bandwidth.
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
      // The canvas is decorative for assistive tech; every interaction has a
      // DOM/keyboard path (AGENTS.md §10).
      aria-hidden="true"
    >
      <color attach="background" args={[palette.void]} />
      {content.map(([id, node]) => (
        <Fragment key={id}>{node}</Fragment>
      ))}
      <QualityGovernor />
      <EffectsBudget />
    </Canvas>
  );
}

/**
 * Watches the frame rate and lowers the quality tier when the GPU cannot keep up; applies
 * the tier's resolution; redraws the static shadow map when asked. Renders nothing.
 */
function QualityGovernor() {
  const gl = useThree((state) => state.gl);
  const setDpr = useThree((state) => state.setDpr);
  const tier = useQualityTier();
  const sample = useRef({ start: performance.now(), windowStart: 0, frames: 0 });

  useEffect(() => {
    setDpr(Math.min(TIER_DPR[tier], window.devicePixelRatio || 1));
    sample.current = { start: performance.now(), windowStart: 0, frames: 0 };
    refreshShadows();
  }, [tier, setDpr]);

  useFrame(() => {
    if (consumeShadowRefresh()) gl.shadowMap.needsUpdate = true;
    const s = sample.current;
    const now = performance.now();
    if (getQualityTier() === 0 || now - s.start < QUALITY_SETTLE_MS) return;
    // A hidden tab pauses rendering; restart the window rather than count it as slow.
    if (document.hidden) {
      s.windowStart = 0;
      return;
    }
    if (s.windowStart === 0) {
      s.windowStart = now;
      s.frames = 0;
      return;
    }
    s.frames += 1;
    const elapsed = now - s.windowStart;
    if (elapsed < QUALITY_WINDOW_MS) return;
    // Far below budget (a weak GPU, or one shared with a video call): skip straight to minimal.
    if (belowBudget(s.frames, elapsed, QUALITY_FLOOR_FPS)) setQualityTier(0);
    else if (belowBudget(s.frames, elapsed)) lowerQuality();
    s.windowStart = now;
    s.frames = 0;
  });

  return null;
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
