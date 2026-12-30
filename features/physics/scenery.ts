import { Box3, Mesh, Vector3, type Object3D } from "three";
import type { WorldMetadata } from "@/lib/world-metadata";
import {
  installWorld,
  type Engine,
  type Simulation,
  type reconstruct,
  playerMask,
} from "./proxies";

const loose = /^(Crate_|ClayJar_|Barrel_|PF3_Slatted_Crate)/;
const detailed =
  /^(Wall_|DesertHouse_|MarketStall_|Minaret_|Rock_i|PF3_Blueprint_Awning|PF3_Nomad_Pavilion)/;
function surface(root: Object3D, R: Engine) {
  const points: number[] = [],
    indices: number[] = [];
  const v = new Vector3();
  root.traverse((n) => {
    if (!(n instanceof Mesh)) return;
    const g = n.geometry,
      position = g.getAttribute("position"),
      base = points.length / 3;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(n.matrixWorld);
      points.push(v.x, v.y, v.z);
    }
    for (let i = 0; i < (g.index?.count ?? position.count); i++)
      indices.push(base + (g.index?.getX(i) ?? i));
  });
  return R.ColliderDesc.trimesh(
    new Float32Array(points),
    new Uint32Array(indices),
    R.TriMeshFlags.FIX_INTERNAL_EDGES,
  );
}

export function populate(
  world: Simulation,
  R: Engine,
  scene: Object3D,
  meta: WorldMetadata,
  shapes: ReturnType<typeof reconstruct>,
) {
  scene.updateWorldMatrix(true, true);
  const solid = shapes.flatMap((shape, i) => {
    const c = meta.colliders[i];
    if (loose.test(c.source_object)) return [];
    const source = scene.getObjectByName(c.source_object);
    const desc = source && detailed.test(c.source_object) ? surface(source, R) : shape;
    // Allow the movable prop group to contact scenery as well as the player.
    return [desc.setCollisionGroups(shape.collisionGroups | 16)];
  });
  const fixed = installWorld(world, R, solid);
  const props = scene.children
    .filter((n) => loose.test(n.name))
    .map((node) => {
      const start = node.position.clone();
      const box = new Box3().setFromObject(node, true);
      const center = box.getCenter(new Vector3()),
        half = box.getSize(new Vector3()).multiplyScalar(0.5);
      const offset = start.clone().sub(center);
      const round = /Jar|Barrel/.test(node.name);
      const body = world.createRigidBody(
        R.RigidBodyDesc.dynamic()
          .setTranslation(center.x, center.y, center.z)
          .lockRotations()
          .setLinearDamping(4)
          .setCcdEnabled(true),
      );
      const desc = round
        ? R.ColliderDesc.cylinder(half.y, Math.min(half.x, half.z) * 0.91)
        : R.ColliderDesc.cuboid(half.x * 0.88, half.y, half.z * 0.88);
      world.createCollider(
        desc
          .setMass(round ? 2 : 4)
          .setFriction(0.58)
          .setCollisionGroups((16 << 16) | (playerMask & 65535) | 1),
        body,
      );
      node.userData.movable = true;
      return { node, body, start, offset };
    });
  return {
    props,
    dispose() {
      for (const { node, body, start } of props) {
        world.removeRigidBody(body);
        node.position.copy(start);
      }
      world.removeRigidBody(fixed);
    },
  };
}
