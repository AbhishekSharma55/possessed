// Builds the room shell for a scene's `setting.roomTemplate`, then places every scene object.
// `generic-room` is the flexible room used by Your Story mode: generated scenes put their objects
// (table, door, sofa, phone, note, gift, laptop, ...) at their own positions inside it.
import type { Scene } from "@possessed/scene-schema";
import { roomColours } from "./materials";
import { PropMesh, type PropLook } from "./PropMesh";

type RoomTemplate = keyof typeof roomColours;

const ROOM_SIZE: Record<RoomTemplate, { width: number; depth: number; height: number }> = {
  "generic-room": { width: 7, depth: 6, height: 2.8 },
  "apartment-living": { width: 7, depth: 6, height: 2.8 },
  classroom: { width: 9, depth: 7, height: 3.2 },
};

function isRoomTemplate(key: string): key is RoomTemplate {
  return key in roomColours;
}

export type RoomLoaderProps = {
  scene: Scene;
  /** Per-object look from perception. Objects default to "normal". */
  lookOf?: (objectId: string) => PropLook;
};

export function RoomLoader({ scene, lookOf }: RoomLoaderProps) {
  const template: RoomTemplate = isRoomTemplate(scene.setting.roomTemplate) ? scene.setting.roomTemplate : "generic-room";
  const colours = roomColours[template];
  const { width, depth, height } = ROOM_SIZE[template];

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={colours.floor} roughness={0.95} />
      </mesh>
      {/* Back wall */}
      <mesh position={[0, height / 2, -depth / 2]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color={colours.wall} roughness={1} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-width / 2, height / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial color={colours.wall} roughness={1} />
      </mesh>
      {/* Right wall */}
      <mesh position={[width / 2, height / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial color={colours.wall} roughness={1} />
      </mesh>
      {/* Skirting trim along the back wall */}
      <mesh position={[0, 0.06, -depth / 2 + 0.02]}>
        <boxGeometry args={[width, 0.12, 0.04]} />
        <meshStandardMaterial color={colours.trim} />
      </mesh>

      {scene.objects.map((object) => (
        <PropMesh
          key={object.id}
          assetKey={object.assetKey}
          position={object.position}
          look={lookOf?.(object.id) ?? "normal"}
        />
      ))}
    </group>
  );
}
