/**
 * Procedural textures, painted on a <canvas> the first time they are needed. They cost no
 * download (AGENTS.md / tech-stack.md asset budget) and stay in the palette family because
 * every colour comes from materials.ts. SHARED (label `ui-kit`).
 *
 * Every getter returns `null` where there is no 2D canvas (Node tests, jsdom), so callers
 * simply get an untextured material.
 */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from "three";
import { seeded } from "./kit";

type Paint = (ctx: CanvasRenderingContext2D, size: number) => void;

const cache = new Map<string, Texture | null>();

function canvasTexture(
  key: string,
  size: number,
  paint: Paint,
  options: { srgb?: boolean; repeat?: boolean } = {},
): Texture | null {
  if (cache.has(key)) return cache.get(key) ?? null;
  let texture: Texture | null = null;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      paint(ctx, size);
      texture = new CanvasTexture(canvas);
      if (options.srgb !== false) texture.colorSpace = SRGBColorSpace;
      if (options.repeat !== false) {
        texture.wrapS = RepeatWrapping;
        texture.wrapT = RepeatWrapping;
      }
      texture.anisotropy = 8;
    }
  }
  cache.set(key, texture);
  return texture;
}

/** `rgb(…)` string with each channel scaled by `k` (0–2). */
function shade(rgb: readonly [number, number, number], k: number, alpha = 1): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgba(${c(rgb[0])},${c(rgb[1])},${c(rgb[2])},${alpha})`;
}

export type RGB = readonly [number, number, number];

/** Grain streaks across a rectangle, running along x. */
function grain(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  x: number,
  y: number,
  w: number,
  h: number,
  base: RGB,
  strength: number,
) {
  const lines = Math.max(4, Math.round(h / 3));
  for (let i = 0; i < lines; i += 1) {
    const ly = y + rand() * h;
    ctx.strokeStyle = shade(base, rand() < 0.5 ? 1 - strength : 1 + strength * 0.6, 0.35);
    ctx.lineWidth = 0.6 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, ly);
    const wobble = (rand() - 0.5) * h * 0.15;
    ctx.bezierCurveTo(x + w * 0.3, ly + wobble, x + w * 0.7, ly - wobble, x + w, ly);
    ctx.stroke();
  }
  // A knot now and then.
  if (rand() < 0.35) {
    ctx.fillStyle = shade(base, 0.7, 0.5);
    ctx.beginPath();
    ctx.ellipse(x + rand() * w, y + h / 2, 6 + rand() * 6, h * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Oak floorboards. One texture tile = 2 m × 2 m, boards 16 cm wide, staggered joints. */
export function plankTexture(base: RGB): Texture | null {
  return canvasTexture(`planks-${base.join(",")}`, 1024, (ctx, size) => {
    const rand = seeded(11);
    const boards = 12;
    const bh = size / boards;
    for (let row = 0; row < boards; row += 1) {
      let x = -rand() * size * 0.5;
      while (x < size) {
        const length = size * (0.35 + rand() * 0.45);
        const tone = 0.82 + rand() * 0.3;
        ctx.fillStyle = shade(base, tone);
        ctx.fillRect(x, row * bh, length, bh);
        grain(ctx, rand, x, row * bh, length, bh, [base[0] * tone, base[1] * tone, base[2] * tone], 0.18);
        ctx.fillStyle = shade(base, 0.45, 0.9);
        ctx.fillRect(x, row * bh, 2, bh);
        x += length;
      }
      ctx.fillStyle = shade(base, 0.4, 0.9);
      ctx.fillRect(0, row * bh, size, 2);
    }
  });
}

/** Large-format floor tiles. One tile = 2 m × 2 m, 4 × 4 tiles with thin grout. */
export function tileTexture(base: RGB): Texture | null {
  return canvasTexture(`tiles-${base.join(",")}`, 1024, (ctx, size) => {
    const rand = seeded(23);
    const n = 4;
    const t = size / n;
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        const tone = 0.94 + rand() * 0.1;
        const gradient = ctx.createLinearGradient(i * t, j * t, (i + 1) * t, (j + 1) * t);
        gradient.addColorStop(0, shade(base, tone + 0.03));
        gradient.addColorStop(1, shade(base, tone - 0.03));
        ctx.fillStyle = gradient;
        ctx.fillRect(i * t, j * t, t, t);
        // Faint stone speckle.
        for (let k = 0; k < 260; k += 1) {
          ctx.fillStyle = shade(base, 0.8 + rand() * 0.35, 0.18);
          ctx.fillRect(i * t + rand() * t, j * t + rand() * t, 2, 2);
        }
      }
    }
    ctx.fillStyle = shade(base, 0.62);
    for (let i = 0; i <= n; i += 1) {
      ctx.fillRect(i * t - 2, 0, 4, size);
      ctx.fillRect(0, i * t - 2, size, 4);
    }
  });
}

/** Furniture wood: long grain, tiles along x. */
export function woodGrainTexture(base: RGB): Texture | null {
  return canvasTexture(`grain-${base.join(",")}`, 512, (ctx, size) => {
    const rand = seeded(5);
    ctx.fillStyle = shade(base, 1);
    ctx.fillRect(0, 0, size, size);
    for (let band = 0; band < 8; band += 1) {
      grain(ctx, rand, 0, (band * size) / 8, size, size / 8, base, 0.22);
    }
  });
}

/** A subtle mottled surface (plaster, painted walls). Tiles every metre. */
export function plasterTexture(base: RGB): Texture | null {
  return canvasTexture(`plaster-${base.join(",")}`, 512, (ctx, size) => {
    const rand = seeded(31);
    ctx.fillStyle = shade(base, 1);
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i += 1) {
      const r = 6 + rand() * 30;
      ctx.fillStyle = shade(base, 0.94 + rand() * 0.1, 0.06);
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Woven fabric: fine cross-hatch with soft variation. */
export function fabricTexture(base: RGB): Texture | null {
  return canvasTexture(`fabric-${base.join(",")}`, 256, (ctx, size) => {
    const rand = seeded(41);
    ctx.fillStyle = shade(base, 1);
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < size; i += 2) {
      ctx.fillStyle = shade(base, 0.9 + rand() * 0.12, 0.5);
      ctx.fillRect(i, 0, 1, size);
      ctx.fillStyle = shade(base, 0.88 + rand() * 0.12, 0.4);
      ctx.fillRect(0, i, size, 1);
    }
  });
}

/** A rectangular rug: border bands and a central medallion. Not tiled. */
export function rugTexture(field: RGB, border: RGB, accent: RGB): Texture | null {
  return canvasTexture(
    `rug-${field.join(",")}-${border.join(",")}`,
    1024,
    (ctx, size) => {
      const rand = seeded(57);
      ctx.fillStyle = shade(border, 1);
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = shade(accent, 0.9);
      ctx.fillRect(size * 0.06, size * 0.06, size * 0.88, size * 0.88);
      ctx.fillStyle = shade(border, 0.85);
      ctx.fillRect(size * 0.09, size * 0.09, size * 0.82, size * 0.82);
      ctx.fillStyle = shade(field, 1);
      ctx.fillRect(size * 0.13, size * 0.13, size * 0.74, size * 0.74);
      // Repeating motif in the border.
      ctx.fillStyle = shade(accent, 1, 0.8);
      for (let i = 0; i < 16; i += 1) {
        const p = size * 0.13 + (i + 0.5) * ((size * 0.74) / 16);
        for (const [x, y] of [
          [p, size * 0.11],
          [p, size * 0.89],
          [size * 0.11, p],
          [size * 0.89, p],
        ] as const) {
          ctx.beginPath();
          ctx.moveTo(x, y - 9);
          ctx.lineTo(x + 9, y);
          ctx.lineTo(x, y + 9);
          ctx.lineTo(x - 9, y);
          ctx.fill();
        }
      }
      // Field pattern: a lattice of small rosettes.
      const c = size / 2;
      for (let gx = 0; gx < 9; gx += 1) {
        for (let gy = 0; gy < 9; gy += 1) {
          const x = size * 0.17 + gx * size * 0.083;
          const y = size * 0.17 + gy * size * 0.083;
          ctx.fillStyle = shade(accent, 0.75, 0.55);
          for (let petal = 0; petal < 4; petal += 1) {
            const a = (petal * Math.PI) / 2;
            ctx.beginPath();
            ctx.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, 3, a, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // Central lozenge medallion with nested diamonds.
      const diamond = (rx: number, ry: number, fill: string) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(c, c - ry);
        ctx.lineTo(c + rx, c);
        ctx.lineTo(c, c + ry);
        ctx.lineTo(c - rx, c);
        ctx.closePath();
        ctx.fill();
      };
      diamond(size * 0.26, size * 0.3, shade(border, 0.9));
      diamond(size * 0.235, size * 0.27, shade(accent, 0.95));
      diamond(size * 0.21, size * 0.24, shade(field, 0.8));
      diamond(size * 0.12, size * 0.14, shade(accent, 0.85));
      diamond(size * 0.09, size * 0.105, shade(border, 0.95));
      diamond(size * 0.035, size * 0.04, shade(accent, 1.1));
      // Corner spandrels.
      ctx.fillStyle = shade(border, 0.9, 0.9);
      for (const [x, y] of [
        [0.13, 0.13],
        [0.87, 0.13],
        [0.13, 0.87],
        [0.87, 0.87],
      ] as const) {
        ctx.beginPath();
        ctx.arc(x * size, y * size, size * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
      // Pile noise.
      for (let i = 0; i < 9000; i += 1) {
        ctx.fillStyle = rand() < 0.5 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.04)";
        ctx.fillRect(rand() * size, rand() * size, 2, 2);
      }
    },
    { repeat: false },
  );
}

export type WindowView = "night" | "afternoon";

/**
 * What you see through a window. Used as an emissive map on a plane behind the glass.
 * - night: deep blue sky, a haloed moon, bare branches and a few lit windows far away.
 * - afternoon: low golden sun, warm haze and soft tree canopy.
 */
export function windowViewTexture(
  view: WindowView,
  colors: { sky: RGB; horizon: RGB; glow: RGB; silhouette: RGB },
): Texture | null {
  return canvasTexture(
    `view-${view}`,
    1024,
    (ctx, size) => {
      const rand = seeded(view === "night" ? 71 : 73);
      const sky = ctx.createLinearGradient(0, 0, 0, size);
      sky.addColorStop(0, shade(colors.sky, 1));
      sky.addColorStop(0.7, shade(colors.horizon, 1));
      sky.addColorStop(1, shade(colors.horizon, 1.1));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, size, size);

      const gx = view === "night" ? size * 0.68 : size * 0.3;
      const gy = view === "night" ? size * 0.22 : size * 0.55;
      const halo = ctx.createRadialGradient(gx, gy, 0, gx, gy, size * 0.55);
      halo.addColorStop(0, shade(colors.glow, 1, 1));
      halo.addColorStop(0.06, shade(colors.glow, 1, 0.9));
      halo.addColorStop(0.2, shade(colors.glow, 0.9, 0.35));
      halo.addColorStop(1, shade(colors.glow, 0.8, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);

      if (view === "night") {
        for (let i = 0; i < 160; i += 1) {
          ctx.fillStyle = `rgba(255,255,255,${0.2 + rand() * 0.5})`;
          ctx.fillRect(rand() * size, rand() * size * 0.6, 1.5, 1.5);
        }
        // Distant buildings with a few lit windows.
        for (let b = 0; b < 9; b += 1) {
          const w = size * (0.08 + rand() * 0.1);
          const x = (b / 9) * size + (rand() - 0.5) * 30;
          const h = size * (0.18 + rand() * 0.22);
          ctx.fillStyle = shade(colors.silhouette, 1);
          ctx.fillRect(x, size - h, w, h);
          for (let k = 0; k < 10; k += 1) {
            if (rand() < 0.4) {
              ctx.fillStyle = shade(colors.glow, 1.3, 0.7);
              ctx.fillRect(x + 6 + rand() * (w - 14), size - h + 10 + rand() * (h - 20), 6, 8);
            }
          }
        }
      } else {
        // Soft canopy blobs, backlit by the sun.
        for (let i = 0; i < 140; i += 1) {
          const x = rand() * size;
          const y = size * (0.35 + rand() * 0.65);
          const r = 20 + rand() * 70;
          ctx.fillStyle = shade(colors.silhouette, 0.8 + rand() * 0.5, 0.55);
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        const veil = ctx.createRadialGradient(gx, gy, 0, gx, gy, size * 0.4);
        veil.addColorStop(0, shade(colors.glow, 1.1, 0.8));
        veil.addColorStop(1, shade(colors.glow, 1, 0));
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, size, size);
      }

      // Bare branches across the glass (both views; a little eerie).
      ctx.strokeStyle = shade(colors.silhouette, 0.6, view === "night" ? 0.95 : 0.5);
      const branch = (x: number, y: number, angle: number, length: number, width: number) => {
        if (length < 12) return;
        const x2 = x + Math.cos(angle) * length;
        const y2 = y + Math.sin(angle) * length;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        branch(x2, y2, angle - 0.4 - rand() * 0.3, length * 0.7, width * 0.65);
        branch(x2, y2, angle + 0.3 + rand() * 0.3, length * 0.65, width * 0.65);
      };
      branch(size * 0.02, size * 0.15, -0.15, size * 0.22, 14);
    },
    { repeat: false },
  );
}
