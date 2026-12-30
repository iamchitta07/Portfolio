import { nearbySection } from "@/features/interactions/proximity";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CapsuleCollider,
  RigidBody,
  useBeforePhysicsStep,
  useAfterPhysicsStep,
  useRapier,
  type RapierRigidBody,
} from "@react-three/rapier";
import { Vector3, type AnimationClip, type Object3D, type Group } from "three";
import type { WorldMetadata } from "@/lib/world-metadata";
import type { View } from "@/features/camera/GameplayCamera";
import { playerMask } from "@/features/physics/proxies";
import { useKeyboard } from "@/features/input/useKeyboard";
import { stick } from "@/features/input/TouchControls";
import { locator, updateNearby, useGameplay } from "@/stores/gameplay";
import { advance, controller, direction, initial } from "./motion";
import { PlayerModel } from "./PlayerModel";

export function Player({
  visual,
  model,
  clips,
  meta,
  view,
}: {
  visual: React.RefObject<Group | null>;
  model: Object3D;
  clips: AnimationClip[];
  meta: WorldMetadata;
  view: View;
}) {
  const { world } = useRapier();
  const c = meta.character.controller;
  const body = useRef<RapierRigidBody>(null);

  const k = useRef<ReturnType<typeof controller> | null>(null);
  const motion = useMemo(() => initial(meta), [meta]);
  const forward = useMemo(() => new Vector3(...meta.camera.directionGLTF), [meta]);
  const dir = useMemo(() => new Vector3(), []);
  const follow = ["Gameplay", "24", "30", "36"].includes(view);
  const keys = useKeyboard(follow || view === "Close");
  const start = useRef(0);
  const debug =
    process.env.NODE_ENV === "development" &&
    new URLSearchParams(location.search).get("debug") === "1";
  useLayoutEffect(() => {
    const handle = controller(world, c);
    k.current = handle;
    return () => {
      k.current = null;
      updateNearby(null);
      world.removeCharacterController(handle);
    };
  }, [world, c]);
  useBeforePhysicsStep(() => {
    if (!body.current || !k.current) return;
    if (debug) start.current = performance.now();
    if (useGameplay.getState().opened) keys.clear();
    const x =
      Number(keys.has("KeyD") || keys.has("ArrowRight")) -
      Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    const y =
      Number(keys.has("KeyW") || keys.has("ArrowUp")) -
      Number(keys.has("KeyS") || keys.has("ArrowDown"));
    const { resetRequested: reset, inputEnabled, opened, paused, speed } = useGameplay.getState();
    const touch = follow && inputEnabled && !opened && !paused && !x && !y;
    if (
      advance(
        body.current,
        k.current,
        meta,
        motion,
        direction(dir, forward, touch ? stick.x : x, touch ? stick.y : y),
        keys.has("ShiftLeft") || keys.has("ShiftRight") || (touch && stick.sprint),
        reset,
        speed * (touch ? Math.hypot(stick.x, stick.y) : 1),
      )
    ) {
      keys.clear();
      useGameplay.setState({ resetRequested: false });
    }
  });
  const metrics = useRef({ sum: 0, count: 0, ms: 0 });
  useAfterPhysicsStep(() => {
    updateNearby(
      follow && body.current ? nearbySection(meta.interactions, body.current.translation()) : null,
    );
    if (!debug) return;
    const m = metrics.current;
    m.sum += performance.now() - start.current;
    if (++m.count === 60) {
      m.ms = m.sum / m.count;
      m.count = 0;
      m.sum = 0;
    }
  });
  useFrame(() => {
    const group = visual.current;
    if (!group?.parent) return;
    const p = group.parent.position;
    const last = locator.getState();
    if (!last || Math.abs(last.x - p.x) + Math.abs(last.z - p.z) > 0.075)
      locator.setState({ x: p.x, z: p.z });

    if (debug) {
      const display = document.getElementById("physics-stats");
      if (display) {
        const text = [
          p
            .toArray()
            .map((n) => n.toFixed(2))
            .join(", "),
          motion.mode +
            " · " +
            (motion.grounded ? "ground" : "air") +
            " · " +
            (Math.round((motion.yaw * 180) / Math.PI) % 360) +
            "°",
          motion.speed.toFixed(2) + " / " + motion.desired.toFixed(1) + " m/s",
          world.colliders.len() + " shapes · " + world.bodies.len() + " bodies",
          "60 Hz · " + metrics.current.ms.toFixed(3) + " ms/step",
        ].join("\n");
        if (display.textContent !== text) display.textContent = text;
      }
    }
  });
  return (
    <RigidBody
      type="kinematicPosition"
      ref={body}
      position={meta.playerSpawn.gltf}
      colliders={false}
    >
      <CapsuleCollider
        args={[c.cylinderHalfHeight, c.radius]}
        position={c.centerOffset}
        collisionGroups={playerMask}
      />
      <group ref={visual} name="Player">
        <PlayerModel model={model} clips={clips} state={motion} />
      </group>
    </RigidBody>
  );
}
