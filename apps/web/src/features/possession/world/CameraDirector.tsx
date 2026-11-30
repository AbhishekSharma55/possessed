// The single owner of the camera (design.md: GhostCamera, PossessionCamera, PossessionTransition).
//
// - ghost view: the ghost drifts through the room (WASD / arrow keys move, drag turns). It stays
//   inside the room, never passes through figures or furniture, and highlights a person it
//   drifts up to (Enter possesses them). Issue #20, item 3.
// - possessed: inside the character's eyes, from PerceptionLayers.viewpoint. Drag or arrow keys
//   turn the head within a cone; the clue nearest the centre of the view becomes the gaze
//   target (only that one glows and can be inspected). Issue #20, item 1.
// - transition: plays the dive / leave (or the calm crossfade) and swaps state at the peak.
//   Leaving a body puts the ghost a step behind that character.
// - curse-lifted: frames the object of the current true-timeline step.
//
// Reads PerceptionLayers and public layout only (leak rule).
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Vector3 } from "three";
import { characterViewpoint } from "@/engine/perception";
import {
  approachTarget,
  beginDrag,
  behindCharacter,
  clearControls,
  consumeDrag,
  controlAxes,
  DRAG_TURN_PER_PX,
  endDrag,
  ghostObstacles,
  ghostPose,
  ghostStart,
  moveDrag,
  stepGhost,
  type GhostState,
} from "@/features/ghost-view";
import { inspectObject } from "@/features/inspect";
import { selectPerception, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { useCalmMode, type Vec3 } from "@/world/core";
import { eyePose, lerp3, railPose, transitionPose, type CameraPose } from "../camera-poses";
import {
  aimPoint,
  clampGaze,
  easeGazeBack,
  GAZE_DRAG_PER_PX,
  GAZE_KEY_SPEED,
  GAZE_RETURN_DELAY_S,
  gazeLimits,
  gazeLookAt,
  NO_OFFSET,
  pickGazeTarget,
  type GazeCandidate,
  type GazeLimits,
  type GazeOffset,
} from "../gaze";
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
  /** Leave only: where the ghost stands when the run ends. */
  ghostAfter: GhostState | null;
  startMs: number;
  calm: boolean;
  peaked: boolean;
};

/** Per-body look-around state, rebuilt when the possessed character changes. */
type Gaze = {
  characterId: string;
  offset: GazeOffset;
  limits: GazeLimits;
  candidates: GazeCandidate[];
  /** Seconds since the player last turned the head. */
  idle: number;
};

/** Seconds for the rail camera to close most of the gap to its next shot. */
const RAIL_SMOOTHING = 2.2;

