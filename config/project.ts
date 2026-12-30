export const project = {
  title: "Chittajit Nath X The Land of Sand 🐫",
  description:
    "Explore Chittajit Nath’s software engineering projects, developer tools, and interactive 2D and 3D design work in The Land of Sand.",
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
