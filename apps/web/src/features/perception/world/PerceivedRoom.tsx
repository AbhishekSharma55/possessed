// The room as the possessed character perceives it: focus objects bright, unnoticed ones in fog.
// Fog hides, it does not delete: every object stays in the scene graph (perspective-system.md rule 3).
import { RoomLoader, useEffectSlot, EFFECT_PRIORITY, type PropLook } from "@/world/core";
import { selectPerception, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { useMemo } from "react";

export function PerceivedRoom() {
  const scene = useGameStore(selectScene);
  const layers = useGameStore(selectPerception);
  const fogOn = useEffectSlot("fog", EFFECT_PRIORITY.fog, layers !== null);
  const focusOn = useEffectSlot("focus", EFFECT_PRIORITY.focus, layers !== null);

  const lookOf = useMemo(() => {
    if (layers === null) return undefined;
    const focus = new Set(layers.focus);
    const blind = new Set(layers.blindSpots);
    return (objectId: string): PropLook =>
      fogOn && blind.has(objectId) ? "fogged" : focusOn && focus.has(objectId) ? "focus" : "normal";
  }, [layers, fogOn, focusOn]);

  if (scene === null) return null;
  return <RoomLoader scene={scene} lookOf={lookOf} />;
}
