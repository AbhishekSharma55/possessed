// TODO(A2/A5): placeholder ghost-view world and S4 art-direction test room.
// A5 replaces the set and figures, A2 adds GhostCamera, hover cards and
// keyboard focus for characters. The lighting/fog/grade values are the
// starting point for the real ghost view.
import { useMemo } from "react";
import { Asset, CharacterFigure, RoomLoader, mix, palette } from "@/world/core";
import { placeholderScene } from "../placeholder-scene";
import { FrozenParticles } from "./FrozenParticles";
import { GhostGrade } from "./GhostGrade";
import { PerfProbe } from "./PerfProbe";
import { PlaceholderCamera } from "./PlaceholderCamera";

type PlaceholderRoomProps = {
  hoveredId: string | null;
  onHover: (characterId: string | null) => void;
};

const TABLE_CANDLES = [
  [0.35, 0.77, -0.75],
  [0.85, 0.77, -0.9],
] as const;

export function PlaceholderRoom({ hoveredId, onHover }: PlaceholderRoomProps) {
  // Mist: a dark, slightly lifted grey so distance fades into haze, not black.
  const fogColor = useMemo(() => mix("mist", "void", 0.78), []);

  return (
    <>
      <PlaceholderCamera
        position={placeholderScene.camera.position}
        lookAt={placeholderScene.camera.lookAt}
      />
      <fog attach="fog" args={[fogColor, 5, 15]} />

      {/* Low, cool ambient plus warm candle light: the only real light sources. */}
      <ambientLight intensity={0.45} color={palette.mist} />
      <hemisphereLight args={[palette.mist, palette.void, 0.35]} />
      <pointLight
        position={[0.6, 1.05, -0.8]}
        intensity={5}
        distance={7}
        decay={2}
        color={palette.candle}
      />
      <pointLight
        position={[2.5, 1.5, -2.5]}
        intensity={1.6}
        distance={4}
        decay={2}
        color={palette.candle}
      />

      <RoomLoader roomTemplate={placeholderScene.roomTemplate} />
      {TABLE_CANDLES.map((position) => (
        <group key={position.join(",")} position={[...position]}>
          <Asset assetKey="candle" />
        </group>
      ))}
      <group position={[2.5, 1.125, -2.82]}>
        <Asset assetKey="candle" />
      </group>

      {placeholderScene.characters.map((character) => (
        <CharacterFigure
          key={character.id}
          modelKey={character.modelKey}
          pose={character.pose}
          position={character.position}
          rotationY={character.rotationY}
          glow={hoveredId === character.id}
          onPointerOver={(event) => {
            event.stopPropagation();
            onHover(character.id);
          }}
          onPointerOut={() => onHover(null)}
        />
      ))}

      <FrozenParticles />
      <GhostGrade />
      {import.meta.env.DEV ? <PerfProbe /> : null}
    </>
  );
}
