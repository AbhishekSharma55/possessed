/**
 * Kit: builds detailed static geometry out of many small parts, then merges every part that
 * shares a material into ONE mesh. A room with hundreds of books, mouldings and window bars
 * therefore costs one draw call per material (AGENTS.md §6: < 150 draw calls).
 * SHARED (label `ui-kit`).
 *
 * Builders are cached by key, so a prop that appears four times shares one geometry and a
 * re-render never rebuilds it.
 */
import type { ReactElement } from "react";
import {
  BoxGeometry,
  BufferAttribute,
  Color,
  Euler,
  Matrix4,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type ColorRepresentation,
  type Material,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = readonly [number, number, number];

type Part = { geometry: BufferGeometry; tint: Color | null };

export type KitMesh = {
  material: Material;
  geometry: BufferGeometry;
  castShadow: boolean;
  receiveShadow: boolean;
};

/** Which merged meshes cast shadows: all, none, or per material. */
export type ShadowCast = boolean | ((material: Material) => boolean);

const ZERO: V3 = [0, 0, 0];
const ONE: V3 = [1, 1, 1];

const vertexColorMaterials = new WeakMap<Material, Material>();

/** The same material with vertex colours switched on (cached). Used for tinted parts. */
function withVertexColors(material: Material): Material {
  const cached = vertexColorMaterials.get(material);
  if (cached) return cached;
  const clone = material.clone();
  clone.vertexColors = true;
  clone.userData = { ...material.userData };
  vertexColorMaterials.set(material, clone);
  return clone;
}

function compose(position: V3, rotation: V3, scale: V3): Matrix4 {
  return new Matrix4().compose(
    new Vector3(...position),
    new Quaternion().setFromEuler(new Euler(...rotation)),
    new Vector3(...scale),
  );
}

export class Kit {
  private readonly groups = new Map<Material, Part[]>();
  private readonly stack: Matrix4[] = [new Matrix4()];

  /**
   * Adds `geometry` (the kit takes ownership) under the current transform.
   * `uvScale` multiplies the UVs, e.g. a plane's size in metres so textures tile per metre.
   */
  add(
    material: Material,
    geometry: BufferGeometry,
    position: V3 = ZERO,
    rotation: V3 = ZERO,
    options: { scale?: V3; tint?: ColorRepresentation; uvScale?: readonly [number, number] } = {},
  ): this {
    const { scale = ONE, tint, uvScale } = options;
    if (uvScale) {
      const uv = geometry.getAttribute("uv");
      if (uv) {
        for (let i = 0; i < uv.count; i += 1) {
          uv.setXY(i, uv.getX(i) * uvScale[0], uv.getY(i) * uvScale[1]);
        }
      }
    }
    const top = this.stack[this.stack.length - 1] ?? new Matrix4();
    geometry.applyMatrix4(top.clone().multiply(compose(position, rotation, scale)));
    const list = this.groups.get(material) ?? [];
    list.push({ geometry, tint: tint === undefined ? null : new Color(tint) });
    this.groups.set(material, list);
    return this;
  }

  /** A box of `size` centred on `position`. */
  box(
    material: Material,
    size: V3,
    position: V3,
    rotation: V3 = ZERO,
    tint?: ColorRepresentation,
  ): this {
    return this.add(material, new BoxGeometry(...size), position, rotation, { tint });
  }

  /** Runs `fn` with a local transform pushed, like a nested <group>. */
  at(position: V3, rotation: V3, fn: () => void, scale: V3 = ONE): this {
    const top = this.stack[this.stack.length - 1] ?? new Matrix4();
    this.stack.push(top.clone().multiply(compose(position, rotation, scale)));
    fn();
    this.stack.pop();
    return this;
  }

  /**
   * Merges each material's parts into one geometry.
   * `cast` decides which materials cast shadows. Every caster is drawn again in the shadow
   * pass, so small props and fine decor should not (AGENTS.md §6 draw-call budget).
   */
  meshes(cast: ShadowCast = true): KitMesh[] {
    const result: KitMesh[] = [];
    for (const [material, parts] of this.groups) {
      const tinted = parts.some((part) => part.tint !== null);
      const prepared = parts.map(({ geometry: g, tint }) => {
        for (const name of Object.keys(g.attributes)) {
          if (name !== "position" && name !== "normal" && name !== "uv") g.deleteAttribute(name);
        }
        if (tinted) {
          const color = tint ?? new Color(1, 1, 1);
          const count = g.getAttribute("position").count;
          const array = new Float32Array(count * 3);
          for (let i = 0; i < count; i += 1) {
            array[i * 3] = color.r;
            array[i * 3 + 1] = color.g;
            array[i * 3 + 2] = color.b;
          }
          g.setAttribute("color", new BufferAttribute(array, 3));
        }
        return g;
      });
      const allIndexed = prepared.every((g) => g.index !== null);
      const merged = mergeGeometries(
        allIndexed ? prepared : prepared.map((g) => (g.index ? g.toNonIndexed() : g)),
        false,
      );
      for (const g of prepared) g.dispose();
      if (!merged) continue;
      merged.computeBoundingSphere();
      const finalMaterial = tinted ? withVertexColors(material) : material;
      result.push({
        material: finalMaterial,
        geometry: merged,
        castShadow:
          material.userData.noCast !== true &&
          (typeof cast === "function" ? cast(material) : cast),
        receiveShadow: material.userData.noReceive !== true,
      });
    }
    return result;
  }
}

type KitMeshesProps = { meshes: readonly KitMesh[] };

/** Renders merged kit meshes. Geometry is shared and cached, so R3F must not dispose it. */
export function KitMeshes({ meshes }: KitMeshesProps) {
  return (
    <group dispose={null}>
      {meshes.map((mesh, index) => (
        <mesh
          key={index}
          geometry={mesh.geometry}
          material={mesh.material}
          castShadow={mesh.castShadow}
          receiveShadow={mesh.receiveShadow}
        />
      ))}
    </group>
  );
}

const cache = new Map<string, readonly KitMesh[]>();

/** Builds (once per key) and renders a kit. */
export function cachedKit(key: string, build: (kit: Kit) => void, cast: ShadowCast = true): ReactElement {
  let meshes = cache.get(key);
  if (!meshes) {
    const kit = new Kit();
    build(kit);
    meshes = kit.meshes(cast);
    cache.set(key, meshes);
  }
  return <KitMeshes meshes={meshes} />;
}

/** Small deterministic PRNG (mulberry32), so decor is the same on every load. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
