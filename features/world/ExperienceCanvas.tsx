import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { SRGBColorSpace, NeutralToneMapping } from "three";
import { loadWorldMetadata, type WorldMetadata } from "@/lib/world-metadata";
import { GameplayCamera, type View } from "@/features/camera/GameplayCamera";
import { defaults, Inspector, WorldDebug } from "@/components/debug/WorldDebug";
import { DesertWorld, shadows } from "./DesertWorld";

let metadataRequest: Promise<WorldMetadata> | undefined;
type Props = { onReady: (ready: boolean) => void; onStatus: (status: string) => void };
function FirstFrame({ onReady }: Pick<Props, "onReady">) {
  const sent = useRef(false);
  useFrame(() => {
    if (!sent.current) {
      sent.current = true;
      requestAnimationFrame(() => onReady(true));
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

export default function ExperienceCanvas({ onReady, onStatus }: Props) {
  const [meta, setMeta] = useState<WorldMetadata>();
  const [failure, fail] = useState<Error>();
  const [view, setView] = useState<View>("Gameplay");
  const [flags, setFlags] = useState(defaults);
  const stats = useRef<HTMLPreElement>(null);
  const debug =
    process.env.NODE_ENV === "development" &&
    new URLSearchParams(location.search).get("debug") === "1";
  const { active, loaded, total, errors } = useProgress();
  useEffect(() => {
    let current = true;
    (metadataRequest ??= loadWorldMetadata())
      .then((data) => {
        if (current) setMeta(data);
      })
      .catch((error) => {
        if (current) fail(error);
      });
    return () => {
      current = false;
    };
  }, []);
  useEffect(() => {
    onStatus(
      !meta
        ? "Reading world data"
        : active
          ? loaded + " / " + total + " resources loaded"
          : total
            ? "Preparing the scene"
            : "Loading the outpost",
    );
  }, [active, total, loaded, meta, onStatus]);
  if (failure) throw failure;
  if (errors.length) throw new Error("Failed resource: " + errors[0]);
  if (!meta) return null;
  return (
    <>
      <Canvas
        orthographic
        camera={{ near: 0.1, far: 400 }}
        dpr={[1, 1.5]}
        shadows={shadows}
        gl={{ antialias: true, outputColorSpace: SRGBColorSpace, toneMapping: NeutralToneMapping }}
        aria-label="Desert Explorer at the arrival gate"
      >
        <color attach="background" args={["#f5d6aa"]} />
        <ContextMonitor fail={fail} />
        <Suspense fallback={null}>
          <GameplayCamera meta={meta} view={view} />
          <DesertWorld meta={meta} />
          {debug && <WorldDebug meta={meta} flags={flags} stats={stats} />}
          <FirstFrame onReady={onReady} />
        </Suspense>
      </Canvas>
      {debug && (
        <Inspector view={view} setView={setView} flags={flags} setFlags={setFlags} stats={stats} />
      )}
    </>
  );
}
