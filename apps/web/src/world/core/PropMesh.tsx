// One scene object rendered from its asset key.
import type { Vec3 } from "@possessed/scene-schema";
import { useAsset } from "./asset-registry";
import { palette } from "./materials";

/** How perception treats an object: sharp and bright, normal, or hidden in fog (still in the graph). */
export type PropLook = "focus" | "normal" | "fogged";

export type PropMeshProps = {
  assetKey: string;
  position: Vec3;
  look?: PropLook;
};

export function PropMesh({ assetKey, position, look = "normal" }: PropMeshProps) {
  const asset = useAsset(assetKey);
  const [w, h, d] = asset.size;
  const y = asset.sitsOnFloor ? position[1] + h / 2 : position[1];
  const opacity = look === "fogged" ? 0.18 : 1;
  const emissiveIntensity = asset.emissive === undefined ? 0 : look === "fogged" ? 0.1 : look === "focus" ? 1.4 : 0.8;
  const colour = look === "fogged" ? palette.mist : asset.colour;

  return (
    <mesh position={[position[0], y, position[2]]} castShadow={false} receiveShadow={false}>
      {asset.shape === "cylinder" && <cylinderGeometry args={[w / 2, w / 2, h, 20]} />}
      {asset.shape === "sphere" && <sphereGeometry args={[w / 2, 20, 16]} />}
      {asset.shape === "cone" && <coneGeometry args={[w / 2, h, 16]} />}
      {(asset.shape === "box" || asset.shape === "flat") && <boxGeometry args={[w, Math.max(h, 0.004), d]} />}
      <meshStandardMaterial
        color={colour}
        emissive={asset.emissive ?? palette.void}
        emissiveIntensity={emissiveIntensity}
        roughness={0.85}
        transparent={look === "fogged"}
        opacity={opacity}
      />
    </mesh>
  );
}
