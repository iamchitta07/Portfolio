export const project = {
  title: "Chittajit Nath | The Land of Sands",
  description: "Immersive 3D Developer Portfolio",
};
export const sections = [
  "INTRODUCTION",
  "PROJECTS",
  "TECHNICAL_SKILLS",
  "ABOUT_ME",
  "CONTACT",
] as const;
export type SectionId = (typeof sections)[number];
export const assets = {
  world: "/models/desert_world.glb",
  explorer: "/models/desert_explorer.glb",
  colliders: "/models/desert_colliders.glb",
  metadata: "/models/world_metadata.json",
} as const;
