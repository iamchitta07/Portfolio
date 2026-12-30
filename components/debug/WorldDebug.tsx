import { requestReset } from "@/stores/gameplay";
import { PhysicsLines } from "./PhysicsLines";
import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Box3, Vector3 } from "three";
import { views, type View } from "@/features/camera/GameplayCamera";
import type { WorldMetadata } from "@/lib/world-metadata";

export const defaults = {
  solids: false,
  capsule: false,
  grid: false,
  axes: false,
  spawn: false,
  markers: false,
  radii: false,
  bounds: false,
};
type Flags = typeof defaults;
type Stats = RefObject<HTMLPreElement | null>;
export function Inspector({
  view,
  setView,
  flags,
  setFlags,
  stats,
}: {
  view: View;
  setView: (v: View) => void;
  flags: Flags;
  setFlags: (f: Flags) => void;
  stats: Stats;
}) {
  return (
    <aside className="inspector">
      <select aria-label="Camera" value={view} onChange={(e) => setView(e.target.value as View)}>
        {views.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
      {(Object.keys(flags) as (keyof Flags)[]).map((k) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={flags[k]}
            onChange={() => setFlags({ ...flags, [k]: !flags[k] })}
          />{" "}
          {k}
        </label>
      ))}
      <button className="underline" onClick={requestReset}>
        Reset player
      </button>
      <pre id="physics-stats" />
      <div className="max-w-52" id="camera-stats" />
      <pre ref={stats} />
    </aside>
  );
}
export function WorldDebug({
  meta,
  flags,
  stats,
}: {
  meta: WorldMetadata;
  flags: Flags;
  stats: Stats;
}) {
  const bounds = useMemo(() => new Box3(...meta.worldBounds.map((p) => new Vector3(...p))), [meta]);
  const sample = useRef({ seconds: 0, frames: 0 });
  useFrame(({ gl }, delta) => {
    const s = sample.current;
    s.seconds += delta;
    s.frames++;
    if (s.seconds < 1 || !stats.current) return;
    const { render, memory, programs } = gl.info;
    stats.current.textContent = [
      (s.frames / s.seconds).toFixed(1) +
        " fps · " +
        ((1000 * s.seconds) / s.frames).toFixed(1) +
        " ms",
      render.calls + " calls · " + render.triangles + " tris",
      memory.geometries + " geo · " + memory.textures + " tex",
      programs?.length + " programs · " + gl.getPixelRatio() + " DPR",
    ].join("\n");
    s.seconds = 0;
    s.frames = 0;
  });
  return (
    <>
      {(flags.solids || flags.capsule) && (
        <PhysicsLines solids={flags.solids} capsule={flags.capsule} />
      )}
      {flags.grid && <gridHelper args={[150, 150]} position-y={0.08} />}
      {flags.axes && <axesHelper args={[8]} />}
      {flags.bounds && <box3Helper args={[bounds, 0x00ffff]} />}
      {flags.spawn && (
        <mesh position={meta.playerSpawn.gltf} rotation-x={-Math.PI / 2} renderOrder={99}>
          <ringGeometry args={[0.6, 0.75, 48]} />
          <meshBasicMaterial depthTest={false} color="lime" />
        </mesh>
      )}
      {meta.interactions.map((i) => (
        <group key={i.name} position={i.position.gltf}>
          {flags.markers && (
            <mesh renderOrder={99}>
              <sphereGeometry args={[0.46]} />
              <meshBasicMaterial depthTest={false} color="#00ffff" />
            </mesh>
          )}
          {flags.radii && (
            <mesh rotation-x={-Math.PI / 2} renderOrder={99}>
              <ringGeometry args={[i.interaction_radius - 0.12, i.interaction_radius, 64]} />
              <meshBasicMaterial depthTest={false} color="#e80068" />
            </mesh>
          )}
        </group>
      ))}
    </>
  );
}
