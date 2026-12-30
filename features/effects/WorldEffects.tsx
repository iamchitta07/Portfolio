import { useMemo, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type { WorldMetadata } from "@/lib/world-metadata";

const face = `
varying vec2 v;
void main(){
 v=uv;
 vec4 center=modelViewMatrix[3];
 center.xy+=position.xy;
 gl_Position=projectionMatrix*center;
}`;
const beacon = `
varying vec2 v;uniform float t;
void main(){
 vec2 p=abs(v-.5)*2.;
 float r=length(p),d=p.x+p.y;
 float pulse=.5+.5*sin(t*3.);
 float aa=max(.008,fwidth(d));
 vec3 c=mix(vec3(.035,.27,.25),vec3(1.,.81,.35),smoothstep(.335-aa,.335+aa,d));
 c=mix(c,vec3(.28,.13,.045),smoothstep(.42-aa,.42+aa,d));
 c=mix(c,vec3(1.,.98,.73),1.-smoothstep(.12,.12+aa,r));
 c+=vec3(.26,.43,.29)*exp(-r*7.)*pulse;
 float shape=1.-smoothstep(.47,.47+aa,d);
 float glow=(1.-smoothstep(.21,.96,r))*(.46+.38*pulse);
 gl_FragColor=vec4(mix(vec3(1.,.83,.32),c,shape),max(shape,glow));
}`;

export function WorldEffects({ meta, time }: { meta: WorldMetadata; time: RefObject<number> }) {
  const uniforms = useMemo(() => ({ t: { value: 0 } }), []);
  useFrame(() => {
    uniforms.t.value = time.current;
  });
  return (
    <>
      {meta.interactions.map(
        ({
          section_id,
          position: {
            gltf: [x, y, z],
          },
        }) => (
          <mesh key={section_id} position={[x, y + 3.35, z]} renderOrder={50}>
            <planeGeometry args={[1.68, 1.68]} />
            <shaderMaterial
              transparent
              depthWrite={false}
              depthTest={false}
              uniforms={uniforms}
              vertexShader={face}
              fragmentShader={beacon}
            />
          </mesh>
        ),
      )}
    </>
  );
}
