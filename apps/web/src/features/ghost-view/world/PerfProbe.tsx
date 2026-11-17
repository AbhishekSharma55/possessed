// Dev-only. Samples fps and per-frame draw calls every 500 ms.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { publishPerfSample } from "../hooks/use-perf-sample";

const SAMPLE_MS = 500;

export function PerfProbe() {
  const gl = useThree((state) => state.gl);
  const frameWindow = useRef({ start: performance.now(), frames: 0 });

  // The composer renders several passes per frame. With autoReset off we count
  // the whole frame, then reset here (priority 0 runs before the composer's render).
  useEffect(() => {
    const previous = gl.info.autoReset;
    gl.info.autoReset = false;
    return () => {
      gl.info.autoReset = previous;
    };
  }, [gl]);

  useFrame(() => {
    const sample = frameWindow.current;
    sample.frames += 1;
    const now = performance.now();
    const elapsed = now - sample.start;
    if (elapsed >= SAMPLE_MS) {
      publishPerfSample({
        fps: Math.round((sample.frames * 1000) / elapsed),
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      });
      sample.start = now;
      sample.frames = 0;
    }
    gl.info.reset();
  });

  return null;
}
