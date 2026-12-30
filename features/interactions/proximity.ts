import type { WorldMetadata } from "@/lib/world-metadata";
import type { SectionId } from "@/config/project";

// Use the player's feet, not the outside of the capsule, for the exported radius.
export function nearbySection(
  markers: WorldMetadata["interactions"],
  feet: { x: number; y: number; z: number },
) {
  let nearest: SectionId | null = null;
  let best = Infinity;
  for (const marker of markers) {
    const [x, y, z] = marker.position.gltf;
    const distance = (feet.x - x) ** 2 + (feet.y - y) ** 2 + (feet.z - z) ** 2;
    if (marker.sensor && distance <= marker.interaction_radius ** 2 && distance < best) {
      nearest = marker.section_id;
      best = distance;
    }
  }
  return nearest;
}
