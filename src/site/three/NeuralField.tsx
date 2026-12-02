import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Tier } from "@site/lib/capabilities";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vGlow;
  varying float vSeed;

  // Simplex-style 3D noise (Ashima / Stefan Gustavson, MIT).
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }

  void main(){
    vec3 p = position;
    float t = uTime * 0.12;
    float n = snoise(vec3(p.x * 0.28, p.z * 0.28, t));
    float n2 = snoise(vec3(p.x * 0.9 + 4.0, p.z * 0.9, t * 1.7));
    p.y += n * 0.9 + n2 * 0.18;
    // Pointer creates a soft swell in the field.
    float d = distance(p.xz, uPointer * vec2(9.0, 5.0));
    float swell = exp(-d * d * 0.18);
    p.y += swell * 0.9;
    vGlow = smoothstep(0.2, 1.1, n + swell * 0.9);
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (2.0 + vGlow * 4.0 + aSeed * 1.5) * uPixelRatio * (8.0 / -mv.z);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uYellow;
  varying float vGlow;
  varying float vSeed;
  void main(){
    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.0, r);
    vec3 base = mix(vec3(0.55), vec3(1.0), vSeed);
    vec3 col = mix(base, uYellow, vGlow);
    gl_FragColor = vec4(col, a * (0.25 + vGlow * 0.75));
  }
`;

function Field({ tier }: { tier: Tier }) {
  const mat = useRef<THREE.ShaderMaterial>(null!);
  const pointer = useRef(new THREE.Vector2());
  const target = useRef(new THREE.Vector2());
  useEffect(() => {
    const onMove = (e: PointerEvent) =>
      target.current.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  const { geometry, uniforms } = useMemo(() => {
    const cols = tier === "full" ? 180 : 110;
    const rows = tier === "full" ? 90 : 56;
    const pos = new Float32Array(cols * rows * 3);
    const seed = new Float32Array(cols * rows);
    let k = 0;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++, k++) {
        pos[k * 3] = (i / (cols - 1) - 0.5) * 22;
        pos[k * 3 + 1] = 0;
        pos[k * 3 + 2] = (j / (rows - 1) - 0.5) * 12;
        seed[k] = Math.random();
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return {
      geometry: g,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2() },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uYellow: { value: new THREE.Color("#F6D44C") },
      },
    };
  }, [tier]);

  useFrame((_, dt) => {
    uniforms.uTime.value += dt;
    pointer.current.lerp(target.current, 1 - Math.exp(-dt * 3));
    uniforms.uPointer.value.set(pointer.current.x, -pointer.current.y);
  });

  return (
    <points geometry={geometry} rotation-x={0.1}>
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function NeuralField({ tier, active }: { tier: Tier; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, tier === "full" ? 1.75 : 1.25]}
      camera={{ position: [0, 3.2, 8.5], fov: 45, rotation: [-0.36, 0, 0] }}
      gl={{ antialias: false, alpha: true }}
      aria-hidden="true"
    >
      <Field tier={tier} />
    </Canvas>
  );
}
