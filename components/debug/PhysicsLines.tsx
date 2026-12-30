import { useRapier } from "@react-three/rapier";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry } from "three";
import { useRef } from "react";

export function PhysicsLines({ solids, capsule }: { solids: boolean; capsule: boolean }) {
  const { world } = useRapier();
  const geometry = useRef<BufferGeometry>(null);
  useFrame(() => {
    const g = geometry.current;
    if (!g) return;
    const { vertices } = world.debugRender(undefined, (c) =>
      c.parent()?.isKinematic() ? capsule : solids,
    );
    const a = g.getAttribute("position");
    if (!a || a.array.length !== vertices.length)
      g.setAttribute("position", new BufferAttribute(vertices, 3));
    else {
      a.array.set(vertices);
      a.needsUpdate = true;
    }
  });
  return (
    <lineSegments frustumCulled={false} renderOrder={120}>
      <bufferGeometry ref={geometry} />
      <lineBasicMaterial color="#00ffff" transparent opacity={0.75} depthTest={false} />
    </lineSegments>
  );
}
