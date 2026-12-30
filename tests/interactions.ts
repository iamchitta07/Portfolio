import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assets } from "@/config/project";
import { worldSchema } from "@/lib/world-metadata";
import { nearbySection } from "@/features/interactions/proximity";
import {
  useGameplay,
  browseMap,
  interact,
  closeDestination,
  updateNearby,
  requestReset,
} from "@/stores/gameplay";

const meta = worldSchema.parse(JSON.parse(readFileSync("public" + assets.metadata, "utf8")));
const [x, y, z] = meta.playerSpawn.gltf;
assert.equal(nearbySection(meta.interactions, { x, y, z }), null);
const state = useGameplay.getState;
interact();
assert.equal(state().opened, null);
browseMap();
assert.equal(state().opened, "INTRODUCTION");
assert.equal(state().visited.length, 0);
updateNearby("CONTACT");
assert.equal(state().opened, "INTRODUCTION");
closeDestination();
for (const marker of meta.interactions) {
  const [x, y, z] = marker.position.gltf;
  const at = (distance: number) => nearbySection(meta.interactions, { x: x + distance, y, z });
  assert.equal(at(marker.interaction_radius), marker.section_id);
  assert.equal(at(marker.interaction_radius + 0.001), null);
  updateNearby(at(0));
  useGameplay.setState({ inputEnabled: false });
  interact();
  assert.equal(state().opened, null);
  useGameplay.setState({ inputEnabled: true });
  interact();
  const snapshot = state();
  interact();
  assert.equal(state(), snapshot);
  assert.equal(state().opened, marker.section_id);
  closeDestination();
  assert.equal(state().opened, null);
  assert.equal(state().nearby, marker.section_id);
  interact();
  updateNearby(null);
  assert.equal(state().opened, null);
  console.log(marker.section_id, "passed");
}
updateNearby("CONTACT");
interact();
requestReset();
assert.equal(state().opened, null);
assert.equal(state().nearby, null);

assert.equal(state().visited.length, meta.interactions.length);
