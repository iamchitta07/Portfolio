import type { RapierContext } from "@react-three/rapier";
import { Box3, Mesh, Vector3, Quaternion, Matrix4, type Object3D } from "three";
import type { WorldMetadata } from "@/lib/world-metadata";

export type Engine = RapierContext["rapier"];
export type Simulation = RapierContext["world"];
const bits = {
  PLAYER: 1,
  TERRAIN: 2,
  BUILDINGS: 4,
  BOUNDARY: 8,
  PROPS: 16,
  VEGETATION: 32,
  SENSORS: 64,
};
export const playerMask =
  (bits.PLAYER << 16) |
  bits.TERRAIN |
  bits.BUILDINGS |
  bits.BOUNDARY |
  bits.PROPS |
  bits.VEGETATION;

export function reconstruct(scene: Object3D, meta: WorldMetadata, R: Engine) {
  scene.updateWorldMatrix(true, true);
  return meta.colliders.map((c) => {
    const node = scene.getObjectByName(c.name);
    if (
      !(node instanceof Mesh) ||
      node.userData.collider_type !== c.collider_type ||
      node.userData.collision_group !== c.collision_group ||
      node.userData.source_object !== c.source_object ||
      node.userData.is_static !== true
    )
      throw Error("Invalid proxy " + c.name);
    const { geometry: g, matrixWorld: m } = node;
    const p = new Vector3(),
      q = new Quaternion(),
      s = new Vector3();
    m.decompose(p, q, s);
    const attr = g.getAttribute("position");
    const vertices = new Float32Array(attr.count * 3);
    const box = new Box3(),
      v = new Vector3();
    const primitive = c.collider_type === "cuboid" || c.collider_type === "cylinder";
    if (primitive) {
      const check = new Matrix4().compose(p, q, s);
      if (check.elements.some((a, i) => Math.abs(a - m.elements[i]) > 1e-5))
        throw Error("Sheared primitive " + c.name);
    }
    for (let i = 0; i < attr.count; i++) {
      v.fromBufferAttribute(attr, i);
      if (primitive) box.expandByPoint(v.multiply(s));
      else v.applyMatrix4(m).toArray(vertices, i * 3);
    }
    const D = R.ColliderDesc;
    function shape() {
      if (c.collider_type === "convex_hull") return D.convexHull(vertices);
      if (c.collider_type === "trimesh") {
        const indices = g.index
          ? Uint32Array.from(g.index.array)
          : Uint32Array.from({ length: attr.count }, (_, i) => i);
        return D.trimesh(vertices, indices, R.TriMeshFlags.FIX_INTERNAL_EDGES);
      }
      const center = box.getCenter(new Vector3()).applyQuaternion(q).add(p);
      const half = box.getSize(new Vector3()).multiplyScalar(0.5);
      if (
        c.collider_type === "cylinder" &&
        (!c.radius || Math.abs(Math.abs(s.x) - Math.abs(s.z)) > 1e-5)
      )
        throw Error("Invalid cylinder " + c.name);
      const desc =
        c.collider_type === "cuboid"
          ? D.cuboid(half.x, half.y, half.z)
          : D.cylinder(half.y, c.radius! * Math.abs(s.x));
      return desc.setRotation(q).setTranslation(center.x, center.y, center.z);
    }
    const desc = shape();
    if (!desc) throw Error("Degenerate hull " + c.name);
    return desc.setCollisionGroups((bits[c.collision_group] << 16) | bits.PLAYER);
  });
}
export function installWorld(world: Simulation, R: Engine, shapes: ReturnType<typeof reconstruct>) {
  const fixed = world.createRigidBody(R.RigidBodyDesc.fixed());
  try {
    for (const shape of shapes) world.createCollider(shape, fixed);
  } catch (error) {
    world.removeRigidBody(fixed);
    throw error;
  }
  return fixed;
}
