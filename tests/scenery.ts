import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Vector3 } from "three";
import { assets } from "@/config/project";
import { worldSchema } from "@/lib/world-metadata";
import { populate } from "@/features/physics/scenery";
import { reconstruct, playerMask, type Engine } from "@/features/physics/proxies";
import { advance, controller, initial, direction, dt } from "@/features/player/motion";
const requireRapier = createRequire(import.meta.resolve("@react-three/rapier"));
const R: Engine = requireRapier("@dimforge/rapier3d-compat");
await R.init();
const meta = worldSchema.parse(JSON.parse(readFileSync("public" + assets.metadata, "utf8")));
const g = await new GLTFLoader().parseAsync(
  Uint8Array.from(readFileSync("public" + assets.colliders)).buffer,
  "",
);
const shapes = reconstruct(g.scene, meta, R);
const c = meta.character.controller;
const world = new R.World({ x: 0, y: c.gravity, z: 0 });
world.timestep = dt;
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
const runtime = populate(world, R, scene, meta, shapes);
const player = world.createRigidBody(
  R.RigidBodyDesc.kinematicPositionBased().setTranslation(...meta.playerSpawn.gltf),
);
world.createCollider(
  R.ColliderDesc.capsule(c.cylinderHalfHeight, c.radius)
    .setTranslation(...c.centerOffset)
    .setCollisionGroups(playerMask),
  player,
);
const k = controller(world, c),
  state = initial(meta);
const zero = new Vector3();
const position = () => new Vector3().copy(player.translation());
function step(dir = zero, run = false, reset = false) {
  advance(player, k, meta, state, dir, run, reset);
  world.step();
}
function restart() {
  step(zero, false, true);
  for (let i = 0; i < 10; i++) step();
}
restart();
console.log(
  R.version(),
  world.colliders.len(),
  world.bodies.len(),
  position().toArray(),
  state.grounded,
);

assert.equal(runtime.props.length, 48);
assert.equal(world.bodies.len(), 50);
assert(state.grounded);
const resting = position();
for (let i = 0; i < 1800; i++) {
  step();
  assert(state.grounded);
}
assert(resting.distanceTo(position()) < 0.001);
player.setTranslation({ x: 5, y: meta.worldBounds[0][1] - 10, z: 5 }, true);
step();
assert(position().distanceTo(new Vector3(...meta.playerSpawn.gltf)) < 0.001);
assert.equal(state.mode, "IDLE");
const basis = new Vector3(...meta.camera.directionGLTF);
for (const [x, z] of [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
]) {
  const d = direction(new Vector3(), basis, x, z);
  assert(Math.abs(d.length() - 1) < 1e-6);
  restart();
  for (let i = 0; i < 5; i++) step(d);
  assert(position().sub(resting).dot(d) > 0.28);
  assert(Math.sign(d.x + d.z) === -Math.sign(z) || Math.abs(d.x + d.z) < 1e-6);
  assert(Math.sign(d.x - d.z) === Math.sign(x) || Math.abs(d.x - d.z) < 1e-6);
}
for (const target of meta.interactions) {
  restart();
  let length = 0,
    air = 0;
  for (const [x, , z] of meta.navigation.pathsGLTF[target.section_id]) {
    for (let i = 0; i < 40; i++) {
      const p = position();
      const d = new Vector3(x - p.x, 0, z - p.z);
      if (d.length() < 0.08) break;
      step(d.normalize());
      length += state.speed * dt;
      if (!state.grounded) air++;
    }
  }
  const distance = position().distanceTo(new Vector3(...target.position.gltf));

  assert.equal(air, 0);
  assert(distance < target.interaction_radius);
  console.log(target.section_id, length.toFixed(2), distance.toFixed(2), air, position().toArray());
}
function place(x: number, z: number, y = 2) {
  player.setTranslation({ x, y, z }, true);
  player.setNextKinematicTranslation({ x, y, z });
  Object.assign(state, initial(meta));
  world.step();
  for (let i = 0; i < 70; i++) step();
}

// Striped stall lane, palm courtyard and western rock beside the angled wall.
for (const [x, z, a, b] of [
  [12, 8.7, 1, 0],
  [30.8, 13.35, 1, 1],
  [-39, 2, 0, 1],
]) {
  place(x, z);
  const from = position();
  const dir = new Vector3(a, 0, b).normalize();
  for (let i = 0; i < 55; i++) step(dir);
  assert(position().sub(from).dot(dir) > 3.45 && state.grounded);
}
for (const [name, x, z, a, b] of [
  ["Crate_i10", -3.6, 15.6, 1, 0],
  ["Barrel_i04", -2.9, 10, 0, -1],
  ["ClayJar_i06", 0, 18.5, 0, -1],
] as const) {
  place(x, z);
  const prop = runtime.props.find((p) => p.node.name === name)!;
  const from = new Vector3().copy(prop.body.translation());
  const dir = new Vector3(a, 0, b);
  for (let i = 0; i < 55; i++) step(dir);
  const moved = new Vector3().copy(prop.body.translation()).sub(from).dot(dir);
  console.log(name, moved);
  assert(moved > 0.4);
}
world.removeCharacterController(k);
runtime.dispose();
world.free();
