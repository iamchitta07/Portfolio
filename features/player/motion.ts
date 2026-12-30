import { Vector3 } from "three";
import type { RapierRigidBody } from "@react-three/rapier";
import type { WorldMetadata } from "@/lib/world-metadata";
import { playerMask, type Simulation } from "@/features/physics/proxies";
export const dt = 1 / 60;
export type Mode = "IDLE" | "WALK" | "RUN";
type Config = WorldMetadata["character"]["controller"];
export function controller(world: Simulation, c: Config) {
  const k = world.createCharacterController(0.005);
  const slope = (c.maxSlopeDegrees * Math.PI) / 180;
  k.setMaxSlopeClimbAngle(slope);
  k.setMinSlopeSlideAngle(slope);
  k.setSlideEnabled(true);
  k.enableSnapToGround(0.15);
  // Compensate for the rounded capsule climbing the last 4 cm of a ledge (see tests).
  k.enableAutostep(c.stepHeight - 0.04, 0.2, false);
  return k;
}
export function direction(out: Vector3, forward: Vector3, right: number, up: number) {
  let x = forward.x,
    z = forward.z;
  if (Math.hypot(x, z) < 1e-6) {
    x = 0;
    z = -1;
  }
  return out.set(x * up - z * right, 0, z * up + x * right).normalize();
}
export function initial(meta: WorldMetadata) {
  return {
    grounded: false,
    vy: 0,
    speed: 0,
    desired: 0,
    yaw: meta.character.spawnYawRadians,
    mode: "IDLE" as Mode,
    delta: new Vector3(),
    recovering: false,
  };
}
export type Motion = ReturnType<typeof initial>;
export function advance(
  body: RapierRigidBody,
  k: ReturnType<typeof controller>,
  meta: WorldMetadata,
  state: Motion,
  dir: Vector3,
  run: boolean,
  reset = false,
  speed = 1,
) {
  const c = meta.character.controller;
  const pos = body.translation();
  if (reset || pos.y < meta.worldBounds[0][1] - c.height) {
    if (!reset && state.recovering) throw Error("Player failed to land after recovery");
    Object.assign(state, initial(meta));
    state.recovering = true;
    const spawn = new Vector3(...meta.playerSpawn.gltf);
    body.setTranslation(spawn, true);
    body.setNextKinematicTranslation(spawn);
    return true;
  }
  state.desired = dir.lengthSq() ? (run ? c.runSpeed : c.walkSpeed) * speed : 0;
  state.vy = (state.grounded ? 0 : state.vy) + c.gravity * dt;
  const delta = state.delta.copy(dir).multiplyScalar(dt * state.desired);
  delta.y = state.grounded ? -0.5 * dt : state.vy * dt;
  k.computeColliderMovement(body.collider(0), delta, undefined, playerMask);
  if (state.desired) {
    for (let i = 0; i < k.numComputedCollisions(); i++) {
      const hit = k.computedCollision(i);
      const prop = hit?.collider?.parent();
      if (!hit || !prop?.isDynamic() || Math.abs(hit.normal1.y) > 0.6) continue;
      const normal = hit.normal1;
      const into = -(dir.x * normal.x + dir.z * normal.z);
      if (into < 0.12) continue;
      const velocity = prop.linvel();
      const amount = Math.min(2.7, state.desired * 0.58) * into;
      prop.setLinvel({ x: -normal.x * amount, y: velocity.y, z: -normal.z * amount }, true);
    }
  }
  const move = k.computedMovement();

  // Ignore tiny lateral corrections at rest and against converging faces.
  if (
    !state.desired ||
    (move.x * dir.x + move.z * dir.z < 0.004 && Math.hypot(move.x, move.z) < 0.035)
  ) {
    move.x = move.z = 0;
    if (!state.desired && state.grounded && Math.abs(move.y) < 0.0002) move.y = 0;
  }
  state.grounded = k.computedGrounded();
  if (state.grounded) {
    state.vy = 0;
    state.recovering = false;
  }
  state.speed = Math.hypot(move.x, move.z) / dt;
  const moving = state.desired > 0 && state.speed > (state.mode === "IDLE" ? 0.24 : 0.12);
  state.mode = moving ? (run ? "RUN" : "WALK") : "IDLE";
  if (state.desired) {
    const angle = Math.atan2(dir.x, dir.z) - state.yaw;
    state.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-16 * dt));
  }
  pos.x += move.x;
  pos.y += move.y;
  pos.z += move.z;
  body.setNextKinematicTranslation(pos);
  return false;
}
