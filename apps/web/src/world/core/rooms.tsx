/**
 * Detailed rooms with their own light. SHARED (label `ui-kit`).
 *
 * - apartment-living: Halloween night. Panelled slate walls, a library wall, tall French
 *   windows with velvet curtains, moonlight through the glass and a brass chandelier.
 * - classroom: 3:15 PM. White walls, big steel windows, low golden sun across the desks,
 *   ceiling panels, a whiteboard and a glass cabinet with globes.
 * - generic-room: a calmer version of the apartment for AI-generated scenes.
 *
 * Walls, floor and ceiling are single-sided and face into the room. From the open +Z side,
 * or from above, the camera sees straight through them (dollhouse view), while from inside
 * they are solid. Furniture that perception targets comes from the scene's own `objects`.
 */
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { PlaneGeometry, SphereGeometry, TorusGeometry, CylinderGeometry, Color, type Group } from "three";
import { bookTints, interiorMaterials } from "./interior-materials";
import { Kit, KitMeshes, seeded, type KitMesh, type V3 } from "./kit";
import { emotionTints, mix, paletteColor } from "./materials";
import { addBooks, addPlant, addSchoolChair, addSchoolDesk } from "./props";
import { ROOM_BOUNDS, type RoomBounds } from "./room-bounds";
import { useQualityTier } from "./quality";
import { RoomEnvironment, type LightPanel } from "./RoomEnvironment";

const HALF_PI = Math.PI / 2;
type Mat = Parameters<Kit["add"]>[0];
const m = () => interiorMaterials();

// ---------------------------------------------------------------------------
// Shell helpers (wall-local coordinates: u along the wall, y up, +z into the room)
// ---------------------------------------------------------------------------

type Opening = { u: number; width: number; bottom: number; top: number };

/** A wall plane of `length` × `height` with rectangular holes. */
function addWall(kit: Kit, material: Mat, length: number, height: number, openings: Opening[] = []) {
  const piece = (x0: number, x1: number, y0: number, y1: number) => {
    const w = x1 - x0;
    const h = y1 - y0;
    if (w < 0.001 || h < 0.001) return;
    kit.add(material, new PlaneGeometry(w, h), [(x0 + x1) / 2, (y0 + y1) / 2, 0], [0, 0, 0], {
      uvScale: [w, h],
    });
  };
  let cursor = -length / 2;
  for (const o of [...openings].sort((a, b) => a.u - b.u)) {
    const a = o.u - o.width / 2;
    const b = o.u + o.width / 2;
    piece(cursor, a, 0, height);
    piece(a, b, 0, o.bottom);
    piece(a, b, o.top, height);
    cursor = b;
  }
  piece(cursor, length / 2, 0, height);
}

type Side = "back" | "left" | "right" | "front";
type Section = "base" | Side;
type Kits = Record<Section, Kit>;
/** `decor` is hidden while the camera is behind that wall; `shell` (the wall plane) never is. */
type WallFn = (decor: Kit, shell: Kit) => void;
type Walls = Record<Side, (fn: WallFn) => void>;

const WALL_FRAMES: Record<Side, (b: RoomBounds) => readonly [V3, V3]> = {
  back: ({ halfDepth: hd }) => [[0, 0, -hd], [0, 0, 0]],
  left: ({ halfWidth: hw }) => [[-hw, 0, 0], [0, HALF_PI, 0]],
  right: ({ halfWidth: hw }) => [[hw, 0, 0], [0, -HALF_PI, 0]],
  front: ({ halfDepth: hd }) => [[0, 0, hd], [0, Math.PI, 0]],
};

/** Runs code in each wall's local frame. Left: u = -z. Right: u = z. Back: u = x. Front: u = -x. */
function walls(kits: Kits, bounds: RoomBounds): Walls {
  const side = (name: Side) => (fn: WallFn) => {
    const [position, rotation] = WALL_FRAMES[name](bounds);
    kits.base.at(position, rotation, () => {
      kits[name].at(position, rotation, () => fn(kits[name], kits.base));
    });
  };
  return { back: side("back"), left: side("left"), right: side("right"), front: side("front") };
}

/** Skirting board and crown moulding along a wall (local frame). */
function addTrimLines(kit: Kit, length: number, height: number, skip: Array<[number, number]> = []) {
  const { trim } = m();
  const spans: Array<[number, number]> = [];
  let cursor = -length / 2;
  for (const [a, b] of [...skip].sort((x, y) => x[0] - y[0])) {
    spans.push([cursor, a]);
    cursor = b;
  }
  spans.push([cursor, length / 2]);
  for (const [a, b] of spans) {
    if (b - a < 0.02) continue;
    kit.box(trim, [b - a, 0.14, 0.022], [(a + b) / 2, 0.07, 0.011]);
  }
  kit.box(trim, [length, 0.1, 0.1], [0, height - 0.05, 0.05]);
  kit.box(trim, [length, 0.04, 0.16], [0, height - 0.12, 0.03]);
}

/** A raised-moulding rectangle on the wall (classic panelling). */
function addPanelFrame(kit: Kit, u0: number, u1: number, y0: number, y1: number, material: Mat) {
  const t = 0.035;
  const w = u1 - u0;
  const h = y1 - y0;
  kit.box(material, [w, t, 0.018], [(u0 + u1) / 2, y0, 0.009]);
  kit.box(material, [w, t, 0.018], [(u0 + u1) / 2, y1, 0.009]);
  kit.box(material, [t, h, 0.018], [u0, (y0 + y1) / 2, 0.009]);
  kit.box(material, [t, h, 0.018], [u1, (y0 + y1) / 2, 0.009]);
}

