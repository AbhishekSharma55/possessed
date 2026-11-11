// The ONE <Canvas> (AGENTS.md §6). Mounted by App; features add 3D children through it.
import { Canvas } from "@react-three/fiber";
import type { ReactNode } from "react";
import { EffectsBudgetProvider } from "./EffectsBudget";
import { palette } from "./materials";
import styles from "./SceneCanvas.module.css";

export type SceneCanvasProps = {
  /** 0..1. How strongly the room is lit; ghost view is dim, the curse lifting brightens it. */
  warmth?: number;
  children: ReactNode;
};

export function SceneCanvas({ warmth = 0.35, children }: SceneCanvasProps) {
  return (
    <div className={styles.canvas} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 4.5, 7.5], fov: 50, near: 0.05, far: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[palette.void]} />
        <fog attach="fog" args={[palette.void, 8, 22]} />
        <ambientLight intensity={0.25 + warmth * 0.6} color={palette.bone} />
        <hemisphereLight args={[palette.mist, palette.void, 0.25 + warmth * 0.4]} />
        <pointLight position={[0, 2.6, 0]} intensity={2 + warmth * 6} distance={12} color={palette.candle} />
        <directionalLight position={[3, 6, 4]} intensity={0.3 + warmth * 0.8} color={palette.truth} />
        <EffectsBudgetProvider>{children}</EffectsBudgetProvider>
      </Canvas>
    </div>
  );
}
