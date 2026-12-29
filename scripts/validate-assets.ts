import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { assets } from "../config/project";
import { vec, worldSchema } from "../lib/world-metadata";

const index = z.int().nonnegative();
const named = z.object({ name: z.string() });
const glb = z.object({
  asset: z.object({ version: z.literal("2.0") }),
  nodes: z.array(
    named.extend({
      mesh: index.optional(),
      translation: vec.optional(),
      extras: z.record(z.string(), z.unknown()).optional(),
    }),
  ),
  meshes: z.array(
    named.extend({
      primitives: z.array(z.object({ indices: index, mode: z.literal(4).optional() })).min(1),
    }),
  ),
  accessors: z.array(z.object({ count: index })),
  materials: z.array(z.object({})).default([]),
  images: z.array(z.object({ bufferView: index })).default([]),
  animations: z.array(named).default([]),
  skins: z.array(z.object({ joints: z.array(index) })).default([]),
});
const meta = worldSchema.parse(JSON.parse(readFileSync("public" + assets.metadata, "utf8")));
function read(key: keyof typeof meta.statistics) {
  const b = readFileSync("public" + assets[key]);
  assert(
    b.length >= 20 &&
      b.toString("ascii", 0, 4) === "glTF" &&
      b.readUInt32LE(4) === 2 &&
      b.readUInt32LE(8) === b.length,
    key + " invalid GLB header",
  );
  let json: unknown;
  for (let start = 12; start < b.length;) {
    assert(start + 8 <= b.length, key + " truncated chunk");
    const end = start + 8 + b.readUInt32LE(start);
    assert(end <= b.length && end % 4 === 0, key + " invalid chunk length");
    const isJson = b.readUInt32LE(start + 4) === 0x4e4f534a;
    assert(isJson === (start === 12), key + " expected a single leading JSON chunk");
    if (isJson)
      json = JSON.parse(
        new TextDecoder("utf8", { fatal: true }).decode(b.subarray(start + 8, end)),
      );
    start = end;
  }
  const g = glb.parse(json);
  const counts = g.meshes.map((m) =>
    m.primitives.reduce((sum, p) => {
      const n = g.accessors[p.indices]?.count;
      assert(n > 0 && n % 3 === 0, "Invalid triangle indices");
      return sum + n / 3;
    }, 0),
  );
  const instances = g.nodes.flatMap((n) => (n.mesh === undefined ? [] : [counts[n.mesh]]));
  const stats = {
    bytes: b.length,
    nodes: g.nodes.length,
    meshes: g.meshes.length,
    meshInstances: instances.length,
    triangles: instances.reduce((a, b) => a + b, 0),
    materials: g.materials.length,
    images: g.images.length,
  };
  console.log(
    key,
    stats,
    "animations",
    g.animations.length,
    g.animations.map((a) => a.name),
  );
  for (const field of Object.keys(stats) as (keyof typeof stats)[])
    assert.equal(stats[field], meta.statistics[key][field], key + " " + field);
  return { ...g, counts };
}
const world = read("world"),
  player = read("explorer"),
  physics = read("colliders");
assert.deepEqual(player.animations.map((a) => a.name).sort(), [
  "Idle",
  "Interact",
  "Run",
  "Walk",
  "Wave",
]);
assert.deepEqual(
  player.skins.map((s) => s.joints.length),
  [20],
);
assert(
  !world.skins.length &&
    ![...world.nodes, ...world.meshes].some(
      (n) => /explorer|^DX_/i.test(n.name) || player.meshes.some((m) => m.name === n.name),
    ),
  "Possible duplicate character",
);
const character = meta.character;
assert.deepEqual(character.forwardGLTF, [0, 0, 1]);
assert.deepEqual(character.spawnFacingGLTF, [0, 0, -1]);
assert.equal(character.spawnYawRadians, Math.PI);
assert(
  Math.abs(character.bounds[0][1]) < 1e-5 && Math.abs(character.bounds[1][1] - 1.804) < 0.001,
  "Character bounds",
);
for (const { name, position } of [
  { name: "PLAYER_SPAWN", position: meta.playerSpawn },
  ...meta.interactions,
]) {
  assert.deepEqual(
    world.nodes.filter((n) => n.name === name).map((n) => n.translation),
    [position.gltf],
    name,
  );
  console.log(name, position.gltf);
}
const proxies = new Map(physics.nodes.map((n) => [n.name, n]));
assert.equal(meta.colliders.length, physics.nodes.length);
const totals = { cuboid: 0, convex_hull: 0, cylinder: 0, trimesh: 0 };
for (const c of meta.colliders) {
  const n = proxies.get(c.name);
  assert(n?.mesh !== undefined && n.extras, c.name);
  proxies.delete(c.name);
  assert.deepEqual(n.translation ?? [0, 0, 0], c.translation, c.name);
  assert.equal(physics.counts[n.mesh], c.triangles, c.name);
  for (const field of ["collider_type", "source_object", "collision_group", "is_static"] as const)
    assert.equal(n.extras[field], c[field], c.name + " " + field);
  totals[c.collider_type]++;
}
assert.deepEqual(totals, { cuboid: 69, convex_hull: 82, cylinder: 23, trimesh: 1 });
console.log("Validated", totals);