/** Wainscoting: chair rail plus framed panels below and above, across [u0, u1]. */
function addWainscot(kit: Kit, u0: number, u1: number, height: number) {
  const { trim, slatePanel } = m();
  const width = u1 - u0;
  if (width < 0.4) return;
  kit.box(trim, [width, 0.05, 0.035], [(u0 + u1) / 2, 0.95, 0.017]);
  const count = Math.max(1, Math.round(width / 0.85));
  const step = width / count;
  for (let i = 0; i < count; i += 1) {
    const a = u0 + i * step + 0.1;
    const b = u0 + (i + 1) * step - 0.1;
    kit.box(slatePanel, [b - a, 0.6, 0.008], [(a + b) / 2, 0.52, 0.004]);
    addPanelFrame(kit, a, b, 0.22, 0.82, trim);
    addPanelFrame(kit, a, b, 1.15, height - 0.45, trim);
  }
}

type WindowStyle = "french" | "steel";

/** A window in an opening (local frame): view behind, glass, frame, sill, optional curtains. */
function addWindow(
  kit: Kit,
  wallHeight: number,
  o: Opening,
  style: WindowStyle,
  view: Mat,
  curtains: { material: Mat; toFloor: boolean; sides: Array<-1 | 1> } | null,
) {
  const { glass, trim, iron, brass } = m();
  const frame = style === "french" ? trim : iron;
  const a = o.u - o.width / 2;
  const b = o.u + o.width / 2;
  const h = o.top - o.bottom;
  const midY = (o.top + o.bottom) / 2;
  // What is outside: a glowing picture a little way behind the glass (parallax). It stays
  // below the wall top, so from the high ghost camera it never shows over the wall.
  const viewTop = Math.min(o.top + 0.25, wallHeight - 0.35);
  const viewBottom = Math.max(0.05, o.bottom - 0.3);
  kit.add(view, new PlaneGeometry(o.width + 0.5, viewTop - viewBottom), [o.u, (viewTop + viewBottom) / 2, -0.35]);
  kit.add(glass, new PlaneGeometry(o.width, h), [o.u, midY, -0.08]);
  // Reveal (wall thickness) and frame.
  kit.box(trim, [0.02, h, 0.22], [a + 0.01, midY, -0.11]);
  kit.box(trim, [0.02, h, 0.22], [b - 0.01, midY, -0.11]);
  kit.box(trim, [o.width, 0.02, 0.22], [o.u, o.top - 0.01, -0.11]);
  const bar = style === "french" ? 0.045 : 0.055;
  kit.box(frame, [bar, h, 0.07], [a + bar / 2, midY, -0.08]);
  kit.box(frame, [bar, h, 0.07], [b - bar / 2, midY, -0.08]);
  kit.box(frame, [o.width, bar, 0.07], [o.u, o.top - bar / 2, -0.08]);
  kit.box(frame, [o.width, bar, 0.07], [o.u, o.bottom + bar / 2, -0.08]);
  if (style === "french") {
    kit.box(frame, [0.05, h, 0.07], [o.u, midY, -0.075]);
    for (let i = 1; i < 4; i += 1) {
      kit.box(frame, [o.width, 0.028, 0.05], [o.u, o.bottom + (h * i) / 4, -0.08]);
    }
    for (const x of [a + o.width / 4, b - o.width / 4]) {
      kit.box(frame, [0.028, h, 0.05], [x, midY, -0.08]);
    }
    kit.box(brass, [0.02, 0.12, 0.03], [o.u + 0.05, midY, -0.03]);
  } else {
    kit.box(frame, [0.05, h, 0.07], [o.u + o.width * 0.18, midY, -0.075]);
    kit.box(frame, [o.width, 0.05, 0.07], [o.u, o.bottom + h * 0.78, -0.075]);
  }
  // Sill.
  kit.box(trim, [o.width + 0.24, 0.045, 0.26], [o.u, o.bottom - 0.022, 0.04]);
  if (curtains) {
    const top = o.top + 0.3;
    const bottom = curtains.toFloor ? 0.02 : o.bottom - 0.15;
    const ch = top - bottom;
    kit.add(brass, new CylinderGeometry(0.014, 0.014, o.width + 1.2, 10), [o.u, top + 0.04, 0.16], [0, 0, HALF_PI]);
    for (const side of curtains.sides) {
      const centre = side < 0 ? a - 0.22 : b + 0.22;
      const rand = seeded(Math.round(centre * 100) + 7);
      for (let i = 0; i < 7; i += 1) {
        const r = 0.04 + rand() * 0.02;
        kit.add(
          curtains.material,
          new CylinderGeometry(r, r * 1.25, ch, 10, 1, true),
          [centre - 0.21 + i * 0.07, bottom + ch / 2, 0.15 + rand() * 0.03],
          [0, 0, (rand() - 0.5) * 0.03],
        );
      }
    }
  }
}

/** A brass wall sconce with a glowing shade (local frame, at u, y). */
function addSconce(kit: Kit, u: number, y: number) {
  const { brass, lampShade, warmBulb } = m();
  kit.box(brass, [0.08, 0.18, 0.02], [u, y, 0.01]);
  kit.box(brass, [0.02, 0.02, 0.16], [u, y, 0.09]);
  kit.add(warmBulb, new SphereGeometry(0.025, 10, 8), [u, y + 0.05, 0.17]);
  kit.add(lampShade, new CylinderGeometry(0.06, 0.1, 0.14, 16, 1, true), [u, y + 0.08, 0.17]);
}