export function CameraDirector() {
  const camera = useThree((state) => state.camera);
  const domElement = useThree((state) => state.gl.domElement);
  const scene = useGameStore(selectScene);
  const calm = useCalmMode();
  const calmRef = useRef(calm);
  calmRef.current = calm;

  const obstacles = useMemo(() => (scene ? ghostObstacles(scene) : []), [scene]);
  const ghost = useRef<GhostState | null>(null);
  const gaze = useRef<Gaze | null>(null);
  const run = useRef<Run | null>(null);
  // Curse-lifted replay: the last framed step, and the calm-mode cut in progress.
  const railStep = useRef<number | null>(null);
  const railCut = useRef<{ startMs: number; shot: CameraPose } | null>(null);
  const look = useRef(new Vector3());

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

  // A new scene starts in ghost view at the starting drift position, with no transition.
  useLayoutEffect(() => {
    run.current = null;
    gaze.current = null;
    setVeilOpacity(0);
    clearControls();
    if (scene) {
      ghost.current = ghostStart(scene);
      apply(ghostPose(ghost.current));
    }
    useGameStore.getState().finishTransition();
    // `apply` only touches refs and the camera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  // Drag on the canvas turns the ghost or the head; a click while possessed inspects the clue
  // under the centre of the view.
  useEffect(() => {
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      beginDrag(event.clientX, event.clientY);
    };
    const move = (event: PointerEvent) => moveDrag(event.clientX, event.clientY);
    const up = () => {
      const click = endDrag();
      const state = useGameStore.getState();
      if (click && state.mode === "possessed" && state.transition === null && state.gazeTargetObjectId) {
        inspectObject(state.gazeTargetObjectId);
      }
    };
    domElement.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", clearControls);
    return () => {
      domElement.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", clearControls);
    };
  }, [domElement]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const state = useGameStore.getState();
    const now = performance.now();
    const sceneNow = state.scene;
    if (sceneNow === null) return;

    // Start a run when the store asks for a transition.
    if (state.transition && run.current === null) {
      const kind = state.transition.kind;
      let to: CameraPose;
      let ghostAfter: GhostState | null = null;
      if (kind === "dive") {
        to = eyePose(characterViewpoint(sceneNow, state.transition.targetId));
      } else {
        ghostAfter = state.possessedId
          ? behindCharacter(sceneNow, state.possessedId)
          : (ghost.current ?? ghostStart(sceneNow));
        to = ghostPose(ghostAfter);
      }
      run.current = {
        kind,
        targetId: state.transition.targetId,
        from: currentPose(),
        to,
        ghostAfter,
        startMs: now,
        calm: calmRef.current,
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
        if (active.ghostAfter) ghost.current = active.ghostAfter;
        gaze.current = null;
        run.current = null;
        state.finishTransition();
      }
      consumeDrag();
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

    // --- Ghost drift -------------------------------------------------------
    if (state.mode === "ghost") {
      const drag = consumeDrag();
      const current = ghost.current ?? ghostStart(sceneNow);
      const next = stepGhost(
        current,
        controlAxes(),
        // Drag right looks right (yaw decreases, since 0 faces +Z and +X is to the left).
        { yaw: -drag.dx * DRAG_TURN_PER_PX, pitch: -drag.dy * DRAG_TURN_PER_PX },
        delta,
        { roomTemplate: sceneNow.setting.roomTemplate, obstacles, calm: calmRef.current },
      );
      ghost.current = next;
      apply(ghostPose(next));
      state.setApproachedCharacter(approachTarget(next, sceneNow));
      return;
    }

    // --- Possessed: look around inside their head --------------------------
    const layers = selectPerception(state);
    if (state.mode === "possessed" && layers) {
      const pose = eyePose(layers.viewpoint);
      let g = gaze.current;
      if (g === null || g.characterId !== layers.characterId) {
        const seen = new Set<string>();
        const candidates: GazeCandidate[] = [];
        for (const item of layers.inspectables) {
          if (seen.has(item.objectId)) continue;
          seen.add(item.objectId);
          const object = sceneNow.objects.find((o) => o.id === item.objectId);
          if (object) candidates.push({ objectId: item.objectId, point: aimPoint(object.assetKey, object.position) });
        }
        g = {
          characterId: layers.characterId,
          offset: NO_OFFSET,
          limits: gazeLimits(pose.position, pose.lookAt, candidates.map((c) => c.point)),
          candidates,
          idle: 0,
        };
        gaze.current = g;
      }

      const drag = consumeDrag();
      const keys = controlAxes();
      const turnYaw = -drag.dx * GAZE_DRAG_PER_PX - keys.x * GAZE_KEY_SPEED * delta;
      const turnPitch = -drag.dy * GAZE_DRAG_PER_PX + keys.y * GAZE_KEY_SPEED * delta;
      const turning = turnYaw !== 0 || turnPitch !== 0;
      let offset = clampGaze({ yaw: g.offset.yaw + turnYaw, pitch: g.offset.pitch + turnPitch }, g.limits);
      g.idle = turning ? 0 : g.idle + delta;

      // Uncollected clues only: collected ones stay dim and need no prompt.
      const uncollected = new Set(layers.inspectables.filter((i) => !i.collected).map((i) => i.objectId));
      const open = g.candidates.filter((c) => uncollected.has(c.objectId));
      let target = pickGazeTarget(pose.position, gazeLookAt(pose.position, pose.lookAt, offset), open);

      // Ease back to the character's own gaze when released, but never in calm mode (no
      // camera motion the player didn't ask for) and never while a clue is in view.
      if (!calmRef.current && target === null && g.idle > GAZE_RETURN_DELAY_S) {
        offset = easeGazeBack(offset, delta);
        target = pickGazeTarget(pose.position, gazeLookAt(pose.position, pose.lookAt, offset), open);
      }
      g.offset = offset;
      state.setGazeTarget(target);
      apply({ position: pose.position, lookAt: gazeLookAt(pose.position, pose.lookAt, offset) as Vec3 });
      return;
    }
    consumeDrag();

    // --- Curse-lifted replay ------------------------------------------------
    if (state.mode === "curse-lifted" && state.timelineStep !== null) {
      const shot = railPose(sceneNow, state.timelineStep);
      if (!shot) return;
      if (calmRef.current) {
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
      const t = 1 - Math.exp(-RAIL_SMOOTHING * delta);
      const current = currentPose();
      apply({
        position: lerp3(current.position, shot.position, t),
        lookAt: lerp3(current.lookAt, shot.lookAt, t),
      });
    }
  });

  return null;
}
