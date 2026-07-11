import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PrizmiConfig } from "../../state/types";
import { toyMat, glowMat } from "../utils";
import { prizmiFaceTexture, type PrizmiExpression } from "./prizmiFace";

export type PrizmiPose = "idle" | "run" | "jump" | "pet" | "absorb" | "print" | "boop" | "sleep";

type Props = {
  config: PrizmiConfig;
  expression?: PrizmiExpression;
  pose?: PrizmiPose;
  scale?: number;
  /** amount of stored prism energy 0..1, fills the belly tank */
  energy?: number;
  onClick?: (e: { stopPropagation: () => void }) => void;
};

function Ear({ side, style, paint }: { side: 1 | -1; style: string; paint: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.rotation.z = side * (0.14 + Math.sin(t * 2.2 + side) * 0.08);
    ref.current.rotation.x = Math.sin(t * 1.7) * 0.05;
  });
  const shell = useMemo(() => toyMat("#f8fbff"), []);
  const inner = useMemo(() => toyMat(paint, { roughness: 0.5 }), [paint]);
  const glow = useMemo(() => glowMat("#67e8f9", 1.2), []);

  return (
    <group position={[side * 0.09, 0.16, 0]} ref={ref}>
      {/* joint ball */}
      <mesh material={shell}>
        <sphereGeometry args={[0.045, 12, 12]} />
      </mesh>
      {style === "rabbit" && (
        <group position={[0, 0.16, 0]}>
          <mesh material={shell}>
            <capsuleGeometry args={[0.045, 0.24, 6, 12]} />
          </mesh>
          <mesh position={[0, 0.02, 0.03]} scale={[0.6, 0.75, 0.5]} material={inner}>
            <capsuleGeometry args={[0.045, 0.22, 6, 12]} />
          </mesh>
          <mesh position={[0, 0.19, 0]} material={glow}>
            <sphereGeometry args={[0.022, 8, 8]} />
          </mesh>
        </group>
      )}
      {style === "cat" && (
        <group position={[0, 0.1, 0]}>
          <mesh material={shell}>
            <coneGeometry args={[0.075, 0.17, 4]} />
          </mesh>
          <mesh position={[0, -0.005, 0.02]} scale={0.62} material={inner}>
            <coneGeometry args={[0.075, 0.17, 4]} />
          </mesh>
        </group>
      )}
      {style === "radar" && (
        <group position={[0, 0.12, 0]} rotation={[0, 0, side * -0.3]}>
          <mesh material={shell}>
            <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
          </mesh>
          <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2.6, 0, 0]} material={inner}>
            <sphereGeometry args={[0.075, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
          </mesh>
          <mesh position={[0, 0.11, 0.02]} material={glow}>
            <sphereGeometry args={[0.018, 8, 8]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function Tail({ style, paint }: { style: string; paint: string }) {
  const shell = useMemo(() => toyMat("#f8fbff"), []);
  const p = useMemo(() => toyMat(paint), [paint]);
  const glow = useMemo(() => glowMat("#67e8f9", 1.3), []);
  if (style === "puppy") {
    return (
      <group position={[0, 0.3, -0.2]} rotation={[0.9, 0, 0]}>
        <mesh material={p}>
          <capsuleGeometry args={[0.035, 0.14, 6, 10]} />
        </mesh>
        <mesh position={[0, 0.1, 0]} material={shell}>
          <sphereGeometry args={[0.04, 10, 10]} />
        </mesh>
      </group>
    );
  }
  if (style === "cable") {
    return (
      <group position={[0, 0.26, -0.2]} rotation={[1.2, 0, 0]}>
        <mesh material={shell}>
          <cylinderGeometry args={[0.015, 0.02, 0.18, 8]} />
        </mesh>
        <mesh position={[0, 0.11, 0]} material={glow}>
          <octahedronGeometry args={[0.05, 0]} />
        </mesh>
      </group>
    );
  }
  return (
    <mesh position={[0, 0.28, -0.21]} material={shell}>
      <sphereGeometry args={[0.06, 12, 12]} />
    </mesh>
  );
}

/**
 * Prizmi — the robot rabbit companion. Fully procedural: head shell, face
 * display, jointed ears, belly prism tank, arms/legs/foot pads, tail,
 * charging port, antenna and paint panels.
 */
export function Prizmi({ config, expression = "happy", pose = "idle", scale = 1, energy = 0.6, onClick }: Props) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const tank = useRef<THREE.Mesh>(null);

  const shellMat = useMemo(() => toyMat("#f8fbff"), []);
  const paintMat = useMemo(() => toyMat(config.paintColor), [config.paintColor]);
  const darkMat = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const coreMat = useMemo(() => glowMat("#67e8f9", 2), []);
  const faceTex = useMemo(() => prizmiFaceTexture(expression, config.faceStyle), [expression, config.faceStyle]);
  const heartMat = useMemo(() => glowMat("#ff6fae", 1.2), []);
  const tankMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#bfefff",
        transparent: true,
        opacity: 0.35,
        roughness: 0.1,
        metalness: 0,
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const g = root.current;
    const b = body.current;
    const h = head.current;
    if (!g || !b || !h) return;

    // reset
    b.position.y = 0;
    b.rotation.set(0, 0, 0);
    h.rotation.set(0, 0, 0);

    switch (pose) {
      case "idle":
        b.position.y = Math.sin(t * 2.2) * 0.012;
        h.rotation.z = Math.sin(t * 0.9) * 0.05;
        break;
      case "run":
        b.position.y = Math.abs(Math.sin(t * 9)) * 0.06;
        b.rotation.x = 0.18;
        if (armL.current) armL.current.rotation.x = Math.sin(t * 9) * 0.9;
        if (armR.current) armR.current.rotation.x = -Math.sin(t * 9) * 0.9;
        break;
      case "jump":
        b.position.y = Math.abs(Math.sin(t * 5)) * 0.22;
        if (armL.current) armL.current.rotation.z = 2.4;
        if (armR.current) armR.current.rotation.z = -2.4;
        break;
      case "pet":
        h.rotation.z = Math.sin(t * 6) * 0.12;
        b.rotation.z = Math.sin(t * 3) * 0.05;
        b.position.y = Math.sin(t * 6) * 0.02;
        break;
      case "absorb":
        b.position.y = Math.sin(t * 4) * 0.03;
        if (tank.current) {
          const m = tank.current.material as THREE.MeshPhysicalMaterial;
          m.opacity = 0.35 + Math.sin(t * 8) * 0.15;
        }
        break;
      case "print":
        b.rotation.x = 0.15;
        b.position.y = Math.sin(t * 10) * 0.008;
        break;
      case "boop":
        b.rotation.x = 0.28;
        b.position.y = Math.sin(t * 3) * 0.01;
        break;
      case "sleep":
        b.rotation.z = 0.25;
        b.position.y = -0.05 + Math.sin(t * 1.2) * 0.008;
        break;
    }
    if (pose !== "run" && pose !== "jump") {
      if (armL.current) armL.current.rotation.x = Math.sin(t * 2) * 0.12;
      if (armR.current) armR.current.rotation.x = -Math.sin(t * 2.2) * 0.12;
      if (armL.current) armL.current.rotation.z = 0.35;
      if (armR.current) armR.current.rotation.z = -0.35;
    }
  });

  const energyBits = useMemo(() => Math.max(1, Math.round(energy * 5)), [energy]);

  return (
    <group
      ref={root}
      scale={scale}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <group ref={body}>
        {/* ---- torso ---- */}
        <mesh position={[0, 0.3, 0]} scale={[1, 1.08, 0.92]} material={shellMat}>
          <sphereGeometry args={[0.21, 20, 20]} />
        </mesh>
        {/* side paint panels */}
        <mesh position={[0.17, 0.32, 0]} scale={[0.45, 0.8, 0.7]} material={paintMat}>
          <sphereGeometry args={[0.12, 14, 14]} />
        </mesh>
        <mesh position={[-0.17, 0.32, 0]} scale={[0.45, 0.8, 0.7]} material={paintMat}>
          <sphereGeometry args={[0.12, 14, 14]} />
        </mesh>
        {/* belly tank (transparent) with prism energy inside */}
        <mesh ref={tank} position={[0, 0.27, 0.13]} material={tankMat}>
          <sphereGeometry args={[0.115, 16, 16]} />
        </mesh>
        <mesh position={[0, 0.27, 0.13]} material={coreMat}>
          <octahedronGeometry args={[0.035, 0]} />
        </mesh>
        {Array.from({ length: energyBits }).map((_, i) => (
          <mesh
            key={i}
            position={[
              Math.cos((i / energyBits) * Math.PI * 2) * 0.055,
              0.25 + (i % 2) * 0.045,
              0.13 + Math.sin((i / energyBits) * Math.PI * 2) * 0.05,
            ]}
            material={coreMat}
          >
            <octahedronGeometry args={[0.016, 0]} />
          </mesh>
        ))}
        {/* tank rim */}
        <mesh position={[0, 0.27, 0.13]} rotation={[Math.PI / 2, 0, 0]} material={darkMat}>
          <torusGeometry args={[0.115, 0.012, 8, 24]} />
        </mesh>

        {/* ---- arms ---- */}
        <group ref={armL} position={[0.2, 0.34, 0]}>
          <mesh position={[0.04, -0.07, 0]} rotation={[0, 0, -0.3]} material={shellMat}>
            <capsuleGeometry args={[0.045, 0.1, 6, 10]} />
          </mesh>
          <mesh position={[0.075, -0.14, 0]} material={paintMat}>
            <sphereGeometry args={[0.045, 10, 10]} />
          </mesh>
        </group>
        <group ref={armR} position={[-0.2, 0.34, 0]}>
          <mesh position={[-0.04, -0.07, 0]} rotation={[0, 0, 0.3]} material={shellMat}>
            <capsuleGeometry args={[0.045, 0.1, 6, 10]} />
          </mesh>
          <mesh position={[-0.075, -0.14, 0]} material={paintMat}>
            <sphereGeometry args={[0.045, 10, 10]} />
          </mesh>
        </group>

        {/* ---- legs + foot pads ---- */}
        {[1, -1].map((s) => (
          <group key={s} position={[s * 0.09, 0.09, 0]}>
            <mesh material={shellMat}>
              <capsuleGeometry args={[0.05, 0.05, 6, 10]} />
            </mesh>
            <mesh position={[0, -0.055, 0.02]} scale={[1, 0.5, 1.35]} material={darkMat}>
              <sphereGeometry args={[0.058, 10, 10]} />
            </mesh>
          </group>
        ))}

        <Tail style={config.tailStyle} paint={config.paintColor} />

        {/* back charging port */}
        <group position={[0, 0.36, -0.19]} rotation={[0.5, 0, 0]}>
          <mesh material={darkMat}>
            <cylinderGeometry args={[0.045, 0.045, 0.02, 12]} />
          </mesh>
          <mesh position={[0, 0.012, 0]} material={coreMat}>
            <cylinderGeometry args={[0.02, 0.02, 0.01, 8]} />
          </mesh>
        </group>

        {/* ---- head ---- */}
        <group ref={head} position={[0, 0.62, 0]}>
          <mesh material={shellMat}>
            <sphereGeometry args={[0.19, 22, 22]} />
          </mesh>
          {/* face display */}
          <mesh position={[0, -0.01, 0.155]} rotation={[-0.06, 0, 0]}>
            <sphereGeometry args={[0.145, 20, 16, Math.PI * 0.62, Math.PI * 0.76, Math.PI * 0.28, Math.PI * 0.5]} />
            <meshStandardMaterial map={faceTex} roughness={0.2} emissive="#223" emissiveIntensity={0.4} />
          </mesh>
          {/* cheek paint */}
          <mesh position={[0.13, -0.05, 0.11]} material={paintMat}>
            <sphereGeometry args={[0.03, 8, 8]} />
          </mesh>
          <mesh position={[-0.13, -0.05, 0.11]} material={paintMat}>
            <sphereGeometry args={[0.03, 8, 8]} />
          </mesh>
          {/* ears */}
          <Ear side={1} style={config.earStyle} paint={config.paintColor} />
          <Ear side={-1} style={config.earStyle} paint={config.paintColor} />
          {/* antenna + status light */}
          <group position={[0, 0.19, -0.04]}>
            <mesh material={darkMat}>
              <cylinderGeometry args={[0.008, 0.008, 0.07, 6]} />
            </mesh>
            <mesh position={[0, 0.05, 0]} material={coreMat}>
              <sphereGeometry args={[0.018, 8, 8]} />
            </mesh>
          </group>
          {/* accessory slot: crafted heart-face adds a tiny heart clip */}
          {config.accessory === "heart-clip" && (
            <mesh position={[0.1, 0.14, 0.1]} rotation={[0, 0.4, 0]} material={heartMat}>
              <sphereGeometry args={[0.03, 8, 8]} />
            </mesh>
          )}
        </group>
      </group>
      {/* soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[0.24, 20]} />
        <meshBasicMaterial color="#000" transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  );
}
