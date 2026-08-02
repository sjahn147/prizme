import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat } from "../utils";

/**
 * Prizmi's charging bed: rabbit-ear backboard, round cushion, charge
 * terminal, status gauge and a tiny tool tray — sized exactly for one
 * sleepy robot rabbit.
 */
export function ChargingBed({ charged }: { charged: boolean }) {
  const gauge = useRef<THREE.Mesh>(null);

  const shell = useMemo(() => toyMat("#f8fbff"), []);
  const cushion = useMemo(() => toyMat("#ffd6e8", { roughness: 0.75 }), []);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const glow = useMemo(() => glowMat("#83e6bd", 1.4), []);
  const pink = useMemo(() => toyMat("#ff6fae"), []);

  useFrame(({ clock }) => {
    if (gauge.current) {
      const m = gauge.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = charged ? 1.6 : 0.5 + Math.sin(clock.elapsedTime * 3) * 0.35;
    }
  });

  return (
    <group>
      {/* base pod */}
      <mesh position={[0, 0.12, 0]} material={shell} castShadow>
        <cylinderGeometry args={[0.42, 0.48, 0.24, 14]} />
      </mesh>
      {/* round cushion */}
      <mesh position={[0, 0.27, 0.02]} scale={[1, 0.4, 1]} material={cushion}>
        <sphereGeometry args={[0.36, 16, 12]} />
      </mesh>
      {/* rabbit-ear backboard */}
      <group position={[0, 0.45, -0.32]} rotation={[-0.25, 0, 0]}>
        <mesh material={shell}>
          <boxGeometry args={[0.6, 0.5, 0.07]} />
        </mesh>
        {[1, -1].map((s) => (
          <group key={s} position={[s * 0.17, 0.42, 0]} rotation={[0, 0, s * 0.12]}>
            <mesh material={shell}>
              <capsuleGeometry args={[0.06, 0.28, 6, 10]} />
            </mesh>
            <mesh position={[0, 0.02, 0.045]} scale={[0.55, 0.7, 0.4]} material={pink}>
              <capsuleGeometry args={[0.06, 0.26, 6, 10]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* charge terminal */}
      <group position={[0.34, 0.3, 0.28]}>
        <mesh material={navy}>
          <cylinderGeometry args={[0.05, 0.06, 0.16, 10]} />
        </mesh>
        <mesh position={[0, 0.1, 0]} material={glow}>
          <sphereGeometry args={[0.03, 8, 8]} />
        </mesh>
        {/* coiled cable */}
        <mesh position={[-0.08, -0.24, 0.05]} rotation={[-Math.PI / 2, 0, 0]} material={navy}>
          <torusGeometry args={[0.1, 0.015, 6, 16, Math.PI * 1.5]} />
        </mesh>
      </group>
      {/* status gauge */}
      <group position={[-0.36, 0.35, 0.22]} rotation={[0, 0.6, 0]}>
        <mesh material={navy}>
          <boxGeometry args={[0.14, 0.22, 0.03]} />
        </mesh>
        <mesh ref={gauge} position={[0, charged ? 0 : -0.04, 0.018]} material={glow}>
          <boxGeometry args={[0.09, charged ? 0.16 : 0.08, 0.012]} />
        </mesh>
      </group>
      {/* tiny tool tray */}
      <group position={[0.15, 0.02, 0.52]}>
        <mesh position={[0, 0.03, 0]} material={navy}>
          <boxGeometry args={[0.26, 0.04, 0.16]} />
        </mesh>
        <mesh position={[-0.06, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} material={pink}>
          <cylinderGeometry args={[0.012, 0.012, 0.14, 6]} />
        </mesh>
        <mesh position={[0.05, 0.06, 0.03]} rotation={[0, 0.6, Math.PI / 2]} material={shell}>
          <capsuleGeometry args={[0.014, 0.08, 4, 6]} />
        </mesh>
      </group>
    </group>
  );
}
