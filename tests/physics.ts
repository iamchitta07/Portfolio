import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Vector3 } from "three";
import { assets } from "@/config/project";
import { worldSchema } from "@/lib/world-metadata";
import { installWorld, reconstruct, playerMask, type Engine } from "@/features/physics/proxies";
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
const fixed = installWorld(world, R, shapes);
const contacts = new Map(meta.colliders.map((record, i) => [fixed.collider(i).handle, record]));
assert.equal(contacts.size, 175);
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

assert.equal(world.colliders.len(), 176);
assert.equal(world.bodies.len(), 2);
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
// Small vertical corrections must survive while walking across paving seams.
for (const [start, z] of [
  [6.7, 4.599999999999993],
  [1.6, 14.06],
]) {
  place(start, z);
  for (let i = 0; i < 45; i++) step(new Vector3(1, 0, 0));
  assert(position().x > start + 2);
}
for (const [x, z, dx, dz] of [
  [0, -22, 0, -1],
  [1, 34, 0, 1],
  [40, 4, 1, 0],
  [-39, 6, -1, 0],
  [8, -22, 0, -1],
  [-4, 32, 0, 1],
  [38, 9, 1, 0],
  [-33, 12, -1, 0],
  [-4.5, 15, -1, -1],
  [-1.8, 15.6, 1, 0],
  [-2.9, 10, 0, -1],
  [-6.5, 22, 0, 1],
]) {
  for (const run of [false, true]) {
    place(x, z);
    const dir = new Vector3(dx, 0, dz).normalize();
    const hits = new Set<string>();
    for (let i = 0; i < 300; i++) {
      step(dir, run);
      for (let j = 0; j < k.numComputedCollisions(); j++) {
        const h = k.computedCollision(j)?.collider;
        const record = h && contacts.get(h.handle);
        if (record && record.collision_group !== "TERRAIN") hits.add(record.source_object);
      }
    }
    assert(hits.size > 0);
    if (x === -4.5) {
      assert(hits.has("DesertHouse_10"));
      assert(position().z > 14.45);
      assert(position().x < -5);
      assert.equal(state.mode, "IDLE");
    }
    if (x === -1.8) {
      assert(hits.has("Crate_i10"));
      assert(position().x < -1);
    }
    if (x === -2.9) {
      assert(hits.has("Barrel_i04"));
      assert(position().z > 9);
    }
    if (x === -6.5) {
      assert(hits.has("PalmTree_i19"));
      assert(position().z < 24);
    }
    assert(state.grounded);
    if (Math.abs(x) >= 30 || (Math.abs(z) >= 20 && x !== -6.5)) {
      assert([...hits].some((n) => /Mountain|Rock/.test(n)));
      assert(Math.abs(position().x) < 53 && Math.abs(position().z) < 45);
    }
    console.log(
      x,
      z,
      run,
      position()
        .toArray()
        .map((v) => +v.toFixed(2)),
      [...hits],
      state.mode,
    );
  }
}
world.removeCharacterController(k);
world.free();

function fixture(height: number, angle: number, run = false, hz = 60, diagonal = false) {
  const w = new R.World({ x: 0, y: c.gravity, z: 0 });
  const fixed = w.createRigidBody(R.RigidBodyDesc.fixed());
  const D = R.ColliderDesc;
  w.createCollider(D.cuboid(20, 0.1, 10).setTranslation(0, -0.1, 0), fixed);
  if (height) w.createCollider(D.cuboid(3, height / 2, 3).setTranslation(4, height / 2, 0), fixed);
  if (angle) {
    const a = (angle * Math.PI) / 180;
    w.createCollider(
      D.cuboid(5, 0.1, 3)
        .setRotation({ x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) })
        .setTranslation(
          1 + 5 * Math.cos(a) + 0.1 * Math.sin(a),
          5 * Math.sin(a) - 0.1 * Math.cos(a),
          0,
        ),
      fixed,
    );
  }
  const b = w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0.005, 0));
  w.createCollider(
    D.capsule(c.cylinderHalfHeight, c.radius)
      .setTranslation(...c.centerOffset)
      .setCollisionGroups(playerMask),
    b,
  );
  const ctrl = controller(w, c),
    s = initial(meta);
  w.step();

  const input = direction(new Vector3(), basis, 1, 1);
  if (!diagonal) input.set(1, 0, 0);
  let accumulator = 0;
  for (let frame = 0; frame < hz; frame++) {
    accumulator += 1 / hz;
    while (accumulator >= dt - 1e-10) {
      advance(b, ctrl, meta, s, input, run);
      w.step();
      accumulator -= dt;
    }
  }
  const { x, y, z } = b.translation();
  const distance = Math.hypot(x, z);
  if (height || angle) {
    const allowed = height <= c.stepHeight && angle <= c.maxSlopeDegrees;
    assert.equal(x > 1, allowed);
    console.log({ height, angle, run, x, y });
  } else {
    assert(Math.abs(distance - (run ? c.runSpeed : c.walkSpeed)) < 0.02);
    assert.equal(s.mode, run ? "RUN" : "WALK");
    console.log("speed", run, hz, diagonal, distance);
  }
  w.removeCharacterController(ctrl);
  w.free();
}
for (const run of [false, true])
  for (const [h, a] of [
    [0, 0],
    [0.24, 0],
    [0.25, 0],
    [0.26, 0],
    [0, 44],
    [0, 46],
  ])
    fixture(h, a, run);
for (const run of [false, true])
  for (const hz of [30, 60, 144])
    for (const diagonal of [false, true]) fixture(0, 0, run, hz, diagonal);
