import { useLoader } from "@react-three/fiber";
import { Suspense, useMemo } from "react";
import { Mesh, type Material } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { resolveAsset, type ResolvedAsset } from "./asset-registry";
import { DEFAULT_POSE, resolvePose } from "./poses";

/** Resolves an asset key (memoised). Unknown keys resolve to the fallback. */
export function useAsset(key: string): ResolvedAsset {
  return useMemo(() => resolveAsset(key), [key]);
}

type AssetProps = {
  assetKey: string;
  /** Pose key for models. Ignored by rooms and props. */
  pose?: string;
  material?: Material;
};

/** Renders any registered asset key: primitive placeholder or `.glb`. */
export function Asset({ assetKey, pose = DEFAULT_POSE, material }: AssetProps) {
  const { entry } = useAsset(assetKey);
  const resolvedPose = resolvePose(pose);

  if (entry.kind === "primitive") {
    return entry.build(material ? { pose: resolvedPose, material } : { pose: resolvedPose });
  }
  return (
    <Suspense fallback={null}>
      <GlbAsset url={entry.url} material={material} />
    </Suspense>
  );
}

type GlbAssetProps = {
  url: string;
  material: Material | undefined;
};

// TODO(A5): when the first Draco-compressed .glb lands, configure DRACOLoader
// with a self-hosted decoder (public/draco/) via useLoader's extensions argument,
// and map pose keys to animation clips.
function GlbAsset({ url, material }: GlbAssetProps) {
  const gltf = useLoader(GLTFLoader, url);
  const scene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    if (material) {
      clone.traverse((object) => {
        if (object instanceof Mesh) object.material = material;
      });
    }
    return clone;
  }, [gltf, material]);
  return <primitive object={scene} />;
}
