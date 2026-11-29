/**
 * Realistic interior and figure materials (PBR + procedural textures). SHARED (label `ui-kit`).
 *
 * No new hex values: every colour is a palette or emotion-tint colour from materials.ts,
 * mixed with `mix()`. Created lazily on first use, because textures need a canvas.
 */
import {
  Color,
  DoubleSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SRGBColorSpace,
  type Material,
  type Texture,
} from "three";
import { emotionTints, mix, paletteColor, type PaletteName } from "./materials";
import {
  fabricTexture,
  plankTexture,
  plasterTexture,
  rugTexture,
  tileTexture,
  windowViewTexture,
  woodGrainTexture,
  type RGB,
} from "./textures";

/** sRGB 0–255 channels of a three.js colour (for painting canvas textures). */
function rgb(color: Color): RGB {
  const c = color.clone().convertLinearToSRGB();
  return [c.r * 255, c.g * 255, c.b * 255];
}

function emotion(name: keyof typeof emotionTints): Color {
  return new Color(emotionTints[name]);
}

/** `a` moved `t` of the way to `b`. */
function lerp(a: Color, b: Color, t: number): Color {
  return a.clone().lerp(b, t);
}

const VOID = paletteColor("void");
const tone = {
  oak: mix("candle", "void", 0.42),
  walnut: mix("candle", "void", 0.7),
  limedOak: lerp(mix("candle", "bone", 0.55), VOID, 0.12),
  slateWall: lerp(mix("mist", "void", 0.42), emotion("hurt"), 0.18),
  slatePanel: lerp(mix("mist", "void", 0.3), emotion("hurt"), 0.16),
  chalkWall: lerp(paletteColor("bone"), paletteColor("mist"), 0.1),
  ceiling: paletteColor("bone"),
  tile: lerp(mix("mist", "bone", 0.45), VOID, 0.05),
  velvet: mix("curse", "void", 0.38),
  terracotta: lerp(mix("curse", "candle", 0.5), paletteColor("bone"), 0.12),
  sofaVelvet: lerp(emotion("uneasy"), VOID, 0.45),
  brass: mix("candle", "bone", 0.3),
  iron: mix("void", "mist", 0.18),
  leaf: lerp(emotion("distracted"), VOID, 0.35),
  pot: lerp(mix("curse", "candle", 0.6), VOID, 0.25),
  rugField: lerp(paletteColor("curse"), VOID, 0.45),
  rugBorder: lerp(emotion("hurt"), VOID, 0.55),
  rugAccent: mix("candle", "void", 0.3),
  nightSky: lerp(emotion("hurt"), VOID, 0.8),
  nightHorizon: lerp(emotion("uneasy"), VOID, 0.6),
  moon: paletteColor("truth"),
  nightSilhouette: lerp(VOID, emotion("hurt"), 0.1),
  daySky: lerp(paletteColor("truth"), emotion("anxious"), 0.25),
  dayHorizon: mix("truth", "candle", 0.35),
  sun: paletteColor("truth"),
  canopy: lerp(emotion("distracted"), paletteColor("candle"), 0.25),
};

/** Book-spine colours (vertex tints on the shared book material). */
export const bookTints: readonly Color[] = [
  mix("curse", "void", 0.2),
  lerp(emotion("hurt"), VOID, 0.3),
  lerp(emotion("distracted"), VOID, 0.3),
  mix("candle", "void", 0.35),
  mix("bone", "mist", 0.2),
  lerp(emotion("uneasy"), VOID, 0.2),
  lerp(emotion("defensive"), VOID, 0.15),
  lerp(emotion("anxious"), VOID, 0.35),
  mix("truth", "candle", 0.25),
];

function textured(
  map: Texture | null,
  fallback: Color,
  options: { roughness: number; metalness?: number; bump?: number; repeat?: readonly [number, number] },
): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    color: map ? new Color(1, 1, 1) : fallback,
    roughness: options.roughness,
    metalness: options.metalness ?? 0,
  });
  if (map) {
    material.map = map;
    if (options.bump) {
      material.bumpMap = map;
      material.bumpScale = options.bump;
    }
  }
  return material;
}

function plain(color: Color, roughness: number, metalness = 0): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness, metalness });
}

/** Light-emitting surfaces. Colour above 1 so bloom picks them up. */
function glowing(color: Color, strength: number, map: Texture | null = null): MeshBasicMaterial {
  const material = new MeshBasicMaterial({ color: color.clone().multiplyScalar(strength) });
  if (map) {
    map.colorSpace = SRGBColorSpace;
    material.map = map;
  }
  material.userData = { noCast: true, noReceive: true };
  return material;
}

function noShadow<T extends Material>(material: T): T {
  material.userData = { ...material.userData, noCast: true };
  return material;
}

