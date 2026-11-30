// The frozen scene, drawn from the loaded scene JSON: room shell, every object, every figure,
// lights, suspended dust and the ghost grade. Mounted once by App.tsx so it stays in place
// across ghost view, possession, the Grimoire and the curse-lifted replay.
//
// Leak rule: this reads only public layout (positions, asset keys, poses) plus
// PerceptionLayers. Objects are never unmounted; perception hides them with fog (A4).
import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { characterFacing } from "@/engine/perception";
import {
  selectApproachedCharacterId,
  selectHoveredCharacterId,
  selectMode,
  selectPerception,
  selectScene,
} from "@/state/selectors";
import { useGameStore } from "@/state/store";
import {
  Asset,
  CharacterFigure,
  RoomLoader,
  SceneContent,
  mix,
  palette,
  refreshShadows,
  useQualityTier,
  type QualityTier,
  type Vec3,
} from "@/world/core";
import { DevStageReadout } from "../components/DevStageReadout";
import { isDragging } from "../controls";
import { usePossess } from "../hooks/use-possess";
import { objectYaw, propLights, roomBounds } from "../stage-layout";
import { FrozenParticles } from "./FrozenParticles";
import { GhostGrade } from "./GhostGrade";
import { PerfProbe } from "./PerfProbe";

/** Characters can be hovered and possessed in these modes. */
const INTERACTIVE_MODES = new Set(["ghost", "possessed"]);
/** Candle and lantern lights kept at each quality tier (2 full, 1 reduced, 0 minimal). */
const PROP_LIGHTS_BY_TIER: Record<QualityTier, number> = { 2: 2, 1: 1, 0: 0 };

export function SceneStage() {
  const scene = useGameStore(selectScene);
  const mode = useGameStore(selectMode);
  const perception = useGameStore(selectPerception);
  const hoveredId = useGameStore(selectHoveredCharacterId);
  const approachedId = useGameStore(selectApproachedCharacterId);
  const setHovered = useGameStore((s) => s.setHoveredCharacter);
  const possess = usePossess();

  const quality = useQualityTier();
  const possessedId = perception?.characterId ?? null;
  // The possessed figure is hidden: redraw the static shadow map without it (and with it again).
  useEffect(() => refreshShadows(), [possessedId]);

  const facing = useMemo(() => (scene ? characterFacing(scene) : {}), [scene]);
  const fogColor = useMemo(() => mix("mist", "void", 0.78), []);
  const roomTemplate = scene?.setting.roomTemplate ?? "";
  const dustSize = useMemo<Vec3>(() => {
    const { halfWidth, halfDepth } = roomBounds(roomTemplate);
    return [halfWidth * 2 - 0.4, 2.6, halfDepth * 2 - 0.4];
  }, [roomTemplate]);

  if (scene === null || mode === "title" || mode === "your-story-input") return null;

  const interactive = INTERACTIVE_MODES.has(mode);
  // Point lights are paid for on every lit pixel: fewer of them as quality steps down.
  const lights = propLights(scene).slice(0, PROP_LIGHTS_BY_TIER[quality]);

  return (
    <>
      <DevStageReadout />
      <SceneContent>
        {/* Distant haze only: the room itself stays clear and readable. */}
        <fog attach="fog" args={[fogColor, 9, 24]} />

        {/* The room brings its own sun or moon, fill and reflections (world/core rooms).
            Here: a faint ambient floor plus warm light from the scene's candles and lanterns. */}
        <ambientLight intensity={0.08} color={palette.mist} />
        {lights.map((light) => (
          <pointLight
            key={light.objectId}
            position={[...light.position]}
            intensity={2.2}
            distance={4}
            decay={2}
            color={palette.candle}
          />
        ))}

        <RoomLoader roomTemplate={scene.setting.roomTemplate} />

        {scene.objects.map((object) => (
          <group
            key={object.id}
            name={object.id}
            position={[...object.position]}
            rotation={[0, objectYaw(object, scene), 0]}
          >
            <Asset assetKey={object.assetKey} />
          </group>
        ))}

        {scene.characters.map((character) => (
          // The possessed figure is hidden, not unmounted: the camera is inside its head.
          <group
            key={character.id}
            name={character.id}
            visible={perception?.characterId !== character.id}
          >
            <CharacterFigure
              modelKey={character.modelKey}
              pose={character.pose}
              position={character.position}
              rotationY={facing[character.id] ?? 0}
              glow={interactive && (hoveredId === character.id || approachedId === character.id)}
              onPointerOver={(event: ThreeEvent<PointerEvent>) => {
                if (!interactive) return;
                event.stopPropagation();
                setHovered(character.id);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                setHovered(null);
                document.body.style.cursor = "";
              }}
              onClick={(event: ThreeEvent<MouseEvent>) => {
                if (!interactive || perception?.characterId === character.id) return;
                // A drag turns the view, and a click while possessed inspects the clue in
                // view (CameraDirector); neither should also possess someone.
                if (isDragging() || useGameStore.getState().gazeTargetObjectId !== null) return;
                event.stopPropagation();
                document.body.style.cursor = "";
                possess(character.id);
              }}
            />
          </group>
        ))}

        <FrozenParticles size={dustSize} />
        {/* Ghost view only: inside a body the emotion grade (perception) takes over. */}
        {perception === null ? <GhostGrade /> : null}
        {import.meta.env.DEV ? <PerfProbe /> : null}
      </SceneContent>
    </>
  );
}