/** A brass candle chandelier hanging from the ceiling at (x, ceiling, z). */
function addChandelier(kit: Kit, x: number, ceiling: number, z: number) {
  const { brass, wax, warmBulb } = m();
  const ringY = ceiling - 0.78;
  kit.add(brass, new SphereGeometry(0.12, 16, 8, 0, Math.PI * 2, 0, HALF_PI), [x, ceiling, z], [Math.PI, 0, 0], {
    scale: [1, 0.3, 1],
  });
  kit.add(brass, new CylinderGeometry(0.008, 0.008, 0.7, 8), [x, ceiling - 0.35, z]);
  kit.add(brass, new SphereGeometry(0.06, 14, 10), [x, ringY - 0.02, z], [0, 0, 0], { scale: [1, 1.5, 1] });
  kit.add(brass, new TorusGeometry(0.34, 0.012, 8, 40), [x, ringY, z], [HALF_PI, 0, 0]);
  kit.add(brass, new TorusGeometry(0.18, 0.01, 8, 28), [x, ringY + 0.12, z], [HALF_PI, 0, 0]);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const r = i % 2 ? 0.18 : 0.34;
    const y = i % 2 ? ringY + 0.12 : ringY;
    const cx = x + Math.cos(a) * r;
    const cz = z + Math.sin(a) * r;
    kit.add(brass, new CylinderGeometry(0.03, 0.02, 0.02, 12), [cx, y + 0.01, cz]);
    kit.add(wax, new CylinderGeometry(0.012, 0.012, 0.09, 8), [cx, y + 0.065, cz]);
    kit.add(warmBulb, new SphereGeometry(0.014, 8, 6), [cx, y + 0.125, cz], [0, 0, 0], { scale: [1, 1.8, 1] });
  }
}

function addFloorAndCeiling(kit: Kit, { halfWidth: hw, halfDepth: hd }: RoomBounds, floor: Mat, height: number) {
  const { ceiling } = m();
  kit.add(floor, new PlaneGeometry(hw * 2, hd * 2), [0, 0, 0], [-HALF_PI, 0, 0], { uvScale: [hw, hd] });
  kit.add(ceiling, new PlaneGeometry(hw * 2, hd * 2), [0, height, 0], [HALF_PI, 0, 0]);
}

type RoomMeshes = Record<Section, readonly KitMesh[]>;

/** Only large surfaces cast shadows: walls (for window light), frames, curtains, cabinets. */
function castsShadow(material: Mat): boolean {
  const mats = m();
  return [mats.slateWall, mats.chalkWall, mats.trim, mats.iron, mats.walnut, mats.velvetCurtain, mats.laminate].includes(
    material as never,
  );
}

const meshCache = new Map<string, RoomMeshes>();
function cached(key: string, bounds: RoomBounds, build: (kit: Kit, w: Walls) => void): RoomMeshes {
  let meshes = meshCache.get(key);
  if (!meshes) {
    const kits: Kits = { base: new Kit(), back: new Kit(), left: new Kit(), right: new Kit(), front: new Kit() };
    build(kits.base, walls(kits, bounds));
    meshes = {
      base: kits.base.meshes(castsShadow),
      back: kits.back.meshes(castsShadow),
      left: kits.left.meshes(castsShadow),
      right: kits.right.meshes(castsShadow),
      front: kits.front.meshes(castsShadow),
    };
    meshCache.set(key, meshes);
  }
  return meshes;
}

/**
 * Renders a room. Wall decor is hidden while the camera is behind that wall (the wall plane
 * itself is single-sided, so from outside you look straight in and nothing floats in the air).
 */