function buildInterior() {
  const plaster = (c: Color) => textured(plasterTexture(rgb(c)), c, { roughness: 0.92 });
  return {
    // Floors
    oakFloor: noShadow(textured(plankTexture(rgb(tone.oak)), tone.oak, { roughness: 0.55, bump: 0.6 })),
    tileFloor: noShadow(textured(tileTexture(rgb(tone.tile)), tone.tile, { roughness: 0.35, bump: 0.3 })),
    // Walls and ceiling (single-sided planes: walls must still block sunlight for shadows)
    slateWall: Object.assign(plaster(tone.slateWall), { shadowSide: DoubleSide }),
    slatePanel: plain(tone.slatePanel, 0.7),
    chalkWall: Object.assign(plaster(tone.chalkWall), { shadowSide: DoubleSide }),
    ceiling: noShadow(plain(tone.ceiling, 0.95)),
    trim: plain(lerp(paletteColor("bone"), VOID, 0.06), 0.5),
    // Wood
    oak: textured(woodGrainTexture(rgb(tone.oak)), tone.oak, { roughness: 0.6, bump: 0.3 }),
    walnut: textured(woodGrainTexture(rgb(tone.walnut)), tone.walnut, { roughness: 0.45, bump: 0.3 }),
    limedOak: textured(woodGrainTexture(rgb(tone.limedOak)), tone.limedOak, { roughness: 0.6 }),
    laminate: plain(lerp(paletteColor("bone"), paletteColor("mist"), 0.06), 0.4),
    // Textiles
    velvetCurtain: Object.assign(
      textured(fabricTexture(rgb(tone.velvet)), tone.velvet, { roughness: 0.85 }),
      { side: DoubleSide },
    ),
    linenCurtain: Object.assign(
      textured(fabricTexture(rgb(tone.terracotta)), tone.terracotta, { roughness: 0.9 }),
      { side: DoubleSide, transparent: true, opacity: 0.92 },
    ),
    sofaVelvet: textured(fabricTexture(rgb(tone.sofaVelvet)), tone.sofaVelvet, { roughness: 0.8 }),
    cushion: textured(fabricTexture(rgb(tone.velvet)), tone.velvet, { roughness: 0.85 }),
    rug: noShadow(
      textured(rugTexture(rgb(tone.rugField), rgb(tone.rugBorder), rgb(tone.rugAccent)), tone.rugField, {
        roughness: 1,
      }),
    ),
    seat: plain(lerp(mix("mist", "void", 0.6), emotion("hurt"), 0.1), 0.85),
    // Metals and glass
    brass: plain(tone.brass, 0.3, 1),
    iron: plain(tone.iron, 0.45, 0.7),
    chrome: plain(mix("mist", "bone", 0.4), 0.2, 1),
    glass: noShadow(
      new MeshStandardMaterial({
        color: mix("mist", "truth", 0.6),
        roughness: 0.05,
        metalness: 0.1,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      }),
    ),
    // Light sources
    nightView: glowing(new Color(1, 1, 1), 1.1, windowViewTexture("night", {
      sky: rgb(tone.nightSky),
      horizon: rgb(tone.nightHorizon),
      glow: rgb(tone.moon),
      silhouette: rgb(tone.nightSilhouette),
    })),
    dayView: glowing(new Color(1, 1, 1), 1.5, windowViewTexture("afternoon", {
      sky: rgb(tone.daySky),
      horizon: rgb(tone.dayHorizon),
      glow: rgb(tone.sun),
      silhouette: rgb(tone.canopy),
    })),
    lightPanel: glowing(paletteColor("truth"), 2.4),
    warmBulb: glowing(mix("candle", "truth", 0.5), 6),
    lampShade: noShadow(
      new MeshStandardMaterial({
        color: mix("truth", "candle", 0.3),
        emissive: mix("candle", "truth", 0.4),
        emissiveIntensity: 1.2,
        roughness: 0.9,
        side: DoubleSide,
      }),
    ),
    kitchenGlow: glowing(mix("candle", "truth", 0.35), 1.6),
    // Decor
    books: plain(new Color(1, 1, 1), 0.75),
    paper: plain(mix("truth", "bone", 0.3), 0.9),
    whiteboard: plain(paletteColor("truth"), 0.15),
    leaf: Object.assign(plain(tone.leaf, 0.7), { side: DoubleSide }),
    pot: plain(tone.pot, 0.85),
    frameArt: plain(lerp(emotion("hurt"), emotion("happy"), 0.4), 0.6),
    globe: plain(lerp(emotion("anxious"), emotion("hurt"), 0.4), 0.35),
    pumpkin: new MeshStandardMaterial({
      color: mix("candle", "curse", 0.25),
      roughness: 0.55,
      emissive: paletteColor("candle"),
      emissiveIntensity: 0.05,
    }),
    pumpkinGlow: glowing(mix("candle", "truth", 0.25), 4),
    wax: plain(mix("truth", "bone", 0.4), 0.6),
    flame: glowing(mix("candle", "truth", 0.4), 8),
    screen: glowing(lerp(paletteColor("ecto"), paletteColor("truth"), 0.6), 1.6),
    black: plain(lerp(VOID, paletteColor("mist"), 0.05), 0.35, 0.3),
    giftWrap: plain(lerp(paletteColor("curse"), VOID, 0.1), 0.45, 0.2),
    ribbon: plain(tone.brass, 0.3, 0.8),
    stickyNote: plain(mix("candle", "truth", 0.45), 0.8),
  };
}

