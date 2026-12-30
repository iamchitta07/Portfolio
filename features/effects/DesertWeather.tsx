import { WorldEffects } from "./WorldEffects";
import type { WorldMetadata } from "@/lib/world-metadata";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import {
  Mesh,
  Vector3,
  Color,
  MathUtils,
  type Fog,
  type MeshStandardMaterial,
  type PointsMaterial,
  type DirectionalLight,
  type HemisphereLight,
  type Object3D,
  type Group,
  type PointLight,
  type Points,
} from "three";
import { useGameplay } from "@/stores/gameplay";

const sun = new Color("#fff0d8"),
  sunset = new Color("#ffa363"),
  moon = new Color("#74aaff");
const sky = new Color("#e3f2ff"),
  night = new Color("#87abff");
const dusk = new Color("#e4b0ca"),
  haze = new Color("#ffe2b9"),
  twilight = new Color("#56436d");
const sand = new Color("#f5d6aa"),
  dark = new Color("#182441");
function windTargets(scene: Object3D) {
  const leaves: {
    mesh: Mesh;
    base: number;
    velocity: number;
    bend: number;
    palm: boolean;
    position: Vector3;
  }[] = [];

  const flames: Mesh[] = [];
  scene.updateWorldMatrix(true, true);
  scene.traverse((obj) => {
    if (!(obj instanceof Mesh)) return;
    if (
      obj.material.name === "PF3_Fire" ||
      (obj.material.name === "PF3_Gold" && obj.parent?.name === "PF3_Hearth")
    )
      flames.push(obj);
    if (obj.material.name === "M_Leaf") {
      const palm = obj.parent?.name.startsWith("Palm") ?? false;
      leaves.push({
        mesh: obj,
        base: obj.rotation.z,
        velocity: 0,
        bend: 0,
        palm,
        position: obj.getWorldPosition(new Vector3()),
      });
    }
  });
  return { leaves, flames };
}
function particleData() {
  const data = new Float32Array(1500 * 3);
  for (let i = 0; i < data.length; i += 3) {
    data[i] = Math.random() * 90 - 45;
    data[i + 1] = 0.1 + Math.random() ** 3 * 2.3;
    data[i + 2] = Math.random() * 70 - 30;
  }
  return data;
}

function Lantern({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position-y={0.72}>
        <cylinderGeometry args={[0.045, 0.07, 1.44, 6]} />
        <meshStandardMaterial color="#704027" />
      </mesh>
      <mesh position-y={1.46}>
        <cylinderGeometry args={[0.17, 0.11, 0.12, 6]} />
        <meshStandardMaterial color="#774622" />
      </mesh>
      <mesh position-y={1.68}>
        <cylinderGeometry args={[0.13, 0.14, 0.34, 6]} />
        <meshStandardMaterial color="#ffe2a3" emissive="#ffab43" name="lampGlass" />
      </mesh>
      <mesh position-y={1.94}>
        <coneGeometry args={[0.22, 0.22, 6]} />
        <meshStandardMaterial color="#347269" />
      </mesh>
      <pointLight color="#ffb34f" position-y={1.7} distance={6} intensity={0} />
    </group>
  );
}

