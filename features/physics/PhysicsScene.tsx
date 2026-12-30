import { useGLTF } from "@react-three/drei";
import { Physics, useRapier } from "@react-three/rapier";
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { Object3D } from "three";
import { assets } from "@/config/project";
import type { WorldMetadata } from "@/lib/world-metadata";
import { reconstruct } from "./proxies";
import { populate } from "./scenery";
import { dt } from "@/features/player/motion";
import { useGameplay } from "@/stores/gameplay";

export function Environment({ meta, visual }: { meta: WorldMetadata; visual: Object3D }) {
  const { world, rapier } = useRapier();
  const { scene } = useGLTF(assets.colliders, false, false);
  const shapes = useMemo(() => reconstruct(scene, meta, rapier), [scene, meta, rapier]);
  const runtime = useRef<ReturnType<typeof populate> | null>(null);
  useLayoutEffect(() => {
    const objects = populate(world, rapier, visual, meta, shapes);
    runtime.current = objects;
    return () => {
      runtime.current = null;
      objects.dispose();
    };
  }, [world, rapier, shapes, visual, meta]);
  useFrame(() => {
    if (!runtime.current) return;
    for (const { node, body, offset } of runtime.current.props) {
      if (!body.isSleeping()) node.position.copy(body.translation()).add(offset);
    }
  }, -0.5);
  return null;
}
export function PhysicsScene({ meta, children }: { meta: WorldMetadata; children: ReactNode }) {
  const paused = useGameplay((s) => s.paused);
  return (
    <Physics
      paused={paused}
      gravity={[0, meta.character.controller.gravity, 0]}
      timeStep={dt}
      interpolate
      updatePriority={-1}
      colliders={false}
    >
      {children}
    </Physics>
  );
}
