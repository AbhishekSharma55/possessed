/**
 * Primitive placeholder geometry for the asset registry. SHARED (label `ui-kit`).
 * Every builder uses the shared materials from materials.ts, so swapping a key to a real
 * `.glb` later only changes asset-registry.ts, never a caller.
 *
 * Conventions: every builder is centred on x/z at its origin with y = 0 at the object's
 * base, and faces +Z. SceneStage places it at `object.position` and turns it.
 * Rooms are shells only (floor and walls). Furniture and props come from the scene's own
 * `objects`, so perception (fog, focus) can target each one.
 */
import type { ReactElement } from "react";
import type { Material } from "three";
import { materials } from "./materials";
import type { Pose, Vec3 } from "./poses";

/** R3F props want mutable tuples; scene data is readonly. */
function tuple(v: Vec3): [number, number, number] {
  return [v[0], v[1], v[2]];
}

type BoxProps = {
  position: Vec3;
  size: Vec3;
  material: Material;
  rotation?: Vec3;
};

function Box({ position, size, material, rotation = [0, 0, 0] }: BoxProps) {
  return (
    <mesh
      position={tuple(position)}
      rotation={tuple(rotation)}
      material={material}
      receiveShadow
      castShadow
    >
      <boxGeometry args={tuple(size)} />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Mannequins
// ---------------------------------------------------------------------------

export type MannequinVariant = "coat" | "casual" | "hoodie" | "student";

export type MannequinOptions = {
  /** Uniform scale. 1 = about 1.75 m tall. */
  scale: number;
  variant: MannequinVariant;
};

const HIP_HEIGHT = 0.86;
const CHAIR_SEAT = 0.46;
const SOFA_SEAT = 0.42;
const LEG_LENGTH = 0.72;
const ARM_LENGTH = 0.52;

type LimbProps = {
  position: Vec3;
  rotation: Vec3;
  length: number;
  radius: number;
  material: Material;
  children?: ReactElement | null;
};

/** A capsule hanging down from its joint, so rotating the group swings the limb. */
function Limb({ position, rotation, length, radius, material, children }: LimbProps) {
  return (
    <group position={tuple(position)} rotation={tuple(rotation)}>
      <mesh position={[0, -length / 2, 0]} material={material} castShadow>
        <capsuleGeometry args={[radius, length - radius * 2, 4, 10]} />
      </mesh>
      {children ? <group position={[0, -length, 0]}>{children}</group> : null}
    </group>
  );
}

/** A folded coat hanging from the hand. */
function Coat() {
  return <Box position={[0, -0.28, 0.02]} size={[0.24, 0.52, 0.07]} material={materials.accent} />;
}

/** The seat under a seated figure: placeholder chairs are part of the figure, not the scene. */
function FigureChair() {
  return (
    <group position={[0, 0, -0.08]}>
      <Box
        position={[0, CHAIR_SEAT - 0.03, 0]}
        size={[0.42, 0.05, 0.42]}
        material={materials.wood}
      />
      <Box
        position={[0, (CHAIR_SEAT - 0.05) / 2, 0]}
        size={[0.05, CHAIR_SEAT - 0.05, 0.05]}
        material={materials.wood}
      />
      <Box
        position={[0, CHAIR_SEAT + 0.24, -0.2]}
        size={[0.42, 0.46, 0.04]}
        material={materials.wood}
      />
    </group>
  );
}

/** Silhouette details that tell the models apart at a glance. */
function VariantDetail({ variant, material }: { variant: MannequinVariant; material: Material }) {
  if (variant === "hoodie") {
    // A hood bunched behind the neck.
    return (
      <mesh position={[0, 0.58, -0.1]} material={material}>
        <sphereGeometry args={[0.13, 12, 8]} />
      </mesh>
    );
  }
  if (variant === "student") {
    // A backpack.
    return (
      <Box position={[0, 0.32, -0.22]} size={[0.26, 0.32, 0.12]} material={materials.fabric} />
    );
  }
  if (variant === "coat") {
    // A longer, flared hem.
    return (
      <mesh position={[0, 0.02, 0]} material={material}>
        <cylinderGeometry args={[0.19, 0.24, 0.24, 14]} />
      </mesh>
    );
  }
  return null;
}

/**
 * Stylised mannequin: capsule torso and limbs, sphere head, faces +Z.
 * `material` lets CharacterFigure pass a per-figure material for the hover glow.
 */
export function buildMannequin(pose: Pose, material: Material, options: MannequinOptions) {
  const hip = pose.seat === "chair" ? CHAIR_SEAT : pose.seat === "sofa" ? SOFA_SEAT : HIP_HEIGHT;
  return (
    <group>
      {pose.seat === "chair" ? <FigureChair /> : null}
      <group scale={options.scale}>
        <Limb
          position={[-0.09, hip, 0]}
          rotation={pose.leftLeg}
          length={LEG_LENGTH}
          radius={0.075}
          material={material}
        />
        <Limb
          position={[0.09, hip, 0]}
          rotation={pose.rightLeg}
          length={LEG_LENGTH}
          radius={0.075}
          material={material}
        />
        {/* Upper body leans around the hips. */}
        <group position={[0, hip, 0]} rotation={[pose.lean, 0, 0]}>
          <mesh position={[0, 0.3, 0]} material={material} castShadow>
            <capsuleGeometry args={[0.17, 0.3, 4, 12]} />
          </mesh>
          <VariantDetail variant={options.variant} material={material} />
          <group position={[0, 0.62, 0]} rotation={tuple(pose.head)}>
            <mesh position={[0, 0.1, 0]} material={material} castShadow>
              <sphereGeometry args={[0.11, 16, 12]} />
            </mesh>
          </group>
          <Limb
            position={[-0.24, 0.52, 0]}
            rotation={pose.leftArm}
            length={ARM_LENGTH}
            radius={0.05}
            material={material}
          />
          <Limb
            position={[0.24, 0.52, 0]}
            rotation={pose.rightArm}
            length={ARM_LENGTH}
            radius={0.05}
            material={material}
          >
            {pose.accessory === "coat" ? <Coat /> : null}
          </Limb>
        </group>
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Rooms (shells only)
// ---------------------------------------------------------------------------

const WALL_HEIGHT = 2.8;
const WALL = 0.1;

export type RoomBounds = {
  /** Half width along x and half depth along z, in metres. */
  halfWidth: number;
  halfDepth: number;
};

/** Floor plus back, left and right walls. The camera side (+Z) stays open. */
function Shell({ halfWidth, halfDepth }: RoomBounds) {
  return (
    <group>
      <Box
        position={[0, -0.05, 0]}
        size={[halfWidth * 2, 0.1, halfDepth * 2]}
        material={materials.floor}
      />
      <Box
        position={[0, WALL_HEIGHT / 2, -halfDepth - WALL / 2]}
        size={[halfWidth * 2, WALL_HEIGHT, WALL]}
        material={materials.wall}
      />
      <Box
        position={[-halfWidth - WALL / 2, WALL_HEIGHT / 2, 0]}
        size={[WALL, WALL_HEIGHT, halfDepth * 2]}
        material={materials.wall}
      />
      <Box
        position={[halfWidth + WALL / 2, WALL_HEIGHT / 2, 0]}
        size={[WALL, WALL_HEIGHT, halfDepth * 2]}
        material={materials.wall}
      />
    </group>
  );
}

/** Interior size of each room template. Scene objects are laid out inside these. */
export const ROOM_BOUNDS = {
  "apartment-living": { halfWidth: 3.6, halfDepth: 3 },
  classroom: { halfWidth: 4.1, halfDepth: 3 },
  "generic-room": { halfWidth: 3.2, halfDepth: 3 },
} as const satisfies Record<string, RoomBounds>;

export const buildApartmentLiving = () => <Shell {...ROOM_BOUNDS["apartment-living"]} />;
export const buildClassroom = () => <Shell {...ROOM_BOUNDS.classroom} />;
export const buildGenericRoom = () => <Shell {...ROOM_BOUNDS["generic-room"]} />;

// ---------------------------------------------------------------------------
// Props (`object.assetKey`)
// ---------------------------------------------------------------------------

/** A door slab in a frame, standing against a wall. */
export function buildDoor() {
  return (
    <group>
      <Box position={[0, 1.05, 0.03]} size={[0.95, 2.1, 0.06]} material={materials.wood} />
      <Box position={[0.36, 1.0, 0.08]} size={[0.06, 0.06, 0.05]} material={materials.mannequin} />
      <Box position={[0, 2.15, 0.02]} size={[1.1, 0.1, 0.08]} material={materials.wall} />
    </group>
  );
}

/** The kitchen seen through a doorway: a lit opening in a frame, set against the wall. */
export function buildKitchenDoorway() {
  return (
    <group>
      <Box position={[0, 1.05, 0.02]} size={[1.1, 2.1, 0.02]} material={materials.warmLight} />
      <Box position={[-0.6, 1.1, 0.05]} size={[0.1, 2.2, 0.1]} material={materials.wall} />
      <Box position={[0.6, 1.1, 0.05]} size={[0.1, 2.2, 0.1]} material={materials.wall} />
      <Box position={[0, 2.2, 0.05]} size={[1.3, 0.1, 0.1]} material={materials.wall} />
    </group>
  );
}

export function buildPhone() {
  return (
    <group>
      <Box position={[0, 0.005, 0]} size={[0.075, 0.01, 0.15]} material={materials.screen} />
    </group>
  );
}

export function buildTable() {
  return (
    <group>
      <Box position={[0, 0.74, 0]} size={[1.6, 0.06, 0.9]} material={materials.wood} />
      <Box position={[-0.7, 0.36, -0.36]} size={[0.06, 0.72, 0.06]} material={materials.wood} />
      <Box position={[0.7, 0.36, -0.36]} size={[0.06, 0.72, 0.06]} material={materials.wood} />
      <Box position={[-0.7, 0.36, 0.36]} size={[0.06, 0.72, 0.06]} material={materials.wood} />
      <Box position={[0.7, 0.36, 0.36]} size={[0.06, 0.72, 0.06]} material={materials.wood} />
    </group>
  );
}

export function buildChair() {
  return (
    <group>
      <Box position={[0, 0.44, 0]} size={[0.44, 0.05, 0.44]} material={materials.wood} />
      <Box position={[0, 0.21, 0]} size={[0.06, 0.42, 0.06]} material={materials.wood} />
      <Box position={[0, 0.72, -0.2]} size={[0.44, 0.52, 0.04]} material={materials.wood} />
    </group>
  );
}

/** A floor-standing shelf; its top (1.2 m) holds gifts. */
export function buildShelf() {
  return (
    <group>
      <Box position={[0, 1.2, 0]} size={[1.3, 0.05, 0.36]} material={materials.wood} />
      <Box position={[0, 0.65, 0]} size={[1.3, 0.04, 0.36]} material={materials.wood} />
      <Box position={[-0.63, 0.6, 0]} size={[0.04, 1.2, 0.36]} material={materials.wood} />
      <Box position={[0.63, 0.6, 0]} size={[0.04, 1.2, 0.36]} material={materials.wood} />
    </group>
  );
}

export function buildGift() {
  return (
    <group>
      <Box position={[0, 0.11, 0]} size={[0.22, 0.22, 0.22]} material={materials.accent} />
      <Box position={[0, 0.11, 0]} size={[0.235, 0.235, 0.04]} material={materials.mannequin} />
    </group>
  );
}

export function buildStickyNote() {
  return <Box position={[0, 0.04, 0]} size={[0.08, 0.08, 0.005]} material={materials.flame} />;
}

/** A sheet of paper lying flat. */
export function buildNote() {
  return <Box position={[0, 0.003, 0]} size={[0.21, 0.006, 0.28]} material={materials.mannequin} />;
}

export function buildSofa() {
  return (
    <group>
      <Box position={[0, 0.21, 0]} size={[1.8, 0.42, 0.8]} material={materials.fabric} />
      <Box position={[0, 0.62, -0.32]} size={[1.8, 0.5, 0.16]} material={materials.fabric} />
      <Box position={[-0.84, 0.52, 0]} size={[0.14, 0.3, 0.8]} material={materials.fabric} />
      <Box position={[0.84, 0.52, 0]} size={[0.14, 0.3, 0.8]} material={materials.fabric} />
    </group>
  );
}

export function buildSpeaker() {
  return (
    <group>
      <Box position={[0, 0.2, 0]} size={[0.24, 0.4, 0.22]} material={materials.floor} />
      <mesh position={[0, 0.24, 0.115]} rotation={[Math.PI / 2, 0, 0]} material={materials.wall}>
        <cylinderGeometry args={[0.07, 0.07, 0.01, 16]} />
      </mesh>
    </group>
  );
}

/** A wall clock. Its hands are frozen at 11:47, the frozen moment. */
export function buildClock() {
  const minute = (47 / 60) * Math.PI * 2;
  const hour = ((11 + 47 / 60) / 12) * Math.PI * 2;
  return (
    <group position={[0, 0, 0.03]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.mannequin}>
        <cylinderGeometry args={[0.24, 0.24, 0.04, 28]} />
      </mesh>
      {/* Hands turn clockwise as seen from the front (+Z). */}
      <group position={[0, 0, 0.025]} rotation={[0, 0, -hour]}>
        <Box position={[0, 0.07, 0]} size={[0.02, 0.14, 0.01]} material={materials.floor} />
      </group>
      <group position={[0, 0, 0.03]} rotation={[0, 0, -minute]}>
        <Box position={[0, 0.1, 0]} size={[0.012, 0.2, 0.01]} material={materials.floor} />
      </group>
    </group>
  );
}

export function buildJackOLantern() {
  return (
    <group>
      <mesh position={[0, 0.12, 0]} scale={[1, 0.85, 1]} material={materials.flame}>
        <sphereGeometry args={[0.14, 16, 12]} />
      </mesh>
      <Box position={[0, 0.26, 0]} size={[0.025, 0.06, 0.025]} material={materials.wood} />
      {/* Carved face, frozen mid-flicker: dark cut-outs on the front. */}
      <Box position={[-0.045, 0.15, 0.12]} size={[0.035, 0.03, 0.01]} material={materials.floor} />
      <Box position={[0.045, 0.15, 0.12]} size={[0.035, 0.03, 0.01]} material={materials.floor} />
      <Box position={[0, 0.085, 0.125]} size={[0.09, 0.022, 0.01]} material={materials.floor} />
    </group>
  );
}

/** A short candle with a still flame. SceneStage adds the light. */
export function buildCandle() {
  return (
    <group>
      <mesh position={[0, 0.08, 0]} material={materials.mannequin}>
        <cylinderGeometry args={[0.035, 0.035, 0.16, 12]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={materials.flame}>
        <coneGeometry args={[0.018, 0.06, 8]} />
      </mesh>
    </group>
  );
}

/** A coat hanging on a hook; the origin is the hook. */
export function buildCoat() {
  return <Box position={[0, -0.4, 0.04]} size={[0.4, 0.8, 0.08]} material={materials.accent} />;
}

export function buildLaptop() {
  return (
    <group>
      <Box position={[0, 0.01, 0]} size={[0.32, 0.02, 0.22]} material={materials.floor} />
      <Box
        position={[0, 0.12, -0.11]}
        size={[0.32, 0.21, 0.01]}
        rotation={[-0.25, 0, 0]}
        material={materials.screen}
      />
    </group>
  );
}

/** A school desk; the top is at 0.75 m. */
export function buildDesk() {
  return (
    <group>
      <Box position={[0, 0.75, 0]} size={[1.0, 0.04, 0.6]} material={materials.wood} />
      <Box position={[-0.45, 0.37, 0]} size={[0.04, 0.74, 0.56]} material={materials.wood} />
      <Box position={[0.45, 0.37, 0]} size={[0.04, 0.74, 0.56]} material={materials.wood} />
    </group>
  );
}

/** Shown for any unknown asset key: a curse-coloured wireframe box. */
export function buildFallback() {
  return (
    <mesh position={[0, 0.5, 0]} material={materials.fallback}>
      <boxGeometry args={[0.6, 1, 0.6]} />
    </mesh>
  );
}