export type InteriorMaterials = ReturnType<typeof buildInterior>;
let interior: InteriorMaterials | null = null;

/** The shared interior materials (built on first call). Never mutate; clone first. */
export function interiorMaterials(): InteriorMaterials {
  interior ??= buildInterior();
  return interior;
}

// ---------------------------------------------------------------------------
// Figures (clothing, skin, hair). Clothing differs per model key; perspectives never do
// (ADR-0003: perspectives differ by information and assumptions only).
// ---------------------------------------------------------------------------

export type Outfit = {
  skin: Color;
  hair: Color;
  top: Color;
  bottom: Color;
  shoes: Color;
  /** Long outer layer (coat, cardigan) in this colour, if any. */
  outer?: Color;
};

const skin = {
  warm: lerp(mix("candle", "bone", 0.5), mix("candle", "void", 0.55), 0.35),
  deep: lerp(mix("candle", "bone", 0.35), VOID, 0.45),
  light: lerp(mix("candle", "bone", 0.62), mix("candle", "void", 0.4), 0.2),
};
const hair = {
  black: lerp(VOID, paletteColor("candle"), 0.06),
  brown: mix("candle", "void", 0.78),
};
const p = (name: PaletteName) => paletteColor(name);

export const outfits = {
  coat: {
    skin: skin.warm,
    hair: hair.black,
    top: lerp(p("bone"), p("mist"), 0.2),
    bottom: lerp(emotion("hurt"), VOID, 0.6),
    shoes: lerp(VOID, p("mist"), 0.1),
    outer: lerp(p("curse"), VOID, 0.25),
  },
  casualF: {
    skin: skin.light,
    hair: hair.brown,
    top: lerp(emotion("happy"), p("curse"), 0.25),
    bottom: lerp(emotion("hurt"), VOID, 0.35),
    shoes: lerp(p("bone"), p("mist"), 0.15),
  },
  studentF: {
    skin: skin.deep,
    hair: hair.black,
    top: lerp(p("bone"), p("truth"), 0.5),
    bottom: lerp(VOID, p("mist"), 0.2),
    shoes: lerp(VOID, p("mist"), 0.1),
    outer: lerp(emotion("uneasy"), VOID, 0.25),
  },
  casualM: {
    skin: skin.deep,
    hair: hair.black,
    top: lerp(emotion("distracted"), VOID, 0.25),
    bottom: lerp(mix("candle", "void", 0.55), p("mist"), 0.2),
    shoes: mix("candle", "void", 0.75),
  },
  hoodieM: {
    skin: skin.warm,
    hair: hair.black,
    top: lerp(p("mist"), VOID, 0.45),
    bottom: lerp(emotion("hurt"), VOID, 0.55),
    shoes: lerp(p("bone"), p("mist"), 0.1),
  },
  studentM: {
    skin: skin.light,
    hair: hair.brown,
    top: lerp(emotion("anxious"), p("truth"), 0.45),
    bottom: lerp(VOID, emotion("hurt"), 0.25),
    shoes: lerp(VOID, p("mist"), 0.1),
  },
} satisfies Record<string, Outfit>;

export type OutfitName = keyof typeof outfits;

export type FigureMaterials = {
  skin: MeshStandardMaterial;
  hair: MeshStandardMaterial;
  top: MeshStandardMaterial;
  bottom: MeshStandardMaterial;
  shoes: MeshStandardMaterial;
  outer: MeshStandardMaterial;
  eyes: MeshStandardMaterial;
};

const figureCache = new Map<OutfitName, FigureMaterials>();

/** Shared materials for one outfit (built once). */
export function figureMaterials(name: OutfitName): FigureMaterials {
  const cached = figureCache.get(name);
  if (cached) return cached;
  const outfit: Outfit = outfits[name];
  const cloth = (c: Color, roughness = 0.85) =>
    textured(fabricTexture(rgb(c)), c, { roughness });
  const built: FigureMaterials = {
    skin: plain(outfit.skin, 0.55),
    hair: plain(outfit.hair, 0.5, 0.05),
    top: cloth(outfit.top),
    bottom: cloth(outfit.bottom, 0.9),
    shoes: plain(outfit.shoes, 0.4, 0.1),
    outer: cloth(outfit.outer ?? outfit.top, 0.8),
    eyes: plain(outfit.hair, 0.5, 0.05),
  };
  // Eyes, lips and brows share the hair material: one draw call less per figure.
  built.eyes = built.hair;
  figureCache.set(name, built);
  return built;
}
