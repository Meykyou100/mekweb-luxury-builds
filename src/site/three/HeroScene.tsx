import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { buildMarkCurve, MARK_DOT, MARK_STROKE, MARK_POINTS } from "./markPath";
import { heroState } from "./heroState";
import type { Tier } from "@site/lib/capabilities";
import { useTheme } from "@site/lib/theme";

const damp = THREE.MathUtils.damp;

/** The MekWeb mark as a lacquered 3D tube that draws itself in. */
function Mark({ tier }: { tier: Tier }) {
  const group = useRef<THREE.Group>(null!);
  const tube = useRef<THREE.Mesh>(null!);
  const endCap = useRef<THREE.Mesh>(null!);
  const dot = useRef<THREE.Mesh>(null!);
  const ring = useRef<THREE.Mesh>(null!);
  const { size } = useThree();
  // Layout breakpoint follows the viewport (the canvas itself is only 60 % wide on desktop); re-evaluated on resize via `size`.
  const narrow = window.innerWidth < 900;

  const { geometry, total, curve } = useMemo(() => {
    const c = buildMarkCurve(0.22);
    const segs = tier === "full" ? 420 : 220;
    const radial = tier === "full" ? 40 : 20;
    const g = new THREE.TubeGeometry(c as unknown as THREE.Curve<THREE.Vector3>, segs, MARK_STROKE, radial, false);
    return { geometry: g, total: g.index!.count, curve: c };
  }, [tier]);

  const lacquer = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#050506",
        roughness: 0.32,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.1,
      }),
    [],
  );
  const gold = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#F6D44C",
        roughness: 0.35,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        emissive: new THREE.Color("#F6D44C"),
        emissiveIntensity: 0.18,
        envMapIntensity: 0.6,
      }),
    [],
  );
  // Dark theme: lift the lacquer slightly and let the reflections do the work.
  const theme = useTheme();
  useEffect(() => {
    const dark = theme === "dark";
    lacquer.color.set(dark ? "#141418" : "#050506");
    lacquer.envMapIntensity = dark ? 1.9 : 1.1;
    lacquer.roughness = dark ? 0.26 : 0.32;
    gold.emissiveIntensity = dark ? 0.32 : 0.18;
  }, [theme, lacquer, gold]);
  const chrome = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#d9d9de", roughness: 0.08, metalness: 1, envMapIntensity: 1.2 }),
    [],
  );

  const capStart = new THREE.Vector3(...MARK_POINTS[0], 0);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const s = heroState.scroll;
    // Intro: draw the stroke along its path, then pop the dot.
    if (!heroState.hold) heroState.intro = Math.min(1, heroState.intro + dt * 0.55);
    const p = 1 - Math.pow(1 - heroState.intro, 3);
    const count = Math.max(0, Math.floor((total * p) / 6) * 6);
    geometry.setDrawRange(0, count);
    curve.getPointAt(Math.max(0.0001, Math.min(1, p)), tmp);
    endCap.current.position.copy(tmp);
    endCap.current.visible = p > 0.002;
    const dotIn = THREE.MathUtils.smoothstep(heroState.intro, 0.8, 1);
    const pulse = 1 + Math.sin(t * 2.2) * 0.02;
    dot.current.scale.setScalar(Math.max(0.0001, dotIn * pulse));

    // Pointer tilt + idle float + scroll choreography.
    const g = group.current;
    g.rotation.y = damp(g.rotation.y, heroState.pointerX * 0.45 + Math.sin(t * 0.35) * 0.12 + s * Math.PI * 0.9, 3.5, dt);
    g.rotation.x = damp(g.rotation.x, -heroState.pointerY * 0.25 + s * 0.35, 3.5, dt);
    g.position.y = damp(g.position.y, Math.sin(t * 0.8) * 0.06 + s * 1.4 + (narrow ? -0.05 : 0.15), 4, dt);
    // Desktop: the canvas covers the right 60 % of the hero (CSS .hero__stage). Right-align the
    // mark inside it so it never sits behind the headline (visible width at z=0: 2·d·tan(fov/2)·aspect).
    const base = narrow ? 0.95 : 0.68;
    const halfW = (2 * 7.2 * Math.tan((35 * Math.PI) / 360) * (size.width / size.height)) / 2;
    const targetX = narrow ? 0 : Math.max(0, halfW - 0.55 - 1.4 * base) - s * 0.4;
    g.position.x = damp(g.position.x, targetX, 4, dt);
    const sc = base * (1 - s * 0.25);
    g.scale.setScalar(damp(g.scale.x, sc, 4, dt));

    ring.current.rotation.z = t * 0.12;
    ring.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.4) * 0.08;
  });

  return (
    <group ref={group}>
      <mesh ref={tube} geometry={geometry} material={lacquer} castShadow />
      <mesh position={capStart} material={lacquer}>
        <sphereGeometry args={[MARK_STROKE, 32, 32]} />
      </mesh>
      <mesh ref={endCap} material={lacquer}>
        <sphereGeometry args={[MARK_STROKE, 32, 32]} />
      </mesh>
      <mesh ref={dot} position={[MARK_DOT.x, MARK_DOT.y, 0]} material={gold} scale={0.0001}>
        <sphereGeometry args={[MARK_DOT.r, 64, 64]} />
      </mesh>
      <mesh ref={ring} position={[0, 0, -0.6]} material={chrome}>
        <torusGeometry args={[1.85, 0.012, 16, tier === "full" ? 220 : 120]} />
      </mesh>
    </group>
  );
}

/** Studio lighting built from procedural light-formers (no HDR download). */
function Studio({ dark }: { dark: boolean }) {
  return (
    <Environment key={dark ? "dark" : "light"} resolution={256} frames={1}>
      <color attach="background" args={["#141416"]} />
      <Lightformer form="rect" intensity={4} position={[0, 5, -2]} scale={[12, 2, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={2.5} position={[-5, 1, 1]} scale={[3, 8, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={dark ? 4.5 : 3} color="#F6D44C" position={[5, 0, 0]} scale={[2, 8, 1]} rotation-y={-Math.PI / 2} />
      <Lightformer form="ring" intensity={2} position={[0, 0, 6]} scale={3} />
      <Lightformer form="rect" intensity={1.2} position={[0, -4, 2]} scale={[10, 2, 1]} rotation-x={-Math.PI / 2} />
    </Environment>
  );
}

function Rig() {
  useFrame((state, dt) => {
    const cam = state.camera;
    cam.position.x = damp(cam.position.x, heroState.pointerX * 0.25, 2, dt);
    cam.position.y = damp(cam.position.y, heroState.pointerY * 0.15, 2, dt);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({ tier, active }: { tier: Tier; active: boolean }) {
  const dark = useTheme() === "dark";
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={tier === "full" ? [1, 2] : [1, 1.5]}
      camera={{ position: [0, 0, 7.2], fov: 35 }}
      gl={{ antialias: tier === "full", alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} />
      <Mark tier={tier} />
      <ContactShadows position={[0, -2.1, 0]} opacity={dark ? 0.6 : 0.35} scale={14} blur={2.6} far={4.5} resolution={tier === "full" ? 512 : 256} frames={tier === "full" ? Infinity : 1} />
      <Studio dark={dark} />
      <Rig />
    </Canvas>
  );
}
