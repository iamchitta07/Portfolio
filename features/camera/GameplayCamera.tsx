import { useGameplay } from "@/stores/gameplay";
import { useMapControls } from "./useMapControls";
import { Vector3, type Group, type Object3D } from "three";
import { visibility, followPosition } from "./visibility";
import { useLayoutEffect, useMemo, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { WorldMetadata } from "@/lib/world-metadata";

export const views = [
  "Gameplay",
  "24",
  "30",
  "36",
  "Orbit",
  "Overview",
  "Top",
  "Close",
  "Markers",
] as const;
export type View = (typeof views)[number];
export function GameplayCamera({
  meta,
  view,
  targetRef,
  world,
}: {
  meta: WorldMetadata;
  view: View;
  targetRef: RefObject<Group | null>;
  world: Object3D;
}) {
  const { camera, size } = useThree();
  const overview = view === "Overview" || view === "Top";
  const close = view === "Close";
  const target: [number, number, number] = overview
    ? [0, 0, 5]
    : view === "Markers"
      ? [0, 0, 9]
      : [...meta.playerSpawn.gltf];
  if (close) target[1] += 0.9;
  const [x, y, z] = target;
  const aspect = size.width / size.height;
  const width = overview
    ? Math.max(205, 145 * aspect)
    : close
      ? 5
      : view === "Markers"
        ? Math.max(65, 45 * aspect)
        : Number(view) || Math.min(30, Math.max(15, 30 * aspect));
  const tracked = useMemo(() => new Vector3(), []);
  useLayoutEffect(() => {
    camera.position.fromArray(meta.camera.gltfPosition);
    tracked.copy(camera.position);
    if (overview)
      camera.position.fromArray(
        view === "Top" ? ([0, 175, 5.001] as const) : ([90, 127.28, 95] as const),
      );
    if (close) camera.position.set(x + 0.7, y + 0.65, z - 1.8);
    if (view === "Markers") camera.position.set(x, y + 70, z + 0.001);
    camera.zoom = size.width / width;
    camera.lookAt(x, y, z);
    camera.updateProjectionMatrix();
  }, [tracked, meta, camera, size.width, size.height, width, x, y, z, view, overview, close]);
  const follow = ["Gameplay", "24", "30", "36"].includes(view);
  const map = useMapControls(follow);
  const offset = useMemo(() => new Vector3(...meta.camera.offsetGLTF), [meta]);

  const goal = useMemo(() => new Vector3(), []);
  const fades = useMemo(() => visibility(world, offset), [world, offset]);
  useLayoutEffect(() => () => fades.dispose(), [fades, view]);
  useFrame((_, seconds) => {
    if (useGameplay.getState().paused) return;
    const feet = targetRef.current?.parent?.position;
    if (!feet) return;
    if (close) camera.position.set(feet.x + 0.7, feet.y + 1.55, feet.z - 1.8);
    if (follow) {
      if (!map.dragging && map.last.distanceToSquared(feet) > 0.000001)
        map.pan.multiplyScalar(Math.exp(-8 * seconds));
      map.last.copy(feet);
      const zoom = (size.width / width) * map.zoom;
      if (Math.abs(camera.zoom - zoom) > 0.001) {
        camera.zoom += (zoom - camera.zoom) * -Math.expm1(-14 * seconds);
        camera.updateProjectionMatrix();
      }
      // Dampen player motion only. Pointer offsets must reach the screen on the next frame.
      followPosition(tracked, goal.copy(feet).add(offset), seconds);
      camera.position.copy(tracked).add(map.pan);
      fades.update(feet, seconds);
    }
    if (process.env.NODE_ENV === "development") {
      const panel = document.getElementById("camera-stats");
      if (panel) {
        const label =
          "Faded " +
          fades.active.size +
          " " +
          Array.from(fades.active.keys(), (o) => o.name).join(", ");
        if (panel.textContent !== label) panel.textContent = label;
      }
    }
  });
  return view === "Orbit" ? <OrbitControls target={meta.playerSpawn.gltf} /> : null;
}
