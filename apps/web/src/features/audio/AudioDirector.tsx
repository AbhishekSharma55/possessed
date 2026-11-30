// Audio (F12), mounted once by App.tsx. Follows the store: drone in the frozen scene, a whoosh
// on every possession transition, the possessed character's heartbeat, a glass chime when an
// assumption shatters, a swell when the curse lifts, and mute everywhere (M or the HUD button).
// Renders nothing.
// No sound carries information the player needs, so the game stays fully playable muted.
import { useEffect, useRef } from "react";
import { selectMode, selectPerception, selectSettings, selectTransition } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { audioEngine, HEARTBEAT_BPM } from "./audio-engine";

const DRONE_MODES = new Set(["ghost", "possessed", "grimoire"]);

export function AudioDirector() {
  const mode = useGameStore(selectMode);
  const transition = useGameStore(selectTransition);
  const perception = useGameStore(selectPerception);
  const { muted } = useGameStore(selectSettings);
  const exposed = useGameStore((s) => s.exposedAssumptionIds);
  const emotion = perception?.emotion ?? null;

  // Browsers allow audio only after a user gesture.
  useEffect(() => {
    const unlock = () => audioEngine.unlock();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => audioEngine.setMuted(muted), [muted]);

  useEffect(() => {
    audioEngine.setDrone(DRONE_MODES.has(mode));
    if (mode === "curse-lifted") audioEngine.swell();
  }, [mode]);

  const transitionKind = transition?.kind ?? null;
  useEffect(() => {
    if (transitionKind) audioEngine.whoosh(transitionKind);
  }, [transitionKind]);

  // A glass chime each time an assumption is exposed (it shatters in the Grimoire).
  const exposedCount = exposed.size;
  const lastExposed = useRef(exposedCount);
  useEffect(() => {
    if (exposedCount > lastExposed.current) audioEngine.chime();
    lastExposed.current = exposedCount;
  }, [exposedCount]);

  useEffect(() => {
    if (mode === "possessed" && emotion && transitionKind === null) {
      audioEngine.startHeartbeat(HEARTBEAT_BPM[emotion]);
    } else {
      audioEngine.stopHeartbeat();
    }
    return () => audioEngine.stopHeartbeat();
  }, [mode, emotion, transitionKind]);

  return null;
}
