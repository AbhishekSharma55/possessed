/**
 * Procedural assets for the asset registry. SHARED (label `ui-kit`).
 * The builders now live in rooms.tsx, props.tsx and figure.tsx. This module keeps the
 * fallback and the public re-exports, so swapping a key to a real `.glb` later still only
 * changes asset-registry.ts, never a caller.
 *
 * Conventions: every builder is centred on x/z at its origin with y = 0 at the object's
 * base, and faces +Z. SceneStage places it at `object.position` and turns it.
 */
import { materials } from "./materials";

export { ROOM_BOUNDS, type RoomBounds } from "./room-bounds";
export { buildApartmentLiving, buildClassroom, buildGenericRoom } from "./rooms";
export {
  buildChair,
  buildClock,
  buildCoat,
  buildCandle,
  buildDesk,
  buildDoor,
  buildGift,
  buildJackOLantern,
  buildKitchenDoorway,
  buildLaptop,
  buildNote,
  buildPhone,
  buildShelf,
  buildSofa,
  buildSpeaker,
  buildStickyNote,
  buildTable,
} from "./props";
export { buildFigure, type FigureBuild, type FigureOptions, type FigureVariant } from "./figure";

/** Shown for any unknown asset key: a curse-coloured wireframe box. */
export function buildFallback() {
  return (
    <mesh position={[0, 0.5, 0]} material={materials.fallback}>
      <boxGeometry args={[0.6, 1, 0.6]} />
    </mesh>
  );
}