export function DesertWeather({
  sunlight,
  meta,
  world,
  target,
}: {
  sunlight: Vector3;
  meta: WorldMetadata;
  world: Object3D;
  target: RefObject<Group | null>;
}) {
  const { leaves, flames } = useMemo(() => windTargets(world), [world]);
  const dust = useMemo(particleData, []);
  const particles = useRef<Points>(null);
  const mist = useRef<Fog>(null);
  const lamps = useRef<Group>(null);

  const ripples = useRef<Group>(null);
  const fountain = useRef<Points>(null);
  const water = useMemo(() => new Float32Array(8 * 20 * 3), []);
  const sunLight = useRef<DirectionalLight>(null);
  const ambient = useRef<HemisphereLight>(null);
  const fire = useRef<PointLight>(null);
  const time = useRef(0);
  const skyTime = useRef(0);
  const basin = world.getObjectByName("Fountain_01")!;
  const hearth = world.getObjectByName("PF3_Hearth")!;
  const kiln = world.getObjectByName("PF3_Kiln")!;
  useFrame(({ scene, camera }, delta) => {
    const { paused, day } = useGameplay.getState();
    const dt = paused ? 0 : Math.min(0.05, delta);
    const t = (time.current += dt);
    if (day === "Auto") skyTime.current += dt;
    const phase =
      day === "Morning"
        ? 0.18
        : day === "Sunset"
          ? 0.47
          : day === "Night"
            ? 0.75
            : (0.14 + skyTime.current / 180) % 1;
    const altitude = Math.sin(phase * 2 * Math.PI);
    const daylight = MathUtils.smoothstep(altitude, -0.32, 0.42);
    const warmth = 1 - MathUtils.smoothstep(Math.abs(altitude - 0.12), 0, 0.53);
    const light = sunLight.current!,
      fill = ambient.current!;
    light.color
      .copy(moon)
      .lerp(sun, daylight)
      .lerp(sunset, warmth * 0.86);
    light.intensity = 1.52 + daylight * 0.98;
    light.position
      .set(-36 * Math.cos(phase * 2 * Math.PI), 16 + 34 * Math.abs(altitude), 21)
      .setLength(76);
    sunlight.copy(light.position);
    fill.color
      .copy(night)
      .lerp(sky, daylight)
      .lerp(dusk, warmth * 0.68);
    fill.groundColor.copy(dark).lerp(sand, daylight);
    fill.intensity = 1.52 + daylight * 0.43;
    // Gameplay looks at the explorer from 50 units away. Keep inspection views clear.
    const fog = mist.current!;
    fog.near = camera.position.y > 75 ? 400 : 48;
    fog.far = fog.near + 48 - 12 * warmth;
    fog.color
      .copy(dark)
      .lerp(haze, daylight)
      .lerp(twilight, warmth * 0.45);
    const lampPower = 1 - MathUtils.smoothstep(altitude, -0.16, 0.39);
    for (const post of lamps.current!.children) {
      for (const part of post.children) {
        if (part.type === "PointLight") (part as PointLight).intensity = lampPower * 8;
        if (part instanceof Mesh && part.material.name === "lampGlass")
          (part.material as MeshStandardMaterial).emissiveIntensity = 0.15 + lampPower * 3;
      }
    }
    (particles.current!.material as PointsMaterial).opacity =
      0.12 + 0.26 * daylight + 0.11 * warmth;
    if (scene.background instanceof Color) scene.background.copy(dark).lerp(sand, daylight);
    if (paused) return;
    const player = target.current?.parent?.position;
    const gust = Math.sin(t * 1.2) * 0.45 + Math.sin(t * 0.55) * 0.55;
    for (const l of leaves) {
      const wave = Math.sin(l.position.x * 0.45 + l.position.z * 0.18 - t * 2.6);
      const push =
        player && !l.palm
          ? Math.max(0, 1 - player.distanceTo(l.position)) *
            Math.sign(player.x - l.position.x) *
            0.55
          : 0;
      const force = (wave + gust) * (l.palm ? 0.016 : 0.105) + push;
      l.velocity += ((force - l.bend) * 48 - l.velocity * 8) * dt;
      l.bend += l.velocity * dt;
      l.mesh.rotation.z = l.base + l.bend;
    }

    for (const [i, m] of flames.entries()) {
      m.scale.y = 1 + 0.2 * Math.sin(t * 11 + i) + 0.12 * Math.sin(t * 17 + i);
      m.rotation.z = 0.12 * Math.sin(t * 7 + i);
    }
    fire.current!.intensity = 3.5 + Math.sin(t * 11) + 0.7 * Math.sin(t * 17);
    for (let i = 0; i < dust.length; i += 3) {
      dust[i] += dt * (3.6 + gust + 1.4 * dust[i + 1]);
      dust[i + 2] += dt * Math.sin(i + t * 0.8) * 0.5;
      if (dust[i] > 45) dust[i] -= 90;
      if (dust[i + 2] > 40) dust[i + 2] -= 70;
      if (dust[i + 2] < -30) dust[i + 2] += 70;
    }
    particles.current!.geometry.attributes.position.needsUpdate = true;
    for (let i = 0; i < 160; i++) {
      const a = (Math.floor(i / 20) * Math.PI) / 4;
      const u = ((i % 20) / 20 + t * 0.95) % 1;
      const r = 0.28 + 1.27 * u;
      water[3 * i] = Math.sin(a) * r;
      water[3 * i + 1] = 1.96 + 0.63 * u - 1.99 * u * u;
      water[3 * i + 2] = Math.cos(a) * r;
    }

    ripples.current!.children.forEach((ring, i) => {
      const progress = (t * 0.49 + i / 3) % 1;
      ring.scale.setScalar(0.45 + 1.48 * progress);
      if (ring instanceof Mesh) ring.material.opacity = 0.48 * Math.sin(progress * Math.PI);
    });
    fountain.current!.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <>
      <fog ref={mist} attach="fog" args={["#ffe2b9", 48, 96]} />
      <group ref={lamps}>
        <Lantern position={[-7.55, 0.04, 17]} />
        <Lantern position={[10.85, 0.05, -2.7]} />
        <Lantern position={[18.98, 0.01, 16.3]} />
      </group>
      <hemisphereLight ref={ambient} args={["#e3f2ff", "#f0d5b8", 1.95]} />
      <directionalLight
        ref={sunLight}
        castShadow
        position={[-24, 42, 21]}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-62}
        shadow-camera-right={62}
        shadow-camera-top={62}
        shadow-camera-bottom={-62}
        shadow-camera-near={0.5}
        shadow-camera-far={150}
        shadow-normalBias={0.025}
        shadow-bias={-0.00015}
      />
      <group position={hearth.position}>
        <pointLight ref={fire} color="#ff721b" position-y={1} distance={6} />
      </group>
      <group position={kiln.position}>
        <pointLight position={[0, 0.7, 0.7]} intensity={3} color="#ff7429" distance={4} />
      </group>
      <points ref={particles} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        </bufferGeometry>
        <pointsMaterial size={1.7} transparent opacity={0.44} depthWrite={false} color="#ffdf9a" />
      </points>
      <WorldEffects meta={meta} time={time} />
      <group ref={ripples} position={basin.position}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position-y={0.62} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.973, 1, 48]} />
            <meshBasicMaterial transparent depthWrite={false} color="#b3faff" />
          </mesh>
        ))}
      </group>
      <points ref={fountain} position={basin.position} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[water, 3]} />
        </bufferGeometry>
        <pointsMaterial size={3} transparent opacity={0.85} color="#9be7ed" depthWrite={false} />
      </points>
    </>
  );
}
