/**
 * Primitive placeholder geometry for the asset registry. SHARED.
 * Every builder uses the shared materials from materials.ts, so swapping a key
 * to a real `.glb` later only changes asset-registry.ts, never a caller.
 */
import type { ReactElement } from "react";
import type { Material } from "three";
import { materials } from "./materials";
import type { Pose, Vec3 } from "./poses";

/** R3F props want mutable tuples; scene data is readonly. */
function tuple(v: Vec3): [number, number, number] {
  return [v[0], v[1], v[2]];
}

// ---------------------------------------------------------------------------
// Mannequin
// ---------------------------------------------------------------------------

export type MannequinAccessory = "coat" | "phone" | "none";

export type MannequinOptions = {
  /** Uniform scale. 1 = 1.75 m tall. */
  scale: number;
  accessory: MannequinAccessory;
};

const HIP_HEIGHT = 0.86;
const SEAT_HEIGHT = 0.46;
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

function Accessory({ kind }: { kind: MannequinAccessory }) {
  if (kind === "coat") {
    // A folded coat hanging from the hand.
    return (
      <mesh position={[0, -0.28, 0.02]} material={materials.accent}>
        <boxGeometry args={[0.22, 0.5, 0.06]} />
      </mesh>
    );
  }
  if (kind === "phone") {
    return (
      <mesh position={[0, -0.02, 0.05]} material={materials.screen}>
        <boxGeometry args={[0.04, 0.14, 0.07]} />
      </mesh>
    );
  }
  return null;
}

/**
 * Stylised mannequin: capsule torso and limbs, sphere head. Faces +Z.
 * `material` lets CharacterFigure pass a per-figure material for the hover glow.
 */
export function buildMannequin(pose: Pose, material: Material, options: MannequinOptions) {
  const hip = pose.seated ? SEAT_HEIGHT : HIP_HEIGHT;
  return (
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
          <Accessory kind={options.accessory} />
        </Limb>
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Rooms
// ---------------------------------------------------------------------------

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

function Chair({ position, rotationY }: { position: Vec3; rotationY: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box position={[0, 0.44, 0]} size={[0.44, 0.05, 0.44]} material={materials.wood} />
      <Box position={[0, 0.22, 0]} size={[0.06, 0.44, 0.06]} material={materials.wood} />
      <Box position={[0, 0.72, -0.2]} size={[0.44, 0.52, 0.04]} material={materials.wood} />
    </group>
  );
}

const ROOM_WIDTH = 8;
const ROOM_DEPTH = 6;
const WALL_HEIGHT = 2.8;
const WALL = 0.1;

/**
 * "apartment-living": Riya's small apartment for Scene 1. Camera side (+Z) is
 * open. Layout (metres, origin at floor centre):
 * - kitchen doorway in the back wall at x ≈ -2.5, lit from behind
 * - front door in the right wall at z ≈ 1.5
 * - dining table at the centre, sofa on the left facing the kitchen
 * - gift shelf on the back wall, clock above it (frozen at 11:47)
 */
export function buildApartmentLiving() {
  const halfW = ROOM_WIDTH / 2;
  const halfD = ROOM_DEPTH / 2;
  const doorX = -2.5;
  const doorWidth = 1.1;
  const doorHeight = 2.1;
  const leftOfDoor = doorX - doorWidth / 2 + halfW; // width of wall left of the doorway
  const rightOfDoor = halfW - (doorX + doorWidth / 2);

  return (
    <group>
      {/* Floor */}
      <Box
        position={[0, -0.05, 0]}
        size={[ROOM_WIDTH, 0.1, ROOM_DEPTH]}
        material={materials.floor}
      />

      {/* Back wall with the kitchen doorway */}
      <Box
        position={[-halfW + leftOfDoor / 2, WALL_HEIGHT / 2, -halfD]}
        size={[leftOfDoor, WALL_HEIGHT, WALL]}
        material={materials.wall}
      />
      <Box
        position={[halfW - rightOfDoor / 2, WALL_HEIGHT / 2, -halfD]}
        size={[rightOfDoor, WALL_HEIGHT, WALL]}
        material={materials.wall}
      />
      <Box
        position={[doorX, doorHeight + (WALL_HEIGHT - doorHeight) / 2, -halfD]}
        size={[doorWidth, WALL_HEIGHT - doorHeight, WALL]}
        material={materials.wall}
      />
      {/* The lit kitchen behind the doorway */}
      <Box
        position={[doorX, doorHeight / 2, -halfD - 0.6]}
        size={[doorWidth + 0.4, doorHeight, 0.05]}
        material={materials.warmLight}
      />

      {/* Left wall */}
      <Box
        position={[-halfW, WALL_HEIGHT / 2, 0]}
        size={[WALL, WALL_HEIGHT, ROOM_DEPTH]}
        material={materials.wall}
      />
      {/* Right wall with the front door */}
      <Box
        position={[halfW, WALL_HEIGHT / 2, -0.5]}
        size={[WALL, WALL_HEIGHT, ROOM_DEPTH - 1]}
        material={materials.wall}
      />
      <Box position={[halfW - 0.02, 1.05, 2]} size={[0.06, 2.1, 0.95]} material={materials.wood} />

      {/* Dining table and chairs */}
      <Box position={[0.6, 0.74, -0.8]} size={[1.6, 0.06, 0.9]} material={materials.wood} />
      <Box position={[0.6, 0.37, -0.8]} size={[0.12, 0.74, 0.12]} material={materials.wood} />
      <Chair position={[0.6, 0, -0.05]} rotationY={Math.PI} />
      <Chair position={[0.6, 0, -1.55]} rotationY={0} />
      {/* The empty chair: pushed back, where Maya sat */}
      <Chair position={[1.75, 0, -0.6]} rotationY={-Math.PI / 2 + 0.4} />

      {/* Sofa, facing the kitchen */}
      <group position={[-2.6, 0, 1.7]} rotation={[0, Math.PI, 0]}>
        <Box position={[0, 0.22, 0]} size={[1.8, 0.44, 0.8]} material={materials.fabric} />
        <Box position={[0, 0.62, -0.32]} size={[1.8, 0.5, 0.16]} material={materials.fabric} />
      </group>

      {/* Gift shelf on the back wall, frozen clock above it */}
      <Box position={[2.5, 1.1, -halfD + 0.18]} size={[1.4, 0.05, 0.3]} material={materials.wood} />
      <Box
        position={[2.15, 1.25, -halfD + 0.18]}
        size={[0.24, 0.24, 0.24]}
        material={materials.accent}
      />
      <Box
        position={[2.85, 1.2, -halfD + 0.18]}
        size={[0.3, 0.14, 0.2]}
        material={materials.mannequin}
      />
      <mesh
        position={[2.5, 2.1, -halfD + 0.07]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.mannequin}
      >
        <cylinderGeometry args={[0.22, 0.22, 0.04, 24]} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export function buildPhone() {
  return (
    <mesh material={materials.screen}>
      <boxGeometry args={[0.07, 0.01, 0.14]} />
    </mesh>
  );
}

export function buildGiftBox() {
  return (
    <mesh position={[0, 0.12, 0]} material={materials.accent}>
      <boxGeometry args={[0.24, 0.24, 0.24]} />
    </mesh>
  );
}

/** A short candle with a still flame. Pair it with a point light for real light. */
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

/** Shown for any unknown asset key: a curse-coloured wireframe box. */
export function buildFallback() {
  return (
    <mesh position={[0, 0.5, 0]} material={materials.fallback}>
      <boxGeometry args={[0.6, 1, 0.6]} />
    </mesh>
  );
}
