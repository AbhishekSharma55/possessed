/**
 * Detailed props for `object.assetKey`. SHARED (label `ui-kit`).
 * Built from many parts with Kit and merged per material, so each prop costs only a few
 * draw calls. Conventions (unchanged from the placeholders): centred on x/z, y = 0 at the
 * object's base, facing +Z. SceneStage places and turns them.
 */
import {
  BoxGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { bookTints, interiorMaterials } from "./interior-materials";
import { cachedKit, seeded, type Kit, type V3 } from "./kit";

const HALF_PI = Math.PI / 2;
const m = () => interiorMaterials();

/** Small props receive shadows but do not cast them (each caster is drawn twice). */
const smallProp = (key: string, build: (kit: Kit) => void) => cachedKit(key, build, false);

function cylinder(
  kit: Kit,
  material: Parameters<Kit["add"]>[0],
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position: V3,
  rotation: V3 = [0, 0, 0],
  segments = 14,
) {
  kit.add(material, new CylinderGeometry(radiusTop, radiusBottom, height, segments), position, rotation);
}

// ---------------------------------------------------------------------------
// Reusable pieces (also used by the rooms for decor)
// ---------------------------------------------------------------------------

/** A row of books standing on a shelf, from x0 to x1, base at y, spines facing +Z. */
export function addBooks(kit: Kit, x0: number, x1: number, y: number, z: number, seed: number, maxHeight = 0.3) {
  const rand = seeded(seed);
  let x = x0;
  while (x < x1 - 0.03) {
    if (rand() < 0.06) {
      x += 0.06 + rand() * 0.1; // a gap
      continue;
    }
    const w = 0.022 + rand() * 0.03;
    if (x + w > x1) break;
    const h = maxHeight * (0.62 + rand() * 0.38);
    const d = 0.16 + rand() * 0.07;
    const tint = bookTints[Math.floor(rand() * bookTints.length)];
    const lean = rand() < 0.08 ? 0.12 : 0;
    kit.box(m().books, [w, h, d], [x + w / 2, y + h / 2, z - (0.24 - d) / 2], [0, 0, lean], tint);
    x += w + 0.002;
  }
}

/** Dining chair: walnut frame, velvet seat, slatted back. Seat top at 0.46 m. */
export function addDiningChair(kit: Kit) {
  const { walnut, cushion } = m();
  kit.box(walnut, [0.44, 0.04, 0.42], [0, 0.42, 0]);
  kit.box(cushion, [0.4, 0.05, 0.38], [0, 0.465, 0.01]);
  for (const x of [-0.19, 0.19]) {
    kit.box(walnut, [0.035, 0.42, 0.035], [x, 0.21, 0.18], [0.04, 0, 0]);
    kit.box(walnut, [0.035, 0.92, 0.035], [x, 0.46, -0.19], [-0.08, 0, 0]);
  }
  kit.box(walnut, [0.4, 0.09, 0.025], [0, 0.86, -0.22], [-0.08, 0, 0]);
  for (const x of [-0.1, 0, 0.1]) kit.box(walnut, [0.03, 0.32, 0.018], [x, 0.66, -0.205], [-0.08, 0, 0]);
  kit.box(walnut, [0.38, 0.025, 0.025], [0, 0.18, 0]);
}

/** School chair (classroom photo): pale wood seat and back on a bent steel frame. */
export function addSchoolChair(kit: Kit) {
  const { limedOak, chrome } = m();
  kit.box(limedOak, [0.4, 0.025, 0.4], [0, 0.45, 0]);
  kit.box(limedOak, [0.4, 0.26, 0.02], [0, 0.72, -0.2], [-0.12, 0, 0]);
  for (const x of [-0.18, 0.18]) {
    cylinder(kit, chrome, 0.011, 0.011, 0.45, [x, 0.225, 0.17], [0.06, 0, 0], 8);
    cylinder(kit, chrome, 0.011, 0.011, 0.86, [x, 0.43, -0.18], [-0.08, 0, 0], 8);
  }
}

/** Classroom desk: white laminate top, perforated grey side panels. Top at 0.75 m. */
export function addSchoolDesk(kit: Kit, width = 1.0) {
  const { laminate, iron, chrome } = m();
  kit.box(laminate, [width, 0.035, 0.6], [0, 0.735, 0]);
  kit.box(iron, [width - 0.04, 0.02, 0.56], [0, 0.705, 0]);
  for (const x of [-(width / 2 - 0.06), width / 2 - 0.06]) {
    kit.box(chrome, [0.035, 0.7, 0.5], [x, 0.36, 0]);
    kit.box(iron, [0.06, 0.03, 0.56], [x, 0.015, 0]);
  }
  kit.box(chrome, [width - 0.14, 0.28, 0.015], [0, 0.52, -0.24]);
}

/** A potted plant: terracotta pot and a fan of leaves. */
export function addPlant(kit: Kit, height: number, seed: number) {
  const { pot, leaf } = m();
  const rand = seeded(seed);
  const potH = Math.min(0.36, height * 0.28);
  cylinder(kit, pot, potH * 0.55, potH * 0.4, potH, [0, potH / 2, 0], [0, 0, 0], 16);
  const leaves = Math.round(10 + height * 14);
  for (let i = 0; i < leaves; i += 1) {
    const angle = rand() * Math.PI * 2;
    const tilt = 0.25 + rand() * 0.7;
    const len = height * (0.35 + rand() * 0.45);
    kit.at([0, potH * 0.9, 0], [0, angle, 0], () => {
      kit.add(leaf, new PlaneGeometry(len * 0.32, len, 1, 3), [0, len / 2, 0], [tilt, 0, 0]);
    });
  }
}

// ---------------------------------------------------------------------------
// Prop builders (`object.assetKey`)
// ---------------------------------------------------------------------------

/** Panelled walnut door in a painted architrave. Its back reaches 0.22 m to meet the wall. */
export function buildDoor() {
  return cachedKit("prop:door", (kit) => {
    const { walnut, trim, brass } = m();
    kit.box(walnut, [0.92, 2.08, 0.05], [0, 1.04, -0.06]);
    // Raised panels.
    for (const [y, h] of [
      [0.45, 0.6],
      [1.35, 0.9],
    ] as const) {
      for (const x of [-0.2, 0.2]) kit.box(walnut, [0.3, h, 0.02], [x, y, -0.03]);
    }
    // Architrave and jambs.
    kit.box(trim, [0.1, 2.2, 0.24], [-0.51, 1.1, -0.1]);
    kit.box(trim, [0.1, 2.2, 0.24], [0.51, 1.1, -0.1]);
    kit.box(trim, [1.12, 0.12, 0.24], [0, 2.18, -0.1]);
    // Handle and escutcheon.
    kit.box(brass, [0.04, 0.16, 0.012], [0.36, 1.0, -0.03]);
    kit.add(brass, new SphereGeometry(0.03, 12, 8), [0.36, 1.0, 0.0]);
  });
}

/** The lit kitchen seen through a doorway, set flat against the wall. */
export function buildKitchenDoorway() {
  return cachedKit("prop:kitchen-doorway", (kit) => {
    const { kitchenGlow, trim, walnut, chrome, black } = m();
    kit.add(kitchenGlow, new PlaneGeometry(1.1, 2.1), [0, 1.05, 0.01]);
    // Silhouettes of the kitchen inside: upper cabinets, a counter, a hanging pan.
    kit.box(walnut, [1.0, 0.45, 0.02], [0, 1.7, 0.025]);
    kit.box(walnut, [1.0, 0.82, 0.02], [0, 0.41, 0.025]);
    kit.box(chrome, [1.02, 0.04, 0.03], [0, 0.84, 0.03]);
    kit.box(black, [0.16, 0.02, 0.02], [0.3, 1.25, 0.03]);
    kit.add(black, new CylinderGeometry(0.1, 0.09, 0.015, 18), [0.3, 1.13, 0.03], [HALF_PI, 0, 0]);
    // Architrave.
    kit.box(trim, [0.1, 2.2, 0.06], [-0.6, 1.1, 0.03]);
    kit.box(trim, [0.1, 2.2, 0.06], [0.6, 1.1, 0.03]);
    kit.box(trim, [1.3, 0.12, 0.06], [0, 2.18, 0.03]);
  });
}

export function buildPhone() {
  return smallProp("prop:phone", (kit) => {
    const { black, screen } = m();
    kit.box(black, [0.074, 0.008, 0.152], [0, 0.004, 0]);
    kit.add(screen, new PlaneGeometry(0.066, 0.142), [0, 0.0085, 0], [-HALF_PI, 0, 0]);
  });
}

/** Walnut dining table with turned legs and a velvet runner. Top at 0.77 m. */
export function buildTable() {
  return cachedKit("prop:table", (kit) => {
    const { walnut, velvetCurtain, brass } = m();
    kit.box(walnut, [1.7, 0.045, 0.95], [0, 0.75, 0]);
    kit.box(walnut, [1.64, 0.02, 0.89], [0, 0.72, 0]);
    kit.box(walnut, [1.5, 0.09, 0.03], [0, 0.66, 0.42]);
    kit.box(walnut, [1.5, 0.09, 0.03], [0, 0.66, -0.42]);
    kit.box(walnut, [0.03, 0.09, 0.8], [0.74, 0.66, 0]);
    kit.box(walnut, [0.03, 0.09, 0.8], [-0.74, 0.66, 0]);
    for (const x of [-0.74, 0.74]) {
      for (const z of [-0.41, 0.41]) {
        cylinder(kit, walnut, 0.032, 0.022, 0.62, [x, 0.33, z]);
        kit.add(walnut, new SphereGeometry(0.038, 12, 8), [x, 0.5, z]);
        cylinder(kit, brass, 0.024, 0.024, 0.03, [x, 0.015, z]);
      }
    }
    kit.box(velvetCurtain, [1.72, 0.004, 0.32], [0, 0.775, 0]);
  });
}

export function buildChair() {
  return cachedKit("prop:chair", addDiningChair);
}

/** A walnut console with two shelves of books; its top (1.2 m) holds gifts. */
export function buildShelf() {
  return cachedKit("prop:shelf", (kit) => {
    const { walnut, brass } = m();
    kit.box(walnut, [1.34, 0.05, 0.38], [0, 1.2, 0]);
    kit.box(walnut, [1.26, 0.03, 0.34], [0, 0.66, 0]);
    kit.box(walnut, [1.26, 0.03, 0.34], [0, 0.12, 0]);
    kit.box(walnut, [0.04, 1.18, 0.36], [-0.64, 0.59, 0]);
    kit.box(walnut, [0.04, 1.18, 0.36], [0.64, 0.59, 0]);
    kit.box(walnut, [1.3, 1.1, 0.02], [0, 0.65, -0.17]);
    addBooks(kit, -0.6, 0.6, 0.135, 0.02, 301, 0.42);
    addBooks(kit, -0.6, 0.3, 0.675, 0.02, 302, 0.4);
    kit.add(brass, new SphereGeometry(0.05, 14, 10), [0.45, 0.73, 0.02]);
  });
}

/** A wrapped gift with a ribbon cross and a bow. */
export function buildGift() {
  return smallProp("prop:gift", (kit) => {
    const { giftWrap, ribbon } = m();
    kit.box(giftWrap, [0.22, 0.2, 0.22], [0, 0.1, 0]);
    kit.box(giftWrap, [0.235, 0.03, 0.235], [0, 0.205, 0]);
    kit.box(ribbon, [0.03, 0.225, 0.24], [0, 0.11, 0]);
    kit.box(ribbon, [0.24, 0.225, 0.03], [0, 0.11, 0]);
    kit.add(ribbon, new TorusGeometry(0.035, 0.01, 6, 14), [-0.03, 0.235, 0], [0, 0, 0.5]);
    kit.add(ribbon, new TorusGeometry(0.035, 0.01, 6, 14), [0.03, 0.235, 0], [0, 0, -0.5]);
  });
}

export function buildStickyNote() {
  return smallProp("prop:sticky-note", (kit) => {
    kit.box(m().stickyNote, [0.08, 0.08, 0.003], [0, 0.04, 0], [0, 0, 0.06]);
  });
}

/** A sheet of paper lying flat, with faint lines of writing. */
export function buildNote() {
  return smallProp("prop:note", (kit) => {
    const { paper, black } = m();
    kit.box(paper, [0.21, 0.003, 0.28], [0, 0.0015, 0], [0, 0.12, 0]);
    kit.at([0, 0.0032, 0], [0, 0.12, 0], () => {
      for (let i = 0; i < 9; i += 1) {
        kit.box(black, [0.13 + ((i * 37) % 5) * 0.008, 0.0004, 0.003], [-0.01, 0, -0.1 + i * 0.022]);
      }
    });
  });
}

/** Chesterfield-style velvet sofa with rolled arms, cushions and brass feet. Seat at 0.42 m. */
export function buildSofa() {
  return cachedKit("prop:sofa", (kit) => {
    const { sofaVelvet, cushion, brass } = m();
    kit.box(sofaVelvet, [1.9, 0.26, 0.86], [0, 0.22, 0]);
    // Seat cushions.
    for (const x of [-0.45, 0.45]) {
      kit.add(sofaVelvet, new BoxGeometry(0.88, 0.1, 0.66, 2, 1, 2), [x, 0.4, 0.06]);
    }
    // Back with buttoned rolls.
    kit.box(sofaVelvet, [1.9, 0.5, 0.2], [0, 0.6, -0.33]);
    kit.add(sofaVelvet, new CapsuleGeometry(0.1, 1.7, 4, 12), [0, 0.85, -0.33], [0, 0, HALF_PI]);
    // Rolled arms.
    for (const x of [-0.9, 0.9]) {
      kit.box(sofaVelvet, [0.18, 0.38, 0.86], [x, 0.35, 0]);
      kit.add(sofaVelvet, new CapsuleGeometry(0.11, 0.66, 4, 12), [x, 0.56, 0], [HALF_PI, 0, 0]);
    }
    // Throw cushions.
    kit.box(cushion, [0.4, 0.38, 0.12], [-0.6, 0.6, -0.18], [-0.25, 0.25, 0.05]);
    kit.box(cushion, [0.36, 0.34, 0.12], [0.62, 0.58, -0.18], [-0.25, -0.3, -0.05]);
    for (const x of [-0.85, 0.85]) {
      for (const z of [-0.36, 0.36]) cylinder(kit, brass, 0.03, 0.02, 0.09, [x, 0.045, z]);
    }
  });
}

/** Wooden bookshelf speaker with a woven grille, on a small wall bracket. */
export function buildSpeaker() {
  return smallProp("prop:speaker", (kit) => {
    const { walnut, black, brass, seat } = m();
    kit.box(walnut, [0.26, 0.4, 0.24], [0, 0.2, 0]);
    kit.box(seat, [0.22, 0.36, 0.01], [0, 0.2, 0.121]);
    kit.add(black, new CylinderGeometry(0.075, 0.075, 0.012, 20), [0, 0.15, 0.125], [HALF_PI, 0, 0]);
    kit.add(black, new CylinderGeometry(0.03, 0.03, 0.012, 16), [0, 0.31, 0.125], [HALF_PI, 0, 0]);
    // Wall bracket below it.
    kit.box(walnut, [0.4, 0.03, 0.3], [0, -0.015, -0.02]);
    kit.box(brass, [0.02, 0.16, 0.2], [-0.15, -0.1, -0.06]);
    kit.box(brass, [0.02, 0.16, 0.2], [0.15, -0.1, -0.06]);
  });
}

/** A brass wall clock. Its hands are frozen at 11:47, the frozen moment. */
export function buildClock() {
  return smallProp("prop:clock", (kit) => {
    const { brass, paper, black } = m();
    const minute = (47 / 60) * Math.PI * 2;
    const hour = ((11 + 47 / 60) / 12) * Math.PI * 2;
    kit.add(paper, new CylinderGeometry(0.23, 0.23, 0.03, 40), [0, 0, 0.02], [HALF_PI, 0, 0]);
    kit.add(brass, new TorusGeometry(0.235, 0.025, 10, 48), [0, 0, 0.04]);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const long = i % 3 === 0;
      kit.box(
        black,
        [0.012, long ? 0.045 : 0.025, 0.004],
        [Math.sin(a) * 0.19, Math.cos(a) * 0.19, 0.037],
        [0, 0, -a],
      );
    }
    // Hands turn clockwise as seen from the front (+Z).
    kit.at([0, 0, 0.042], [0, 0, -hour], () => kit.box(black, [0.016, 0.12, 0.004], [0, 0.05, 0]));
    kit.at([0, 0, 0.047], [0, 0, -minute], () => kit.box(black, [0.01, 0.17, 0.004], [0, 0.075, 0]));
    kit.add(brass, new CylinderGeometry(0.012, 0.012, 0.012, 12), [0, 0, 0.05], [HALF_PI, 0, 0]);
  });
}

