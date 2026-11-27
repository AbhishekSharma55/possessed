import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Color, Mesh, MeshStandardMaterial, type Group, type Material } from "three";
import { duration } from "@/design-system";
import { Asset } from "./Asset";
import { palette } from "./materials";
import type { Vec3 } from "./poses";
import { useCalmMode } from "./use-calm-mode";

const GLOW_INTENSITY = 0.55;
const ECTO = new Color(palette.ecto);

type PointerHandler = (event: ThreeEvent<PointerEvent>) => void;
type ClickHandler = (event: ThreeEvent<MouseEvent>) => void;

type CharacterFigureProps = {
  /** `character.modelKey`, e.g. "mannequin-f-coat". */
  modelKey: string;
  /** `character.pose`, e.g. "walking-coat-in-hand". */
  pose: string;
  /** `character.position`, metres. */
  position: Vec3;
  /** Facing, radians around Y. 0 faces +Z (towards the default camera). */
  rotationY?: number;
  /** Ecto hover glow. Fades in `duration.hover`; snaps in calm mode. */
  glow?: boolean;
  onPointerOver?: PointerHandler;
  onPointerOut?: PointerHandler;
  onClick?: ClickHandler;
};

/**
 * A frozen, clothed figure with an optional hover glow and pointer handlers.
 * Takes plain props, not `Scene` types, and never reads belief data
 * (AGENTS.md §6). The hover card is a feature concern (ghost-view, A2).
 */
export function CharacterFigure({
  modelKey,
  pose,
  position,
  rotationY = 0,
  glow = false,
  onPointerOver,
  onPointerOut,
  onClick,
}: CharacterFigureProps) {
  const calm = useCalmMode();
  const group = useRef<Group>(null);
  // Per-figure clones of every material in the model, so one figure's glow never lights
  // up another. Collected lazily (glTF models arrive after Suspense).
  const clones = useRef(new Map<Material, MeshStandardMaterial>());
  const intensity = useRef(0);

  const target = glow ? GLOW_INTENSITY : 0;
  const targetRef = useRef(target);
  targetRef.current = target;

  useEffect(() => {
    const owned = clones.current;
    return () => {
      for (const clone of owned.values()) clone.dispose();
      owned.clear();
    };
  }, []);

  useFrame((_, delta) => {
    const current = intensity.current;
    const wanted = targetRef.current;
    if (current === wanted || !group.current) return;
    // Calm-mode branch: no fade, the glow simply switches.
    const step = calm ? Number.POSITIVE_INFINITY : (GLOW_INTENSITY * delta * 1000) / duration.hover;
    const next = current < wanted ? Math.min(wanted, current + step) : Math.max(wanted, current - step);
    intensity.current = next;
    group.current.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const material = object.material as Material;
      if (!(material instanceof MeshStandardMaterial)) return;
      if (material.userData.glowClone === true) {
        material.emissiveIntensity = next;
        return;
      }
      let clone = clones.current.get(material);
      if (!clone) {
        clone = material.clone();
        clone.emissive.copy(ECTO);
        clone.userData = { ...material.userData, glowClone: true };
        clones.current.set(material, clone);
      }
      object.material = clone;
      clone.emissiveIntensity = next;
    });
  });

  return (
    <group
      ref={group}
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onClick={onClick}
    >
      <Asset assetKey={modelKey} pose={pose} />
    </group>
  );
}
