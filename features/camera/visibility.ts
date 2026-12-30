import { Box3, Mesh, Raycaster, Vector3, type Intersection, type Object3D } from "three";

export function followPosition(position: Vector3, goal: Vector3, seconds: number) {
  if (position.distanceToSquared(goal) > 16) return position.copy(goal);
  return position.lerp(goal, -Math.expm1(-10 * seconds));
}

// A glTF object can have several material primitives. Fade them together,
// while leaving the materials shared by other instances completely untouched.
function isolate(root: Object3D) {
  const parts: Array<ReturnType<typeof isolateMesh>> = [];
  root.traverse((node) => {
    if (node instanceof Mesh) parts.push(isolateMesh(node));
  });
  return { parts, alpha: 1, hold: 0 };
}
function isolateMesh(mesh: Mesh) {
  const original = mesh.material;
  const copies = (Array.isArray(original) ? original : [original]).map((m) => {
    const copy = m.clone();
    copy.transparent = true;
    copy.depthWrite = false;
    copy.forceSinglePass = true;
    return copy;
  });
  mesh.material = Array.isArray(original) ? copies : copies[0];
  return { mesh, original, copies };
}
function restore(entry: ReturnType<typeof isolate>) {
  for (const { mesh, original, copies } of entry.parts) {
    mesh.material = original;
    for (const copy of copies) copy.dispose();
  }
}

export function visibility(world: Object3D, offset: Vector3) {
  world.updateWorldMatrix(true, true);
  const candidates = world.children
    .filter((n) => !/^(Terrain_Sand|Plaza_Paving|Road_|PLAYER_SPAWN|INTERACT_)/.test(n.name))
    .map((root) => ({
      root,
      box: new Box3().setFromObject(root),
      position: root.position.clone(),
    }));
  const active = new Map<Object3D, ReturnType<typeof isolate>>();
  const hits = new Set<Object3D>();
  const previous = new Vector3(Infinity, Infinity, Infinity);
  const direction = offset.clone().normalize().negate();
  const side = new Vector3(-direction.z, 0, direction.x).normalize();
  const origins = [
    [0, 0.24],
    [0, 0.9],
    [0, 1.65],
    [-0.31, 1.22],
    [0.31, 1.22],
  ].map(([x, y]) =>
    offset
      .clone()
      .addScaledVector(side, x)
      .add(new Vector3(0, y, 0)),
  );
  const ray = new Raycaster(undefined, direction, 0, offset.length() - 0.08);
  const intersections: Intersection[] = [];
  function scan(feet: Vector3) {
    hits.clear();
    previous.copy(feet);
    const center = feet.dot(side);
    for (const { root, box, position } of candidates) {
      if (root.userData.movable && !position.equals(root.position)) {
        root.updateWorldMatrix(true, true);
        box.setFromObject(root);
        position.copy(root.position);
      }
      // All five parallel rays stay within 0.31 m of the same vertical plane.
      const left =
        side.x * (side.x < 0 ? box.max.x : box.min.x) +
        side.z * (side.z < 0 ? box.max.z : box.min.z);
      const right =
        side.x * (side.x < 0 ? box.min.x : box.max.x) +
        side.z * (side.z < 0 ? box.min.z : box.max.z);
      if (left > center + 0.311 || right < center - 0.311) continue;
      for (const origin of origins) {
        ray.ray.origin.copy(feet).add(origin);
        if (!ray.ray.intersectsBox(box)) continue;
        intersections.length = 0;
        ray.intersectObject(root, true, intersections);
        if (intersections.length) {
          hits.add(root);
          break;
        }
      }
    }
  }
  return {
    active,
    update(feet: Vector3, seconds: number) {
      if (previous.distanceToSquared(feet) > 0.0001) scan(feet);
      for (const root of hits) if (!active.has(root)) active.set(root, isolate(root));
      for (const [root, entry] of active) {
        entry.hold = hits.has(root) ? 0.16 : entry.hold - seconds;
        const obscured = entry.hold > 0;
        const target = obscured ? 0.1 : 1;
        entry.alpha += (target - entry.alpha) * -Math.expm1(-(obscured ? 17 : 8) * seconds);
        if (!obscured && entry.alpha > 0.995) entry.alpha = 1;
        if (entry.alpha === 1 && !obscured) {
          restore(entry);
          active.delete(root);
          continue;
        }
        for (const part of entry.parts) for (const m of part.copies) m.opacity = entry.alpha;
      }
    },
    dispose() {
      for (const entry of active.values()) restore(entry);
      active.clear();
      hits.clear();
      previous.setScalar(Infinity);
    },
  };
}
