// The single owner of the camera (design.md: GhostCamera, PossessionCamera, PossessionTransition).
//
// - ghost view: a limited orbit (no pan, clamped distance and angles) around the room.
// - possessed: inside the character's eyes, from PerceptionLayers.viewpoint.
// - transition: plays the dive / leave (or the calm crossfade) and swaps state at the peak.
// - curse-lifted: frames the object of the current true-timeline step.
//
// Reads PerceptionLayers and public layout only (leak rule).
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Vector3 } from "three";
import { characterViewpoint } from "@/engine/perception";
import { ghostCameraPose, ghostOrbit } from "@/features/ghost-view";
import { selectMode, selectPerception, selectScene, selectTransition } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { useCalmMode } from "@/world/core";
import { eyePose, lerp3, railPose, transitionPose, type CameraPose } from "../camera-poses";
import {
  distortionStrength,
  transitionPlan,
  veilOpacity,
  type TransitionKind,
} from "../transition-timeline";
import { setVeilOpacity } from "../veil";
import { setDistortion } from "./distortion-effect";

type Run = {
  kind: TransitionKind;
  targetId: string | null;
  from: CameraPose;
  to: CameraPose;
  startMs: number;
  calm: boolean;
  peaked: boolean;
};

/** Seconds for the rail camera to close most of the gap to its next shot. */
const RAIL_SMOOTHING = 2.2;

export function CameraDirector() {
  const camera = useThree((state) => state.camera);
  const scene = useGameStore(selectScene);
  const mode = useGameStore(selectMode);
  const perception = useGameStore(selectPerception);
  const transition = useGameStore(selectTransition);
  const calm = useCalmMode();

  const ghost = useMemo(
    () => (scene ? ghostCameraPose(scene.setting.roomTemplate) : null),
    [scene],
  );
  const orbit = useMemo(() => (scene ? ghostOrbit(scene.setting.roomTemplate) : null), [scene]);
  const run = useRef<Run | null>(null);
  // Curse-lifted replay: the last framed step, and the calm-mode cut in progress.
  const railStep = useRef<number | null>(null);
  const railCut = useRef<{ startMs: number; shot: CameraPose } | null>(null);
  const look = useRef(new Vector3());
  const lookTarget = useMemo(() => new Vector3(), []);

  /** Where the camera is and what it looks at, right now. */
  const currentPose = (): CameraPose => ({
    position: [camera.position.x, camera.position.y, camera.position.z],
    lookAt: [look.current.x, look.current.y, look.current.z],
  });

  const apply = (pose: CameraPose) => {
    camera.position.set(...pose.position);
    look.current.set(...pose.lookAt);
    camera.lookAt(look.current);
  };

  // A new scene starts in ghost view at the default orbit pose, with no transition.
  useLayoutEffect(() => {
    run.current = null;
    setVeilOpacity(0);
    if (ghost) apply(ghost);
    useGameStore.getState().finishTransition();
    // `apply` only touches refs and the camera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ghost]);

  useFrame((_, delta) => {
    const state = useGameStore.getState();
    const now = performance.now();

    // Start a run when the store asks for a transition.
    if (state.transition && run.current === null && state.scene && ghost) {
      const kind = state.transition.kind;
      const to =
        kind === "dive"
          ? eyePose(characterViewpoint(state.scene, state.transition.targetId))
          : ghost;
      run.current = {
        kind,
        targetId: state.transition.targetId,
        from: currentPose(),
        to,
        startMs: now,
        calm,
        peaked: false,
      };
    }

    const active = run.current;
    if (active) {
      const elapsed = now - active.startMs;
      const plan = transitionPlan(active.kind, active.calm);
      apply(transitionPose(active.kind, active.from, active.to, elapsed, active.calm));
      setVeilOpacity(veilOpacity(active.kind, active.calm, elapsed));
      setDistortion(distortionStrength(active.kind, active.calm, elapsed));
      if (!active.peaked && elapsed >= plan.peakMs) {
        active.peaked = true;
        if (active.kind === "dive" && active.targetId) state.requestPossession(active.targetId);
        else state.leaveBody();
      }
      if (elapsed >= plan.durationMs) {
        apply(active.to);
        setVeilOpacity(0);
        setDistortion(0);
        run.current = null;
        state.finishTransition();
      }
      return;
    }

    // No transition is playing, so the veil must be clear unless a calm-mode rail cut is still
    // fading in the replay. A cut that is cut short (Skip, the replay ending mid-fade, a dev
    // reload) would otherwise leave every later screen dimmed.
    if (railCut.current && (state.mode !== "curse-lifted" || state.timelineStep === null)) {
      railCut.current = null;
    }
    if (state.mode !== "curse-lifted") railStep.current = null;
    if (!railCut.current) setVeilOpacity(0);

    // Steady states. Ghost view is handled by <OrbitControls> below.
    const layers = selectPerception(state);
    if (state.mode === "possessed" && layers) {
      apply(eyePose(layers.viewpoint));
      return;
    }
    if (state.mode === "curse-lifted" && state.scene && state.timelineStep !== null) {
      const shot = railPose(state.scene, state.timelineStep);
      if (!shot) return;
      if (calm) {
        // Calm mode: no camera moves. Each new shot is a cut hidden by a 0.6 s fade.
        if (railStep.current !== state.timelineStep) {
          railStep.current = state.timelineStep;
          railCut.current = { startMs: now, shot };
        }
        const cut = railCut.current;
        if (cut) {
          const elapsed = now - cut.startMs;
          const plan = transitionPlan("dive", true);
          setVeilOpacity(veilOpacity("dive", true, elapsed));
          if (elapsed >= plan.peakMs) apply(cut.shot);
          if (elapsed >= plan.durationMs) {
            setVeilOpacity(0);
            railCut.current = null;
          }
        }
        return;
      }
      railStep.current = state.timelineStep;
      // Frame-rate independent smoothing towards the next shot.
      const t = 1 - Math.exp(-RAIL_SMOOTHING * Math.min(delta, 0.1));
      const current = currentPose();
      apply({
        position: lerp3(current.position, shot.position, t),
        lookAt: lerp3(current.lookAt, shot.lookAt, t),
      });
    }
  });

  // Orbit only in settled ghost view. Unmounted otherwise, so it can never fight the director.
  if (mode !== "ghost" || transition !== null || perception !== null || !ghost || !orbit) return null;
  lookTarget.set(...ghost.lookAt);
  return (
    <OrbitControls
      makeDefault
      target={lookTarget}
      enablePan={false}
      enableDamping={!calm}
      dampingFactor={0.08}
      rotateSpeed={0.5}
      zoomSpeed={0.6}
      // Limits keep the camera inside the room (ghost-view's ghostOrbit).
      minDistance={orbit.minDistance}
      maxDistance={orbit.maxDistance}
      minPolarAngle={orbit.minPolarAngle}
      maxPolarAngle={orbit.maxPolarAngle}
      minAzimuthAngle={orbit.minAzimuthAngle}
      maxAzimuthAngle={orbit.maxAzimuthAngle}
      onChange={(event) => {
        // Keep the director's idea of "what the camera looks at" in sync with the orbit.
        const controls = event?.target as { target?: Vector3 } | undefined;
        if (controls?.target) look.current.copy(controls.target);
      }}
    />
  );
}