/** A ribbed pumpkin with a glowing carved face. */
export function buildJackOLantern() {
  return smallProp("prop:jack-o-lantern", (kit) => {
    const { pumpkin, pumpkinGlow, leaf } = m();
    const lobes = 9;
    for (let i = 0; i < lobes; i += 1) {
      const a = (i / lobes) * Math.PI * 2;
      kit.add(
        pumpkin,
        new SphereGeometry(0.09, 14, 10),
        [Math.sin(a) * 0.07, 0.12, Math.cos(a) * 0.07],
        [0, a, 0],
        { scale: [0.75, 1.25, 1.1] },
      );
    }
    cylinder(kit, leaf, 0.012, 0.018, 0.07, [0.005, 0.255, 0], [0.15, 0, 0.2], 6);
    // Carved face: glowing triangles and a jagged grin on the front.
    const tri = () => {
      const s = new Shape();
      s.moveTo(-0.025, -0.018);
      s.lineTo(0.025, -0.018);
      s.lineTo(0, 0.022);
      return new ShapeGeometry(s);
    };
    kit.add(pumpkinGlow, tri(), [-0.045, 0.15, 0.158], [-0.15, 0, 0]);
    kit.add(pumpkinGlow, tri(), [0.045, 0.15, 0.158], [-0.15, 0, 0]);
    const grin = new Shape();
    grin.moveTo(-0.07, 0.01);
    for (let i = 0; i <= 6; i += 1) grin.lineTo(-0.07 + i * (0.14 / 6), i % 2 ? -0.005 : 0.012);
    grin.lineTo(0.06, -0.025);
    grin.lineTo(-0.06, -0.025);
    kit.add(pumpkinGlow, new ShapeGeometry(grin), [0, 0.085, 0.16], [0.1, 0, 0]);
  });
}

