import { useMemo, useLayoutEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { AnimationMixer, Mesh, type AnimationClip, type Object3D } from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import type { WorldMetadata } from "@/lib/world-metadata";

export function ExplorerPreview({
  model,
  clips,
  meta,
}: {
  model: Object3D;
  clips: AnimationClip[];
  meta: WorldMetadata;
}) {
  const actor = useMemo(() => {
    const root = clone(model);
    root.traverse((child) => {
      if (child instanceof Mesh) child.castShadow = true;
    });
    return root;
  }, [model]);
  const mixer = useMemo(() => new AnimationMixer(actor), [actor]);
  useLayoutEffect(() => {
    const idle = clips.find((c) => c.name === "Idle");
    if (!idle) throw new Error("Explorer is missing Idle");
    const action = mixer.clipAction(idle).reset().play();
    return () => {
      action.stop();
      mixer.uncacheRoot(actor);
    };
  }, [actor, mixer, clips]);
  useFrame((_, dt) => mixer.update(dt));
  return (
    <group
      name="ExplorerPreview"
      position={meta.playerSpawn.gltf}
      rotation-y={meta.character.spawnYawRadians}
      dispose={null}
    >
      <primitive object={actor} />
    </group>
  );
}
