import { DestinationUI } from "@/features/interactions/DestinationUI";
import { PhysicsScene } from "@/features/physics/PhysicsScene";
import { Suspense, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { SRGBColorSpace, NeutralToneMapping } from "three";
import { loadWorldMetadata, type WorldMetadata } from "@/lib/world-metadata";
import { type View } from "@/features/camera/GameplayCamera";
import { defaults, Inspector, WorldDebug } from "@/components/debug/WorldDebug";
import { DesertWorld, shadows } from "./DesertWorld";
import { useGameplay } from "@/stores/gameplay";
import { assets } from "@/config/project";
import { useGLTF } from "@react-three/drei";

let metadataRequest: Promise<WorldMetadata> | undefined;
type Props = {
  content: import("@/features/portfolio/content").Portfolio;
  ready: boolean;
  onProgress: Dispatch<SetStateAction<number>>;
};
function FirstFrame({ onProgress }: Pick<Props, "onProgress">) {
  const sent = useRef(false);
  useFrame(() => {
    if (!sent.current) {
      sent.current = true;
      requestAnimationFrame(() => onProgress(100));
    }
  });
  return null;
}

function ContextMonitor({ fail }: { fail: (error: Error) => void }) {
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    const lost = () => fail(new Error("WebGL context lost"));
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [canvas, fail]);
  return null;
}

export default function ExperienceCanvas({ content, ready, onProgress }: Props) {
  const paused = useGameplay((s) => s.paused);
  const day = useGameplay((s) => s.day);
  const [meta, setMeta] = useState<WorldMetadata>();
  const [failure, fail] = useState<Error>();
  const [view, setView] = useState<View>("Gameplay");
  const [flags, setFlags] = useState(defaults);
  const stats = useRef<HTMLPreElement>(null);
  const debug =
    process.env.NODE_ENV === "development" &&
    new URLSearchParams(location.search).get("debug") === "1";
  const { loaded, total, errors } = useProgress();
  useEffect(() => {
    let current = true;
    if (!window.WebGL2RenderingContext) {
      fail(new Error("WebGL 2 unavailable"));
      return;
    }
    const unavailable = () => fail(new Error("WebGL 2 context creation failed"));
    document.addEventListener("webglcontextcreationerror", unavailable, true);
    useGLTF.preload([assets.world, assets.explorer], false, false);
    useGLTF.preload(assets.colliders, false, false);
    (metadataRequest ??= loadWorldMetadata())
      .then((data) => {
        if (current) setMeta(data);
      })
      .catch((error) => {
        if (current) fail(error);
      });
    return () => {
      current = false;
      document.removeEventListener("webglcontextcreationerror", unavailable, true);
    };
  }, []);
  useEffect(() => {
    // GLTF can discover more textures mid-load. Only the first frame completes loading.
    const percent = (meta ? 10 : 2) + (total ? Math.floor((85 * loaded) / total) : 0);
    onProgress((previous) => Math.max(previous, Math.min(95, percent)));
  }, [loaded, total, meta, onProgress]);
  if (failure) throw failure;
  if (errors.length) throw new Error("Failed resource: " + errors[0]);
  if (!meta) return null;
  return (
    <>
      <Canvas
        frameloop={paused ? "demand" : "always"}
        orthographic
        camera={{ near: 0.1, far: 400 }}
        dpr={[1, 1.5]}
        shadows={shadows}
        gl={{ antialias: true, outputColorSpace: SRGBColorSpace, toneMapping: NeutralToneMapping }}
        aria-label="Desert Explorer at the arrival gate"
      >
        <color key={day} attach="background" args={["#f5d6aa"]} />
        <ContextMonitor fail={fail} />
        <Suspense fallback={null}>
          <PhysicsScene meta={meta}>
            <DesertWorld view={view} meta={meta} />
            {debug && <WorldDebug meta={meta} flags={flags} stats={stats} />}
            <FirstFrame onProgress={onProgress} />
          </PhysicsScene>
        </Suspense>
      </Canvas>
      {ready && <DestinationUI meta={meta} data={content} />}
      {debug && (
        <Inspector view={view} setView={setView} flags={flags} setFlags={setFlags} stats={stats} />
      )}
    </>
  );
}
