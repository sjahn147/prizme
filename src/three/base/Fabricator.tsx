import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat } from "../utils";

/**
 * The prism fabricator: round print chamber with transparent dome, three
 * material capsules, a spinning prism ring, output tray and a small robot
 * arm. The inner ring spins slowly whenever something is craftable.
 */
export function Fabricator({ craftable, crafting = false }: { craftable: boolean; crafting?: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const arm = useRef<THREE.Group>(null);

  const body = useMemo(() => toyMat("#f8fbff"), []);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const yellow = useMemo(() => toyMat("#ffe58a"), []);
  const glow = useMemo(() => glowMat("#67e8f9", 1.8), []);
  const dome = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#cfefff",
        transparent: true,
        opacity: 0.28,
        roughness: 0.08,
      }),
    [],
  );
  const capsuleMats = useMemo(
    () => ["#ff6fae", "#67e8f9", "#ffe58a"].map((c) => toyMat(c, { transparent: true, opacity: 0.85 })),
    [],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (ring.current) {
      const speed = crafting ? 6 : craftable ? 0.8 : 0.15;
      ring.current.rotation.y += delta * speed;
    }
    if (core.current) {
      core.current.rotation.y = t * (crafting ? 8 : 1.2);
      core.current.scale.setScalar(crafting ? 1 + Math.sin(t * 14) * 0.25 : 1);
      (core.current.material as THREE.MeshStandardMaterial).emissiveIntensity = crafting ? 3 : craftable ? 1.8 : 0.7;
    }
    if (arm.current) {
      arm.current.rotation.y = Math.sin(t * (crafting ? 4 : 0.6)) * 0.8;
    }
  });

  return (
    <group>
      {/* base drum */}
      <mesh position={[0, 0.3, 0]} material={body} castShadow>
        <cylinderGeometry args={[0.5, 0.58, 0.6, 14]} />
      </mesh>
      <mesh position={[0, 0.62, 0]} material={navy}>
        <cylinderGeometry args={[0.44, 0.5, 0.06, 14]} />
      </mesh>
      {/* print chamber + dome */}
      <mesh position={[0, 0.72, 0]} material={navy}>
        <cylinderGeometry args={[0.34, 0.36, 0.14, 14]} />
      </mesh>
      <mesh position={[0, 0.95, 0]} material={dome}>
        <sphereGeometry args={[0.34, 18, 14, 0, Math.PI * 2, 0, Math.PI / 1.9]} />
      </mesh>
      {/* spinning prism ring inside */}
      <mesh ref={ring} position={[0, 0.92, 0]} material={glow}>
        <torusGeometry args={[0.2, 0.018, 8, 30]} />
      </mesh>
      <mesh ref={core} position={[0, 0.95, 0]} material={glow}>
        <octahedronGeometry args={[0.08, 0]} />
      </mesh>
      {/* three material capsules */}
      {capsuleMats.map((m, i) => {
        const a = (i / 3) * Math.PI * 2 + 0.6;
        return (
          <group key={i} position={[Math.cos(a) * 0.52, 0.62, Math.sin(a) * 0.52]}>
            <mesh material={m}>
              <capsuleGeometry args={[0.06, 0.12, 6, 10]} />
            </mesh>
            <mesh position={[0, 0.11, 0]} material={navy}>
              <cylinderGeometry args={[0.045, 0.045, 0.03, 10]} />
            </mesh>
          </group>
        );
      })}
      {/* output tray */}
      <group position={[0, 0.42, 0.5]}>
        <mesh material={yellow}>
          <boxGeometry args={[0.4, 0.05, 0.26]} />
        </mesh>
        <mesh position={[0, 0.04, -0.02]} material={navy}>
          <boxGeometry args={[0.34, 0.03, 0.18]} />
        </mesh>
      </group>
      {/* small robot arm on top */}
      <group ref={arm} position={[0.28, 1.1, -0.14]}>
        <mesh material={navy}>
          <sphereGeometry args={[0.045, 10, 10]} />
        </mesh>
        <mesh position={[0.03, 0.1, 0]} rotation={[0, 0, -0.4]} material={body}>
          <cylinderGeometry args={[0.018, 0.018, 0.2, 8]} />
        </mesh>
        <mesh position={[0.08, 0.19, 0]} material={glow}>
          <coneGeometry args={[0.025, 0.06, 8]} />
        </mesh>
      </group>
      {/* sticker */}
      <mesh position={[0, 0.35, 0.56]} rotation={[0, 0, 0.15]} material={yellow}>
        <circleGeometry args={[0.07, 12]} />
      </mesh>
    </group>
  );
}