/** A brass candlestick with a still flame. SceneStage adds the light. */
export function buildCandle() {
  return smallProp("prop:candle", (kit) => {
    const { brass, wax, flame } = m();
    cylinder(kit, brass, 0.055, 0.065, 0.015, [0, 0.0075, 0], [0, 0, 0], 20);
    cylinder(kit, brass, 0.012, 0.02, 0.07, [0, 0.05, 0], [0, 0, 0], 12);
    cylinder(kit, brass, 0.03, 0.02, 0.015, [0, 0.09, 0], [0, 0, 0], 16);
    cylinder(kit, wax, 0.018, 0.019, 0.16, [0, 0.175, 0], [0, 0, 0], 14);
    kit.add(flame, new SphereGeometry(0.012, 10, 8), [0, 0.272, 0], [0, 0, 0], { scale: [1, 2.2, 1] });
  });
}

/** A coat hanging on a hook; the origin is the hook. */
export function buildCoat() {
  return smallProp("prop:coat", (kit) => {
    const { giftWrap, brass } = m();
    kit.add(giftWrap, new CapsuleGeometry(0.16, 0.5, 4, 12), [0, -0.42, 0.06], [0, 0, 0], {
      scale: [1.2, 1, 0.45],
    });
    kit.box(brass, [0.02, 0.05, 0.06], [0, 0, 0.03]);
  });
}

/** Aluminium laptop, lid open, screen lit. */
export function buildLaptop() {
  return smallProp("prop:laptop", (kit) => {
    const { chrome, black, screen } = m();
    kit.box(chrome, [0.32, 0.016, 0.22], [0, 0.008, 0]);
    kit.box(black, [0.28, 0.002, 0.1], [0, 0.017, -0.03]);
    kit.at([0, 0.016, -0.11], [-0.28, 0, 0], () => {
      kit.box(chrome, [0.32, 0.215, 0.008], [0, 0.108, -0.004]);
      kit.add(screen, new PlaneGeometry(0.29, 0.18), [0, 0.11, 0.001]);
    });
  });
}

/** A school desk; the top is at 0.75 m. */
export function buildDesk() {
  return cachedKit("prop:desk", (kit) => addSchoolDesk(kit));
}
