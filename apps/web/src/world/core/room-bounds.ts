/** Interior size of each room template, in metres. SHARED (label `ui-kit`). */
export type RoomBounds = {
  /** Half width along x and half depth along z, in metres. */
  halfWidth: number;
  halfDepth: number;
};

/** Scene objects are laid out inside these. The camera side (+Z) stays open. */
export const ROOM_BOUNDS = {
  "apartment-living": { halfWidth: 3.6, halfDepth: 3 },
  classroom: { halfWidth: 4.1, halfDepth: 3 },
  "generic-room": { halfWidth: 3.2, halfDepth: 3 },
} as const satisfies Record<string, RoomBounds>;
