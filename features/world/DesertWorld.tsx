import { DesertWeather } from "@/features/effects/DesertWeather";
import { Environment } from "@/features/physics/PhysicsScene";
import { GameplayCamera, type View } from "@/features/camera/GameplayCamera";
import { useMemo, useRef } from "react";
import { Mesh, PCFShadowMap, type Group, type Object3D } from "three";
import { useGLTF } from "@react-three/drei";
import { assets } from "@/config/project";
import type { WorldMetadata } from "@/lib/world-metadata";
import { Player } from "@/features/player/Player";
import { shadowView } from "./shadows";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";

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

export function DesertWorld({ meta, view }: { meta: WorldMetadata; view: View }) {
  const target = useRef<Group>(null);
  const [world, explorer] = useGLTF([assets.world, assets.explorer], false, false);
  const scene = useMemo(() => prepare(world.scene), [world.scene]);
  const sun = useMemo(() => new Vector3(), []);
  const filter = useMemo(shadowView, []);
  const staticCasters = useMemo(() => {
    const meshes: Mesh[] = [];
    scene.updateWorldMatrix(true, true);
    for (const root of scene.children) {
      if (
        /^(Crate_|ClayJar_|Barrel_|PF3_Slatted_Crate|Palm|Bush|PF3_Hearth|PF3_Kiln)/.test(root.name)
      )
        continue;
      root.traverse((n) => {
        if (n instanceof Mesh && n.castShadow) meshes.push(n);
      });
    }
    return meshes;
  }, [scene]);
  // Run after the follow camera has applied this frame's movement and zoom.
  useFrame(({ camera }) => {
    if (sun.y <= 0) return;
    filter.update(camera, sun);
    filter.filter(staticCasters, meta.worldBounds[0][1]);
  });
  return (
    <>
      <DesertWeather sunlight={sun} meta={meta} world={scene} target={target} />
      <Environment visual={scene} meta={meta} />
      <primitive object={scene} dispose={null} />
      <GameplayCamera meta={meta} view={view} world={scene} targetRef={target} />
      <Player
        visual={target}
        view={view}
        model={explorer.scene}
        clips={explorer.animations}
        meta={meta}
      />
    </>
  );
}
