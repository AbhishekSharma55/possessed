// A stylised mannequin frozen mid-gesture. Glows on hover; clicking selects it.
import { Html } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { Vec3 } from "@possessed/scene-schema";
import { useState } from "react";
import { Card } from "@/design-system";
import { isSittingPose, mannequinColour } from "./asset-registry";
import { palette } from "./materials";

export type CharacterFigureProps = {
  name: string;
  tagline: string;
  modelKey: string;
  pose: string;
  position: Vec3;
  /** Faint glow showing the figure can be possessed. */
  possessable?: boolean;
  /** Dimmed figures are seen by someone else, not by the possessed character. */
  dimmed?: boolean;
  onSelect?: () => void;
};

export function CharacterFigure({
  name,
  tagline,
  modelKey,
  pose,
  position,
  possessable = false,
  dimmed = false,
  onSelect,
}: CharacterFigureProps) {
  const [hovered, setHovered] = useState(false);
  const sitting = isSittingPose(pose);
  const bodyHeight = sitting ? 0.55 : 0.9;
  const hipY = sitting ? 0.45 : 0.85;
  const colour = mannequinColour(modelKey);
  const glow = possessable ? (hovered ? 0.9 : 0.25) : 0;

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(true);
    if (possessable) document.body.style.cursor = "pointer";
  };
  const handleOut = () => {
    setHovered(false);
    document.body.style.cursor = "";
  };
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = "";
    onSelect?.();
  };

  return (
    <group position={position} onPointerOver={handleOver} onPointerOut={handleOut} onClick={handleClick}>
      {/* Legs / seat */}
      <mesh position={[0, hipY / 2, 0]}>
        <capsuleGeometry args={[0.12, Math.max(hipY - 0.24, 0.05), 6, 12]} />
        <meshStandardMaterial
          color={colour}
          emissive={palette.ecto}
          emissiveIntensity={glow}
          transparent={dimmed}
          opacity={dimmed ? 0.35 : 1}
          roughness={0.6}
        />
      </mesh>
      {/* Torso */}
      <mesh position={[0, hipY + bodyHeight / 2, 0]}>
        <capsuleGeometry args={[0.2, bodyHeight - 0.2, 8, 16]} />
        <meshStandardMaterial
          color={colour}
          emissive={palette.ecto}
          emissiveIntensity={glow}
          transparent={dimmed}
          opacity={dimmed ? 0.35 : 1}
          roughness={0.6}
        />
      </mesh>
      {/* Head */}
      <mesh position={[0, hipY + bodyHeight + 0.18, 0]}>
        <sphereGeometry args={[0.15, 20, 16]} />
        <meshStandardMaterial
          color={palette.bone}
          emissive={palette.ecto}
          emissiveIntensity={glow}
          transparent={dimmed}
          opacity={dimmed ? 0.35 : 1}
          roughness={0.5}
        />
      </mesh>
      {hovered && possessable && (
        <Html position={[0, hipY + bodyHeight + 0.6, 0]} center distanceFactor={7} zIndexRange={[20, 10]}>
          <Card variant="character" title={name}>
            {tagline}
          </Card>
        </Html>
      )}
    </group>
  );
}
