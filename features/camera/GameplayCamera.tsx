import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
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
export function GameplayCamera({ meta, view }: { meta: WorldMetadata; view: View }) {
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
  useLayoutEffect(() => {
    camera.position.fromArray(meta.camera.gltfPosition);
    if (overview)
      camera.position.fromArray(
        view === "Top" ? ([0, 175, 5.001] as const) : ([90, 127.28, 95] as const),
      );
    if (close) camera.position.set(x + 0.7, y + 0.65, z - 1.8);
    if (view === "Markers") camera.position.set(x, y + 70, z + 0.001);
    camera.zoom = size.width / width;
    camera.lookAt(x, y, z);
    camera.updateProjectionMatrix();
  }, [meta, camera, size.width, size.height, width, x, y, z, view, overview, close]);
  return view === "Orbit" ? <OrbitControls target={meta.playerSpawn.gltf} /> : null;
}
