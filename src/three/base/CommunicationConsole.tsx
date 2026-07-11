import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat, hologramMat } from "../utils";

/**
 * Doctor Angel's comm console: slanted control panel, hologram projector,
 * speaker pods, translucent screen, blinking status lights, articulated
 * cable arm — plus rabbit-ear antennas that wiggle when a mission waits.
 */
export function CommunicationConsole({ missionAvailable }: { missionAvailable: boolean }) {
  const earL = useRef<THREE.Mesh>(null);
  const earR = useRef<THREE.Mesh>(null);
  const lights = useRef<THREE.Mesh[]>([]);
  const screen = useRef<THREE.Mesh>(null);

  const body = useMemo(() => toyMat("#f8fbff"), []);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const pink = useMemo(() => toyMat("#ff6fae"), []);
  const holo = useMemo(() => hologramMat("#7c9cff", 0.35), []);
  const cyanGlow = useMemo(() => glowMat("#67e8f9", 1.6), []);
  const btnMats = useMemo(
    () => ["#ff6fae", "#67e8f9", "#ffe58a", "#83e6bd"].map((c) => glowMat(c, 0.6)),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const wig = missionAvailable ? Math.sin(t * 6) * 0.25 : Math.sin(t * 1.2) * 0.05;
    if (earL.current) earL.current.rotation.z = 0.2 + wig;
    if (earR.current) earR.current.rotation.z = -0.2 - wig;
    lights.current.forEach((m, i) => {
      if (!m) return;
      const on = Math.sin(t * (2 + i) + i * 2) > 0;
      (m.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? 1.8 : 0.15;
    });
    if (screen.current) {
      (screen.current.material as THREE.MeshBasicMaterial).opacity = 0.3 + Math.sin(t * 2) * 0.06;
    }
  });

  return (
    <group>
      {/* pedestal */}
      <mesh position={[0, 0.35, 0]} material={body} castShadow>
        <cylinderGeometry args={[0.32, 0.42, 0.7, 10]} />
      </mesh>
      {/* slanted control panel */}
      <group position={[0, 0.75, 0.18]} rotation={[-0.5, 0, 0]}>
        <mesh material={navy}>
          <boxGeometry args={[0.72, 0.06, 0.4]} />
        </mesh>
        {/* buttons */}
        {[-0.22, -0.08, 0.06, 0.2].map((x, i) => (
          <mesh
            key={i}
            ref={(m) => {
              if (m) lights.current[i] = m;
            }}
            position={[x, 0.04, 0.08]}
            material={btnMats[i]}
          >
            <cylinderGeometry args={[0.028, 0.028, 0.02, 10]} />
          </mesh>
        ))}
        <mesh position={[0, 0.035, -0.08]} material={pink}>
          <boxGeometry args={[0.3, 0.015, 0.1]} />
        </mesh>
      </group>
      {/* speaker pods */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.42, 0.85, 0]}>
          <mesh material={body}>
            <sphereGeometry args={[0.09, 12, 12]} />
          </mesh>
          <mesh position={[0, 0, 0.07]} material={navy}>
            <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
          </mesh>
        </group>
      ))}
      {/* hologram projector dish */}
      <mesh position={[0, 0.95, -0.05]} material={navy}>
        <cylinderGeometry args={[0.14, 0.18, 0.06, 12]} />
      </mesh>
      {/* translucent screen where Angel appears */}
      <mesh ref={screen} position={[0, 1.5, -0.05]} material={holo}>
        <planeGeometry args={[0.95, 0.75]} />
      </mesh>
      <mesh position={[0, 1.5, -0.06]} material={cyanGlow}>
        <torusGeometry args={[0.09, 0.008, 6, 24]} />
      </mesh>
      {/* rabbit-ear antennas */}
      <mesh ref={earL} position={[0.3, 1.95, -0.05]} material={pink}>
        <capsuleGeometry args={[0.03, 0.22, 6, 8]} />
      </mesh>
      <mesh ref={earR} position={[-0.3, 1.95, -0.05]} material={pink}>
        <capsuleGeometry args={[0.03, 0.22, 6, 8]} />
      </mesh>
      {/* articulated cable arm */}
      <group position={[0.32, 0.1, 0.25]}>
        <mesh rotation={[0, 0, 0.5]} material={navy}>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
        </mesh>
        <mesh position={[0.11, 0.16, 0]} material={pink}>
          <sphereGeometry args={[0.035, 8, 8]} />
        </mesh>
        <mesh position={[0.15, 0.3, 0]} rotation={[0, 0, -0.4]} material={navy}>
          <cylinderGeometry args={[0.015, 0.015, 0.25, 8]} />
        </mesh>
      </group>
      {/* floor cable */}
      <mesh position={[-0.2, 0.02, 0.4]} rotation={[-Math.PI / 2, 0, 0.7]} material={navy}>
        <torusGeometry args={[0.18, 0.02, 6, 20, Math.PI * 1.3]} />
      </mesh>
    </group>
  );
}