function RoomShell({ meshes, bounds }: { meshes: RoomMeshes; bounds: RoomBounds }) {
  const back = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const front = useRef<Group>(null);
  useFrame(({ camera }) => {
    const { x, z } = camera.position;
    if (back.current) back.current.visible = z > -bounds.halfDepth;
    if (left.current) left.current.visible = x > -bounds.halfWidth;
    if (right.current) right.current.visible = x < bounds.halfWidth;
    if (front.current) front.current.visible = z < bounds.halfDepth;
  });
  return (
    <group>
      <KitMeshes meshes={meshes.base} />
      <group ref={back}>
        <KitMeshes meshes={meshes.back} />
      </group>
      <group ref={left}>
        <KitMeshes meshes={meshes.left} />
      </group>
      <group ref={right}>
        <KitMeshes meshes={meshes.right} />
      </group>
      <group ref={front}>
        <KitMeshes meshes={meshes.front} />
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Lighting
// ---------------------------------------------------------------------------

const light = {
  moon: mix("mist", "truth", 0.35).lerp(new Color(emotionTints.hurt), 0.25),
  nightSky: mix("mist", "void", 0.4).lerp(new Color(emotionTints.hurt), 0.3),
  warmGround: mix("candle", "void", 0.6),
  warm: mix("candle", "truth", 0.35),
  sun: mix("candle", "truth", 0.5),
  daySky: mix("truth", "mist", 0.3).lerp(new Color(emotionTints.anxious), 0.15),
  white: paletteColor("truth"),
};

// Reflection environments (baked once per room; module constants so they never re-bake).
const NIGHT_AMBIENT = mix("void", "mist", 0.08);
const NIGHT_PANELS: readonly LightPanel[] = [
  { shape: "rect", intensity: 2.5, color: light.moon, position: [-5, 1.6, 0], rotation: [0, HALF_PI, 0], size: [5, 2.2] },
  { shape: "circle", intensity: 5, color: light.warm, position: [0, 3, -0.5], rotation: [HALF_PI, 0, 0], size: [1.2, 1.2] },
  { shape: "rect", intensity: 1.5, color: light.warm, position: [-2, 1.1, -4], size: [1.2, 2.2] },
  { shape: "rect", intensity: 0.6, color: light.warmGround, position: [0, -2, 0], rotation: [-HALF_PI, 0, 0], size: [10, 10] },
];
const DAY_AMBIENT = mix("void", "bone", 0.25);
const DAY_PANELS: readonly LightPanel[] = [
  { shape: "rect", intensity: 4, color: light.sun, position: [-6, 1.8, 0], rotation: [0, HALF_PI, 0], size: [6, 2] },
  { shape: "rect", intensity: 2, color: light.white, position: [0, 4, 0], rotation: [HALF_PI, 0, 0], size: [6, 4] },
  { shape: "rect", intensity: 0.8, color: light.warm, position: [0, -2, 0], rotation: [-HALF_PI, 0, 0], size: [10, 10] },
];

type SunProps = { position: V3; color: Color; intensity: number; extent: number };

/** The one shadow-casting light per room. Soft PCF edges, tight frustum. */
function Sun({ position, color, intensity, extent }: SunProps) {
  // Minimal quality drops the shadow pass entirely. The map is static (redrawn only when the
  // scene changes), so 1024² keeps soft edges at a fraction of the memory and fill cost.
  const tier = useQualityTier();
  return (
    <directionalLight
      position={[...position]}
      color={color}
      intensity={intensity}
      castShadow={tier > 0}
      shadow-mapSize={[1024, 1024]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.025}
      shadow-radius={4}
    >
      <orthographicCamera attach="shadow-camera" args={[-extent, extent, extent, -extent, 0.5, 30]} />
    </directionalLight>
  );
}

// ---------------------------------------------------------------------------
// Apartment: Halloween night
// ---------------------------------------------------------------------------

const APARTMENT_HEIGHT = 3.1;
const APARTMENT_WINDOWS: Opening[] = [
  { u: 1.45, width: 1.2, bottom: 0.45, top: 2.55 },
  { u: -0.95, width: 1.2, bottom: 0.45, top: 2.55 },
];

function apartmentBounds(variant: "apartment" | "generic"): RoomBounds {
  return variant === "apartment" ? ROOM_BOUNDS["apartment-living"] : ROOM_BOUNDS["generic-room"];
}

function apartmentMeshes(variant: "apartment" | "generic"): RoomMeshes {
  const bounds = apartmentBounds(variant);
  return cached(`room:${variant}`, bounds, (kit, w) => {
    const mats = m();
    const { halfWidth: hw, halfDepth: hd } = bounds;
    const H = APARTMENT_HEIGHT;
    addFloorAndCeiling(kit, bounds, mats.oakFloor, H);
    const windows = variant === "apartment" ? APARTMENT_WINDOWS : APARTMENT_WINDOWS.map((o) => ({ ...o, u: o.u * 0.8 }));

    w.left((d, shell) => {
      addWall(shell, mats.slateWall, hd * 2, H, windows);
      addTrimLines(d, hd * 2, H);
      for (const o of windows) {
        addWindow(d, H, o, "french", mats.nightView, { material: mats.velvetCurtain, toFloor: true, sides: [-1, 1] });
      }
      addSconce(d, (windows[0]!.u + windows[1]!.u) / 2, 1.95);
    });

    w.back((d, shell) => {
      addWall(shell, mats.slateWall, hw * 2, H);
      if (variant === "apartment") {
        // Kitchen doorway (a scene object) at x = -2; library wall in the middle.
        addTrimLines(d, hw * 2, H, [[-2.7, -1.3]]);
        addWainscot(d, -hw, -2.75, H);
        addWainscot(d, 1.0, hw, H);
        addLibraryWall(d, -1.05, 0.95, H);
        addPainting(d, 2.6, 1.85, 0.9, 1.1, 801);
      } else {
        addTrimLines(d, hw * 2, H);
        addWainscot(d, -hw, hw, H);
      }
    });

    w.right((d, shell) => {
      addWall(shell, mats.slateWall, hd * 2, H);
      if (variant === "apartment") {
        // Door (scene object) around z = 1.5, gift shelf around z = -1.6.
        addTrimLines(d, hd * 2, H, [[0.9, 2.1]]);
        addWainscot(d, -hd, 0.85, H);
        addWainscot(d, 2.15, hd, H);
        addMirror(d, -1.6, 2.1, 0.9, 0.7);
        addSconce(d, -0.35, 1.95);
      } else {
        addTrimLines(d, hd * 2, H);
        addWainscot(d, -hd, hd, H);
      }
    });

    // The fourth wall, behind the ghost camera: seen when you turn around or from a character.
    w.front((d, shell) => {
      addWall(shell, mats.slateWall, hw * 2, H);
      addTrimLines(d, hw * 2, H);
      if (variant === "apartment") {
        // Front wall, u = -x: a marble fireplace at x = 1.7 with a painting above it, and a
        // tall window seat on the left side behind the sofa.
        addWainscot(d, -hw, -2.6, H);
        addWainscot(d, -0.8, hw, H);
        addFireplace(d, APARTMENT_FIREPLACE_U);
        addPainting(d, APARTMENT_FIREPLACE_U, 2.25, 1.0, 0.7, 811);
        addSconce(d, APARTMENT_FIREPLACE_U - 1.05, 1.95);
        addSconce(d, APARTMENT_FIREPLACE_U + 1.05, 1.95);
        addMirror(d, 1.6, 1.85, 1.1, 0.9);
      } else {
        addWainscot(d, -hw, hw, H);
      }
    });

    // Rug under the table and sofa.
    kit.add(mats.rug, new PlaneGeometry(3.6, 3.0), [-0.4, 0.004, 0.7], [-HALF_PI, 0, 0]);
    addChandelier(kit, 0, H, variant === "apartment" ? -0.5 : 0);
    if (variant === "apartment") {
      kit.at([-hw + 0.4, 0, -hd + 0.4], [0, 0.4, 0], () => addPlant(kit, 1.6, 901));
      kit.at([hw - 0.35, 0, -hd + 0.35], [0, 1.2, 0], () => addPlant(kit, 1.0, 902));
      addFloorLamp(kit, -2.75, 2.25);
    }
  });
}

/** Floor-to-ceiling walnut bookcase on the back wall (local frame), from u0 to u1. */
function addLibraryWall(kit: Kit, u0: number, u1: number, height: number) {
  const { walnut, brass, paper } = m();
  const top = height - 0.2;
  const depth = 0.36;
  const width = u1 - u0;
  const cx = (u0 + u1) / 2;
  kit.box(walnut, [0.05, top, depth], [u0 + 0.025, top / 2, depth / 2]);
  kit.box(walnut, [0.05, top, depth], [u1 - 0.025, top / 2, depth / 2]);
  kit.box(walnut, [0.04, top - 0.85, depth - 0.02], [cx, 0.85 + (top - 0.85) / 2, depth / 2]);
  kit.box(walnut, [width + 0.1, 0.12, depth + 0.06], [cx, top + 0.06, depth / 2 + 0.01]);
  kit.box(walnut, [width, top, 0.02], [cx, top / 2, 0.01]);
  // Closed cabinet below.
  kit.box(walnut, [width, 0.82, depth], [cx, 0.41, depth / 2]);
  for (const [a, b] of [
    [u0 + 0.08, cx - 0.04],
    [cx + 0.04, u1 - 0.08],
  ] as const) {
    addPanelFrame(kit, a, b, 0.12, 0.72, walnut);
    kit.at([0, 0, depth], [0, 0, 0], () => addPanelFrame(kit, a, b, 0.12, 0.72, walnut));
    kit.box(brass, [0.015, 0.08, 0.02], [a < cx ? b - 0.06 : a + 0.06, 0.6, depth + 0.02]);
  }
  const shelves = [0.85, 1.27, 1.69, 2.11, 2.53];
  shelves.forEach((y, i) => {
    kit.box(walnut, [width - 0.1, 0.035, depth - 0.02], [cx, y, depth / 2]);
    if (y > 2.4) return;
    addBooks(kit, u0 + 0.06, cx - 0.03, y + 0.018, 0.2, 400 + i, 0.36);
    addBooks(kit, cx + 0.03, u1 - 0.06, y + 0.018, 0.2, 500 + i, 0.36);
  });
  // Decor on the top shelf: brass vases and a stack of papers.
  kit.add(brass, new SphereGeometry(0.07, 14, 10), [u0 + 0.3, 2.62, 0.2], [0, 0, 0], { scale: [1, 1.3, 1] });
  kit.add(brass, new CylinderGeometry(0.04, 0.06, 0.3, 14), [u1 - 0.35, 2.7, 0.2]);
  addBooks(kit, cx - 0.2, cx + 0.25, 2.565, 0.2, 777, 0.3);
  kit.box(paper, [0.22, 0.04, 0.28], [u1 - 0.7, 2.57, 0.2]);
}

/** Fireplace centre on the apartment's front wall (local u; the room x is -u). */
const APARTMENT_FIREPLACE_U = -1.7;

/** A pale stone fireplace with a walnut mantel, brass fender and a still ember glow. */
function addFireplace(kit: Kit, u: number) {
  const { trim, walnut, brass, black, pumpkinGlow, flame, wax } = m();
  const width = 1.5;
  const depth = 0.38;
  // Surround and mantel.
  kit.box(trim, [width, 1.12, depth], [u, 0.56, depth / 2]);
  kit.box(walnut, [width + 0.24, 0.07, depth + 0.1], [u, 1.155, depth / 2 + 0.03]);
  kit.box(trim, [width + 0.1, 0.05, depth + 0.04], [u, 1.1, depth / 2 + 0.01]);
  for (const side of [-1, 1]) {
    kit.box(trim, [0.16, 1.08, 0.06], [u + side * (width / 2 - 0.08), 0.54, depth + 0.03]);
  }
  // Firebox opening: dark recess with glowing embers and two logs.
  kit.box(black, [0.86, 0.72, 0.02], [u, 0.42, depth + 0.005]);
  kit.add(pumpkinGlow, new PlaneGeometry(0.62, 0.16), [u, 0.12, depth + 0.02]);
  for (const [dx, rz] of [
    [-0.12, 0.12],
    [0.12, -0.1],
  ] as const) {
    kit.add(walnut, new CylinderGeometry(0.05, 0.05, 0.5, 10), [u + dx, 0.16, depth + 0.03], [0, 0, HALF_PI + rz]);
  }
  kit.add(flame, new SphereGeometry(0.05, 10, 8), [u, 0.24, depth + 0.04], [0, 0, 0], { scale: [2.2, 1.2, 0.3] });
  // Hearth and fender.
  kit.box(trim, [width + 0.3, 0.05, 0.36], [u, 0.025, depth + 0.18]);
  kit.box(brass, [0.95, 0.04, 0.02], [u, 0.12, depth + 0.3]);
  // Candles and a small vase on the mantel.
  for (const dx of [-0.55, -0.42, 0.5]) {
    kit.add(wax, new CylinderGeometry(0.02, 0.02, 0.18 - Math.abs(dx) * 0.1, 10), [u + dx, 1.26, depth / 2 + 0.05]);
  }
  kit.add(brass, new SphereGeometry(0.06, 12, 8), [u + 0.25, 1.25, depth / 2 + 0.05], [0, 0, 0], { scale: [1, 1.4, 1] });
}

/** A framed, moody landscape painting (local frame). */
function addPainting(kit: Kit, u: number, y: number, w: number, h: number, seed: number) {
  const { brass, books } = m();
  const rand = seeded(seed);
  kit.box(brass, [w + 0.12, h + 0.12, 0.04], [u, y, 0.02]);
  const bands = [bookTints[1]!, bookTints[7]!, bookTints[5]!, bookTints[2]!, bookTints[0]!];
  bands.forEach((tint, i) => {
    const bh = h / bands.length;
    kit.box(books, [w, bh + 0.002, 0.01], [u, y + h / 2 - bh * (i + 0.5), 0.045], [0, 0, (rand() - 0.5) * 0.02], tint);
  });
  kit.add(m().warmBulb, new SphereGeometry(0.035, 10, 8), [u + w * 0.22, y + h * 0.28, 0.052], [0, 0, 0], {
    scale: [1, 1, 0.2],
  });
}

/** A brass-framed mirror (local frame). */
function addMirror(kit: Kit, u: number, y: number, w: number, h: number) {
  const { brass, chrome } = m();
  kit.box(brass, [w + 0.1, h + 0.1, 0.035], [u, y, 0.018]);
  kit.box(chrome, [w, h, 0.01], [u, y, 0.04]);
}

/** A brass floor lamp with a glowing linen shade, in room coordinates. */
function addFloorLamp(kit: Kit, x: number, z: number) {
  const { brass, lampShade, warmBulb } = m();
  kit.add(brass, new CylinderGeometry(0.16, 0.18, 0.03, 20), [x, 0.015, z]);
  kit.add(brass, new CylinderGeometry(0.012, 0.012, 1.45, 8), [x, 0.75, z]);
  kit.add(warmBulb, new SphereGeometry(0.04, 10, 8), [x, 1.48, z]);
  kit.add(lampShade, new CylinderGeometry(0.15, 0.22, 0.3, 20, 1, true), [x, 1.52, z]);
}

function ApartmentLights({ chandelier, fireplace }: { chandelier: V3; fireplace?: V3 }) {
  const tier = useQualityTier();
  return (
    <>
      {/* Minimal quality has no environment light, so the sky fill makes up for it. */}
      <hemisphereLight args={[light.nightSky, light.warmGround, tier === 0 ? 0.9 : 0.45]} />
      <Sun position={[-8, 6.5, 0.4]} color={light.moon} intensity={1.6} extent={6} />
      <pointLight position={[...chandelier]} color={light.warm} intensity={9} distance={8} decay={2} />
      {/* Every point light is paid for on every lit pixel, so the room keeps very few. The
          kitchen glow comes from its emissive doorway and the baked environment instead. */}
      {fireplace && tier === 2 ? (
        <pointLight position={[...fireplace]} color={light.warm} intensity={2.5} distance={3.5} decay={2} />
      ) : null}
      <RoomEnvironment panels={NIGHT_PANELS} ambient={NIGHT_AMBIENT} intensity={0.35} />
    </>
  );
}

export function buildApartmentLiving() {
  return (
    <group>
      <RoomShell meshes={apartmentMeshes("apartment")} bounds={apartmentBounds("apartment")} />
      <ApartmentLights
        chandelier={[0, APARTMENT_HEIGHT - 0.7, -0.5]}
        fireplace={[-APARTMENT_FIREPLACE_U, 0.45, ROOM_BOUNDS["apartment-living"].halfDepth - 0.6]}
      />
    </group>
  );
}

export function buildGenericRoom() {
  return (
    <group>
      <RoomShell meshes={apartmentMeshes("generic")} bounds={apartmentBounds("generic")} />
      <ApartmentLights chandelier={[0, APARTMENT_HEIGHT - 0.7, 0]} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Classroom: 3:15 PM, low golden sun
// ---------------------------------------------------------------------------

const CLASSROOM_HEIGHT = 3.2;
const CLASSROOM_WINDOWS: Opening[] = [
  { u: 1.95, width: 1.5, bottom: 0.85, top: 2.75 },
  { u: 0, width: 1.5, bottom: 0.85, top: 2.75 },
  { u: -1.95, width: 1.5, bottom: 0.85, top: 2.75 },
];

/** Empty desks with chairs pushed in, so it reads as a full classroom. Room coordinates. */
const EXTRA_DESKS: ReadonlyArray<readonly [number, number]> = [
  [0, 0.45],
  [-3.15, 0.5],
  [3.15, 0.55],
  [-2, -0.95],
  [2.2, -0.95],
];

function classroomMeshes(): RoomMeshes {
  const bounds = ROOM_BOUNDS.classroom;
  return cached("room:classroom", bounds, (kit, w) => {
    const mats = m();
    const { halfWidth: hw, halfDepth: hd } = bounds;
    const H = CLASSROOM_HEIGHT;
    addFloorAndCeiling(kit, bounds, mats.tileFloor, H);

    w.left((d, shell) => {
      addWall(shell, mats.chalkWall, hd * 2, H, CLASSROOM_WINDOWS);
      addTrimLines(d, hd * 2, H);
      CLASSROOM_WINDOWS.forEach((o, i) => {
        addWindow(
          d,
          H,
          o,
          "steel",
          mats.dayView,
          i === 1 ? null : { material: mats.linenCurtain, toFloor: false, sides: i === 0 ? [1] : [-1] },
        );
        // Radiator under each window.
        for (let f = 0; f < 14; f += 1) {
          d.box(mats.laminate, [0.045, 0.5, 0.08], [o.u - 0.42 + f * 0.065, 0.42, 0.08]);
        }
        // Pot plants on the sill.
        d.at([o.u - 0.45 + i * 0.25, o.bottom, 0.06], [0, i, 0], () => addPlant(d, 0.35, 950 + i));
      });
      // Paper bats on the glass (Halloween week).
      const rand = seeded(1031);
      for (let i = 0; i < 7; i += 1) {
        const o = CLASSROOM_WINDOWS[i % 3]!;
        addBat(d, o.u + (rand() - 0.5) * 1.1, o.bottom + 0.6 + rand() * 1.1, -0.05, 0.1 + rand() * 0.06, rand() - 0.5);
      }
    });

    w.back((d, shell) => {
      addWall(shell, mats.chalkWall, hw * 2, H);
      addTrimLines(d, hw * 2, H);
      addWhiteboard(d, -1.75, 1.75, 0.9, 1.95);
      addGlassCabinet(d, 2.05, 3.95);
    });

    w.right((d, shell) => {
      addWall(shell, mats.chalkWall, hd * 2, H);
      addTrimLines(d, hd * 2, H, [[1.9, 3.1]]);
      addNoticeBoard(d, -0.7, 1.55, 1.5, 0.95);
    });

    // Back of the classroom (behind the ghost camera): a row of student cubbies with bags.
    w.front((d, shell) => {
      addWall(shell, mats.chalkWall, hw * 2, H);
      addTrimLines(d, hw * 2, H);
      addNoticeBoard(d, 1.6, 1.75, 1.8, 0.9);
      addWorldMap(d, -2.15, 1.95, 1.9, 1.0);
      const rand = seeded(1301);
      for (let i = 0; i < 6; i += 1) {
        const u = -3.4 + i * 0.5;
        d.box(mats.laminate, [0.46, 1.0, 0.4], [u, 0.5, 0.2]);
        d.box(mats.iron, [0.38, 0.38, 0.02], [u, 0.7, 0.405]);
        if (rand() < 0.6) {
          d.box(mats.books, [0.3, 0.28, 0.2], [u, 1.14, 0.2], [0, rand() - 0.5, 0], bookTints[Math.floor(rand() * bookTints.length)]);
        }
      }
    });

    // Ceiling light panels (single-sided, face down).
    for (const x of [-2.5, 0, 2.5]) {
      for (const z of [-1.4, 1.3]) {
        kit.add(mats.trim, new PlaneGeometry(0.7, 0.7), [x, H - 0.004, z], [HALF_PI, 0, 0]);
        kit.add(mats.lightPanel, new PlaneGeometry(0.6, 0.6), [x, H - 0.008, z], [HALF_PI, 0, 0]);
      }
    }

    for (const [x, z] of EXTRA_DESKS) {
      kit.at([x, 0, z], [0, 0, 0], () => addSchoolDesk(kit));
      kit.at([x + 0.1, 0, z + 0.42], [0, Math.PI + 0.12, 0], () => addSchoolChair(kit));
    }
  });
}

/** A framed classroom world map: ocean panel with simple continent shapes (local frame). */
function addWorldMap(kit: Kit, u: number, y: number, w: number, h: number) {
  const { chrome, globe, leaf, paper } = m();
  kit.box(chrome, [w + 0.06, h + 0.06, 0.02], [u, y, 0.01]);
  kit.box(globe, [w, h, 0.008], [u, y, 0.024]);
  const land: ReadonlyArray<readonly [number, number, number, number]> = [
    [-0.34, 0.18, 0.22, 0.2], // North America
    [-0.24, -0.16, 0.1, 0.26], // South America
    [0.02, 0.2, 0.12, 0.1], // Europe
    [0.04, -0.06, 0.13, 0.26], // Africa
    [0.25, 0.16, 0.3, 0.2], // Asia
    [0.36, -0.22, 0.12, 0.08], // Australia
  ];
  for (const [x, yy, sw, sh] of land) {
    kit.add(leaf, new SphereGeometry(0.5, 12, 8), [u + x * w, y + yy * h, 0.03], [0, 0, 0], {
      scale: [sw * w, sh * h, 0.004],
    });
  }
  kit.box(paper, [w * 0.3, 0.05, 0.004], [u, y + h / 2 - 0.06, 0.03]);
}

/** A paper bat silhouette on the glass (local frame). */
function addBat(kit: Kit, u: number, y: number, z: number, size: number, tilt: number) {
  const { black } = m();
  kit.at([u, y, z], [0, 0, tilt * 0.6], () => {
    kit.add(black, new SphereGeometry(size * 0.18, 8, 6), [0, 0, 0], [0, 0, 0], { scale: [1, 1.3, 0.1] });
    for (const side of [-1, 1]) {
      kit.at([side * size * 0.15, size * 0.05, 0], [0, 0, side * 0.25], () => {
        kit.box(black, [size * 0.55, size * 0.22, 0.003], [side * size * 0.27, 0, 0]);
        kit.box(black, [size * 0.3, size * 0.16, 0.003], [side * size * 0.42, -size * 0.12, 0], [0, 0, side * 0.5]);
      });
    }
  });
}

function addWhiteboard(kit: Kit, u0: number, u1: number, y0: number, y1: number) {
  const { whiteboard, chrome, black, books } = m();
  const cx = (u0 + u1) / 2;
  const cy = (y0 + y1) / 2;
  kit.box(chrome, [u1 - u0 + 0.06, y1 - y0 + 0.06, 0.025], [cx, cy, 0.012]);
  kit.box(whiteboard, [u1 - u0, y1 - y0, 0.01], [cx, cy, 0.03]);
  kit.box(chrome, [u1 - u0, 0.025, 0.07], [cx, y0 - 0.02, 0.05]);
  // Marker notes from the presentation: a title, a few lines, a box diagram.
  kit.box(black, [0.9, 0.025, 0.002], [u0 + 0.7, y1 - 0.15, 0.036]);
  for (let i = 0; i < 4; i += 1) {
    kit.box(black, [0.6 - i * 0.07, 0.012, 0.002], [u0 + 0.55, y1 - 0.32 - i * 0.1, 0.036]);
  }
  for (const [u, v] of [
    [u1 - 1.1, cy + 0.15],
    [u1 - 0.45, cy + 0.15],
    [u1 - 0.78, cy - 0.25],
  ] as const) {
    addPanelFrame(kit, u - 0.2, u + 0.2, v - 0.1, v + 0.1, black);
  }
  kit.box(books, [0.12, 0.018, 0.018], [u0 + 0.3, y0 - 0.0, 0.065], [0, 0, 0], bookTints[0]);
  kit.box(books, [0.12, 0.018, 0.018], [u0 + 0.5, y0 - 0.0, 0.065], [0, 0, 0], bookTints[1]);
}

/** White cabinet with glass doors, books and trophies; globes on top (classroom photo). */
function addGlassCabinet(kit: Kit, u0: number, u1: number) {
  const { laminate, glass, brass, globe, chrome } = m();
  const width = u1 - u0;
  const cx = (u0 + u1) / 2;
  const depth = 0.42;
  const height = 2.0;
  kit.box(laminate, [0.03, height, depth], [u0 + 0.015, height / 2, depth / 2]);
  kit.box(laminate, [0.03, height, depth], [u1 - 0.015, height / 2, depth / 2]);
  kit.box(laminate, [width, 0.03, depth], [cx, height - 0.015, depth / 2]);
  kit.box(laminate, [width, 0.75, depth], [cx, 0.375, depth / 2]);
  kit.box(laminate, [width, height, 0.02], [cx, height / 2, 0.01]);
  kit.box(chrome, [0.012, 0.7, 0.01], [cx, 0.38, depth + 0.005]);
  for (const y of [1.15, 1.55]) kit.box(laminate, [width - 0.06, 0.02, depth - 0.04], [cx, y, depth / 2]);
  addBooks(kit, u0 + 0.05, cx - 0.1, 0.765, 0.22, 611, 0.32);
  addBooks(kit, u0 + 0.05, u1 - 0.5, 1.165, 0.22, 612, 0.3);
  addBooks(kit, cx + 0.2, u1 - 0.05, 1.565, 0.22, 613, 0.3);
  // Trophies.
  for (const u of [cx + 0.15, cx + 0.45, u1 - 0.3]) {
    kit.add(brass, new CylinderGeometry(0.04, 0.05, 0.04, 12), [u, 0.79, 0.2]);
    kit.add(brass, new CylinderGeometry(0.05, 0.02, 0.1, 12), [u, 0.86, 0.2]);
  }
  kit.add(glass, new PlaneGeometry(width - 0.04, height - 0.78), [cx, 0.75 + (height - 0.78) / 2, depth + 0.005]);
  kit.box(laminate, [0.03, height - 0.78, 0.03], [cx, 0.75 + (height - 0.78) / 2, depth]);
  // Globes on top.
  const globes = Math.max(2, Math.floor(width / 0.38));
  for (let i = 0; i < globes; i += 1) {
    const u = u0 + 0.2 + i * ((width - 0.4) / (globes - 1));
    const r = 0.1 + (i % 2) * 0.02;
    kit.add(brass, new CylinderGeometry(0.05, 0.06, 0.02, 12), [u, height + 0.01, 0.2]);
    kit.add(brass, new CylinderGeometry(0.008, 0.008, 0.12, 6), [u, height + 0.07, 0.2]);
    kit.add(globe, new SphereGeometry(r, 20, 14), [u, height + 0.13 + r, 0.2], [0, 0, 0.41]);
    kit.add(brass, new TorusGeometry(r + 0.012, 0.004, 6, 24, Math.PI), [u, height + 0.13 + r, 0.2], [0, 0, 0.41 + HALF_PI]);
  }
}

function addNoticeBoard(kit: Kit, u: number, y: number, w: number, h: number) {
  const { walnut, pot, paper, books, black } = m();
  const rand = seeded(1201 + Math.round(u * 10));
  kit.box(walnut, [w + 0.05, h + 0.05, 0.025], [u, y, 0.012]);
  kit.box(pot, [w, h, 0.01], [u, y, 0.03]);
  for (let i = 0; i < 9; i += 1) {
    const pw = 0.14 + rand() * 0.12;
    const ph = 0.18 + rand() * 0.1;
    kit.box(
      rand() < 0.3 ? books : paper,
      [pw, ph, 0.003],
      [u - w / 2 + 0.15 + rand() * (w - 0.3), y - h / 2 + 0.15 + rand() * (h - 0.3), 0.037 + i * 0.0005],
      [0, 0, (rand() - 0.5) * 0.2],
      rand() < 0.3 ? bookTints[Math.floor(rand() * bookTints.length)] : undefined,
    );
  }
  addBat(kit, u + w / 2 - 0.15, y + h / 2 - 0.12, 0.04, 0.16, 0.2);
  kit.box(black, [0.02, 0.02, 0.02], [u, y + h / 2 - 0.05, 0.04]);
}

function ClassroomLights() {
  const tier = useQualityTier();
  return (
    <>
      <hemisphereLight args={[light.daySky, light.warmGround, tier === 0 ? 1.1 : 0.5]} />
      <Sun position={[-9, 4.6, -3.2]} color={light.sun} intensity={3.4} extent={7} />
      <RoomEnvironment panels={DAY_PANELS} ambient={DAY_AMBIENT} intensity={0.75} />
    </>
  );
}

export function buildClassroom() {
  return (
    <group>
      <RoomShell meshes={classroomMeshes()} bounds={ROOM_BOUNDS.classroom} />
      <ClassroomLights />
    </group>
  );
}
