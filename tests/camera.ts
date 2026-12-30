import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { assets } from "@/config/project";
import { worldSchema } from "@/lib/world-metadata";
import { followPosition, visibility } from "@/features/camera/visibility";

const meta = worldSchema.parse(JSON.parse(readFileSync("public" + assets.metadata, "utf8")));
const offset = new Vector3(...meta.camera.offsetGLTF);
const goal = new Vector3(2, 1, 1);
for (const hz of [30, 60, 144]) {
  const position = new Vector3();
  for (let i = 0; i < hz / 2; i++) followPosition(position, goal, 1 / hz);
  assert(position.distanceTo(goal.clone().multiplyScalar(1 - Math.exp(-5))) < 1e-6);
}
assert(followPosition(new Vector3(40, 0, 0), goal, 0.01).equals(goal));
const fixture = new Group();
const shared = new MeshBasicMaterial();
const obstacle = new Mesh(new BoxGeometry(2, 2, 2), shared);
obstacle.position.copy(offset).multiplyScalar(0.1);
const neighbor = obstacle.clone();
neighbor.position.x += 10;
fixture.add(obstacle, neighbor);
const fade = visibility(fixture, offset);
fade.update(new Vector3(), 0.15);
assert(obstacle.material.opacity < 0.2);
assert.equal(neighbor.material, shared);
assert.equal(shared.opacity, 1);
fade.update(new Vector3(10, 0, 0), 0.5);
assert(obstacle.material.opacity < 1);
fade.update(new Vector3(10, 0, 0), 0.5);
assert.equal(obstacle.material, shared);
fade.dispose();
assert.equal(neighbor.material, shared);

// The geometry check needs only the GLB positions and object hierarchy.
const glb = readFileSync("public" + assets.world);
const end = 20 + glb.readUInt32LE(12);
const json = JSON.parse(glb.toString("utf8", 20, end));

delete json.images;
delete json.textures;
json.materials = json.materials.map(() => ({ doubleSided: true }));
glb.fill(32, 20, end);
glb.write(JSON.stringify(json), 20, end - 20);
const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(glb).buffer, "");
const check = visibility(scene, offset);
const seen = new Set<string>();
for (const [name, path] of Object.entries(meta.navigation.pathsGLTF)) {
  const objects = new Set<string>();
  for (const point of path) {
    check.update(new Vector3(...point), 0.13);
    for (const root of check.active.keys()) {
      seen.add(root.name);
      objects.add(root.name);
    }
  }
  console.log(name, [...objects]);
  check.dispose();
}
for (const candidate of meta.camera.obstructionCandidates) assert(seen.has(candidate), candidate);
check.update(new Vector3(-7.45, 1.95, 38.41), 0.2);
console.log(
  "South",
  [...check.active.keys()].map((n) => n.name),
);
assert(check.active.size > 0);
check.dispose();
