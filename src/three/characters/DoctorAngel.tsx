import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat } from "../utils";

/**
 * Doctor Angel — holographic half-body figure: blonde hair, white lab coat
 * with pink/gold points, calm authority. A tiny assistant Prizmi tidies up
 * beside her during transmissions. Rendered inside a hologram cone.
 */
export function DoctorAngel({ scale = 1 }: { scale?: number }) {
  const root = useRef<THREE.Group>(null);
  const tinyPrizmi = useRef<THREE.Group>(null);

  const skin = useMemo(() => toyMat("#ffe9dc", { roughness: 0.55 }), []);
  const hair = useMemo(() => toyMat("#ffd98a", { roughness: 0.45 }), []);
  const coat = useMemo(() => toyMat("#f8fbff", { roughness: 0.4 }), []);
  const pink = useMemo(() => toyMat("#ff6fae"), []);
  const gold = useMemo(() => toyMat("#ffd166", { metalness: 0.5, roughness: 0.25 }), []);
  const lip = useMemo(() => toyMat("#e0435f", { roughness: 0.35 }), []);
  const holo = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#ffd1e6",
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (root.current) {
      root.current.position.y = Math.sin(t * 1.4) * 0.02;
      root.current.rotation.y = Math.sin(t * 0.4) * 0.06;
    }
    if (tinyPrizmi.current) {
      tinyPrizmi.current.position.x = 0.55 + Math.sin(t * 1.8) * 0.06;
      tinyPrizmi.current.position.y = -0.25 + Math.abs(Math.sin(t * 3.5)) * 0.04;
      tinyPrizmi.current.rotation.y = Math.sin(t * 1.8) > 0 ? 0.6 : -0.6;
    }
  });

  return (
    <group scale={scale}>
      {/* hologram cone */}
      <mesh position={[0, 0, 0]} material={holo}>
        <coneGeometry args={[0.9, 1.6, 24, 1, true]} />
      </mesh>
      <group ref={root}>
        {/* half body: coat torso */}
        <group position={[0, -0.15, 0]}>
          <mesh material={coat} scale={[1, 1.15, 0.72]}>
            <sphereGeometry args={[0.24, 18, 16]} />
          </mesh>
          {/* coat lapels */}
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.07, 0.13, 0.14]} rotation={[0.15, 0, s * 0.5]} material={coat}>
              <boxGeometry args={[0.07, 0.16, 0.02]} />
            </mesh>
          ))}
          {/* inner blouse + brooch */}
          <mesh position={[0, 0.1, 0.15]} material={pink}>
            <boxGeometry args={[0.08, 0.14, 0.02]} />
          </mesh>
          <mesh position={[0, 0.16, 0.17]} material={gold}>
            <octahedronGeometry args={[0.025, 0]} />
          </mesh>
          {/* shoulders */}
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.22, 0.1, 0]} material={coat}>
              <sphereGeometry args={[0.08, 12, 12]} />
            </mesh>
          ))}
          {/* id badge */}
          <mesh position={[0.13, 0.02, 0.16]} rotation={[0, 0.1, 0]} material={gold}>
            <boxGeometry args={[0.05, 0.07, 0.01]} />
          </mesh>
        </group>
        {/* neck + head */}
        <mesh position={[0, 0.08, 0]} material={skin}>
          <cylinderGeometry args={[0.04, 0.045, 0.07, 10]} />
        </mesh>
        <group position={[0, 0.25, 0]}>
          <mesh material={skin}>
            <sphereGeometry args={[0.16, 22, 20]} />
          </mesh>
          {/* calm eyes: half-lidded */}
          {[1, -1].map((s) => (
            <group key={s} position={[s * 0.06, 0.0, 0.135]}>
              <mesh scale={[1, 1.1, 0.4]}>
                <sphereGeometry args={[0.02, 10, 10]} />
                <meshStandardMaterial color="#3a5a8c" roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.014, 0.004]} scale={[1.3, 0.5, 0.4]}>
                <sphereGeometry args={[0.02, 8, 6]} />
                <meshStandardMaterial color="#ffe9dc" roughness={0.55} />
              </mesh>
            </group>
          ))}
          {/* red lips */}
          <mesh position={[0, -0.06, 0.145]} scale={[1.4, 0.55, 0.5]} material={lip}>
            <sphereGeometry args={[0.02, 10, 8]} />
          </mesh>
          {/* blonde hair: sweeping updo */}
          <mesh position={[0, 0.045, -0.02]} scale={[1.12, 1.05, 1.12]} material={hair}>
            <sphereGeometry args={[0.165, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          </mesh>
          <mesh position={[0, 0.17, -0.08]} material={hair}>
            <sphereGeometry args={[0.09, 14, 12]} />
          </mesh>
          <mesh position={[0.1, 0.1, 0.1]} rotation={[0.4, 0, -0.9]} material={hair}>
            <capsuleGeometry args={[0.035, 0.12, 6, 10]} />
          </mesh>
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.14, -0.06, 0.02]} rotation={[0, 0, s * 0.15]} material={hair}>
              <capsuleGeometry args={[0.03, 0.14, 6, 10]} />
            </mesh>
          ))}
          {/* gold hair pin */}
          <mesh position={[0.09, 0.15, 0.06]} material={gold}>
            <octahedronGeometry args={[0.02, 0]} />
          </mesh>
        </group>
        {/* tiny assistant prizmi tidying beside her */}
        <group ref={tinyPrizmi} position={[0.55, -0.25, 0.1]} scale={0.45}>
          <mesh position={[0, 0.15, 0]} material={coat}>
            <sphereGeometry args={[0.12, 14, 14]} />
          </mesh>
          <mesh position={[0, 0.33, 0]} material={coat}>
            <sphereGeometry args={[0.1, 14, 14]} />
          </mesh>
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.05, 0.47, 0]} rotation={[0, 0, s * 0.2]} material={pink}>
              <capsuleGeometry args={[0.025, 0.12, 6, 8]} />
            </mesh>
          ))}
          <mesh position={[0, 0.34, 0.085]}>
            <sphereGeometry args={[0.05, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#101828" roughness={0.3} />
          </mesh>
          {/* it holds a tiny broom */}
          <mesh position={[0.12, 0.18, 0.05]} rotation={[0, 0, -0.5]} material={gold}>
            <cylinderGeometry args={[0.008, 0.008, 0.2, 6]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
