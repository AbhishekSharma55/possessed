// TODO(A2/A5): placeholder ghost-view world. A5 replaces the set and figures,
// A2 adds GhostCamera, hover cards and keyboard focus for characters.
import { CharacterFigure, RoomLoader, palette } from "@/world/core";
import { placeholderScene } from "../placeholder-scene";
import { PlaceholderCamera } from "./PlaceholderCamera";

type PlaceholderRoomProps = {
  hoveredId: string | null;
  onHover: (characterId: string | null) => void;
};

export function PlaceholderRoom({ hoveredId, onHover }: PlaceholderRoomProps) {
  return (
    <>
      <PlaceholderCamera
        position={placeholderScene.camera.position}
        lookAt={placeholderScene.camera.lookAt}
      />
      <ambientLight intensity={0.6} color={palette.mist} />
      <pointLight position={[0.6, 2.2, -0.8]} intensity={6} color={palette.candle} />
      <RoomLoader roomTemplate={placeholderScene.roomTemplate} />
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
    </>
  );
}
