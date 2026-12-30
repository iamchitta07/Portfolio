import { z } from "zod";
import { assets, sections } from "@/config/project";
export const vec = z.tuple([z.number(), z.number(), z.number()]);
const position = z
  .object({ blender: vec, gltf: vec })
  .refine(
    ({ blender: [x, y, z], gltf: [a, b, c] }) => x === a && z === b && -y === c,
    "Coordinate mismatch",
  );
const positive = z.number().positive();
const stats = z.looseObject({
  bytes: z.int(),
  nodes: z.int(),
  meshes: z.int(),
  meshInstances: z.int(),
  triangles: z.int(),
  materials: z.int(),
  images: z.int(),
});
const filename = (url: string) => z.literal(url.split("/").pop()!);
export const worldSchema = z.looseObject({
  schemaVersion: z.literal("1.0.0"),
  units: z.literal("meters"),
  assets: z.object({
    world: filename(assets.world),
    explorer: filename(assets.explorer),
    colliders: filename(assets.colliders),
  }),
  coordinates: z.looseObject({ gltf: z.literal("Y up"), blender: z.literal("Z up") }),
  worldBounds: z.tuple([vec, vec]),
  worldDimensions: vec,
  playerSpawn: position,
  character: z.looseObject({
    forwardGLTF: vec,
    spawnFacingGLTF: vec,
    spawnYawRadians: z.number(),
    bounds: z.tuple([vec, vec]),
    controller: z.looseObject({
      height: positive,
      radius: positive,
      cylinderHalfHeight: positive,
      centerOffset: vec,
      gravity: z.number().negative(),
      maxSlopeDegrees: positive,
      stepHeight: positive,
      walkSpeed: positive,
      runSpeed: positive,
    }),
  }),
  interactions: z
    .array(
      z
        .object({
          name: z.string(),
          section_id: z.enum(sections),
          position,
          sensor: z.literal(true),
          radius: positive,
          interaction_radius: positive,
        })
        .refine(
          (i) => i.name === "INTERACT_" + i.section_id && i.radius === i.interaction_radius,
          "Invalid marker or radius",
        ),
    )
    .length(sections.length)
    .refine(
      (items) => new Set(items.map((i) => i.name)).size === sections.length,
      "Duplicate section",
    ),
  camera: z.looseObject({
    mode: z.string(),
    gltfPosition: vec,
    offsetGLTF: vec,
    directionGLTF: vec,
    orthographicWidth: positive,
    zoomWidthRange: z.tuple([positive, positive]),
    obstructionCandidates: z.array(z.string()),
  }),
  colliders: z
    .array(
      z.looseObject({
        name: z.string(),
        translation: vec,
        dimensions: vec,
        triangles: z.int(),
        source_object: z.string(),
        collision_group: z.enum(["TERRAIN", "BUILDINGS", "BOUNDARY", "PROPS", "VEGETATION"]),
        radius: positive.optional(),
        is_static: z.literal(true),
        collider_type: z.enum(["cuboid", "convex_hull", "trimesh", "cylinder"]),
      }),
    )
    .min(1),
  statistics: z.object({ world: stats, explorer: stats, colliders: stats }),
  navigation: z.looseObject({ pathsGLTF: z.record(z.enum(sections), z.array(vec)) }),
});
export type WorldMetadata = z.infer<typeof worldSchema>;
export async function loadWorldMetadata(url: string = assets.metadata): Promise<WorldMetadata> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("World metadata HTTP " + response.status);
  return worldSchema.parse(await response.json());
}
