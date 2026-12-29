import { useMemo } from "react";
import { Mesh, PCFShadowMap, type Object3D } from "three";
import { useGLTF } from "@react-three/drei";
import { assets } from "@/config/project";
import type { WorldMetadata } from "@/lib/world-metadata";
import { ExplorerPreview } from "@/features/player/ExplorerPreview";

export const shadows = { type: PCFShadowMap };
function prepare(source: Object3D) {
  const scene = source.clone();
  scene.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const ground = /^(Terrain_Sand|Plaza_Paving|Road_)/.test(child.name);
    child.receiveShadow = ground || /House|MarketStall/.test(child.name);
    child.castShadow = !ground && !/Bush|Pebble|Grass/.test(child.name);
  });
  return scene;
}

export function DesertWorld({ meta }: { meta: WorldMetadata }) {
  const [world, explorer] = useGLTF([assets.world, assets.explorer], false, false);
  const scene = useMemo(() => prepare(world.scene), [world.scene]);
  return (
    <>
      <hemisphereLight args={["#e3f2ff", "#f0d5b8", 1.95]} />
      <directionalLight
        position={[-24, 42, 21]}
        color="#fff0d8"
        intensity={2.45}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-near={0.5}
        shadow-camera-far={115}
        shadow-normalBias={0.025}
        shadow-bias={-0.00015}
      />
      <primitive object={scene} dispose={null} />
      <ExplorerPreview model={explorer.scene} clips={explorer.animations} meta={meta} />
    </>
  );
}
