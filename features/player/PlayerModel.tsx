import { useGameplay } from "@/stores/gameplay";
import { useMemo, useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  LoopOnce,
  AnimationMixer,
  Mesh,
  type AnimationClip,
  type Object3D,
  type AnimationAction,
} from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import type { Motion } from "./motion";

export function PlayerModel({
  model,
  clips,
  state,
}: {
  model: Object3D;
  clips: AnimationClip[];
  state: Motion;
}) {
  const actor = useMemo(() => {
    const root = clone(model);
    root.traverse((child) => {
      if (child instanceof Mesh) child.castShadow = true;
    });
    return root;
  }, [model]);
  const mixer = useMemo(() => new AnimationMixer(actor), [actor]);
  const actions = useMemo(
    () =>
      ["Idle", "Walk", "Run", "Interact"].map((name) => {
        const clip = clips.find((c) => c.name === name);
        if (!clip) throw Error("Missing animation " + name);
        return clip;
      }),
    [clips],
  );
  const opened = useGameplay((s) => s.opened);
  const current = useRef<AnimationAction | null>(null);
  useLayoutEffect(
    () => () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(actor);
      current.current = null;
    },
    [actor, mixer],
  );
  useLayoutEffect(() => {
    if (!opened) return;
    const interaction = mixer.clipAction(actions[3]);
    interaction.clampWhenFinished = true;
    interaction.reset().setLoop(LoopOnce, 1).fadeIn(0.14).play();
    return () => {
      interaction.fadeOut(0.15);
    };
  }, [opened, mixer, actions]);
  useFrame((_, dt) => {
    if (useGameplay.getState().paused) return;
    actor.rotation.y = state.yaw;
    const gesture = mixer.clipAction(actions[3]);
    if (opened && gesture.time < actions[3].duration - 0.16) {
      if (current.current) {
        current.current.fadeOut(0.14);
        current.current = null;
      }
      mixer.update(dt);
      return;
    }
    if (opened && !current.current) gesture.fadeOut(0.16);
    const index = state.mode === "IDLE" ? 0 : state.mode === "WALK" ? 1 : 2;
    const action = mixer.clipAction(actions[index]);
    if (current.current !== action) {
      current.current?.fadeOut(0.18);
      action.reset().fadeIn(0.18).play();
      current.current = action;
    }
    // In-place strides are short. Cap cadence to avoid unnaturally fast cycling.
    const rate =
      index === 0 ? 1 : Math.max(0.65, Math.min(1.6, state.speed / (index === 1 ? 2.5 : 4.35)));
    action.timeScale = rate;
    mixer.update(dt);
  });
  return <primitive object={actor} dispose={null} />;
}
