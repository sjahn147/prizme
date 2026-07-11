import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat } from "../utils";

/**
 * Doctor Calamity — glitching holographic half-body: black hair and coat,
 * pale skin, sharp eyes, a playful-dangerous smirk, and the signature
 * black umbrella. Purple noise shards erode the hologram's edges.
 */
export function DoctorCalamity({ scale = 1 }: { scale?: number }) {
  const root = useRef<THREE.Group>(null);
  const shards = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const SHARDS = 10;

  const skin = useMemo(() => toyMat("#f3ecf5", { roughness: 0.5 }), []);
  const hair = useMemo(() => toyMat("#1c1826", { roughness: 0.4 }), []);
  const coat = useMemo(() => toyMat("#17121f", { roughness: 0.45 }), []);
  const purple = useMemo(() => glowMat("#63358a", 0.9), []);
  const magenta = useMemo(() => glowMat("#d14f9f", 1.1), []);
  const holo = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#63358a",
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (root.current) {
      // glitchy hologram: occasional horizontal jitter
      const glitch = Math.sin(t * 13.7) > 0.96 ? (Math.sin(t * 91) > 0 ? 0.03 : -0.03) : 0;
      root.current.position.x = glitch;
      root.current.position.y = Math.sin(t * 1.1) * 0.02;
      root.current.rotation.y = Math.sin(t * 0.3) * 0.08;
    }
    if (shards.current) {
      for (let i = 0; i < SHARDS; i++) {
        const a = t * 0.7 + (i / SHARDS) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * 0.85, -0.6 + ((t * 0.3 + i * 0.17) % 1.6), Math.sin(a) * 0.85);
        dummy.scale.setScalar(0.5 + Math.sin(t * 5 + i) * 0.3);
        dummy.rotation.set(a, a, 0);
        dummy.updateMatrix();
        shards.current.setMatrixAt(i, dummy.matrix);
      }
      shards.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group scale={scale}>
      <mesh material={holo}>
        <coneGeometry args={[0.9, 1.6, 24, 1, true]} />
      </mesh>
      {/* eroding virus shards around the hologram edge */}
      <instancedMesh ref={shards} args={[undefined, undefined, SHARDS]} frustumCulled={false}>
        <tetrahedronGeometry args={[0.035, 0]} />
        <meshBasicMaterial color="#d14f9f" transparent opacity={0.7} />
      </instancedMesh>
      <group ref={root}>
        {/* torso: long black coat, high collar */}
        <group position={[0, -0.15, 0]}>
          <mesh material={coat} scale={[1, 1.2, 0.7]}>
            <sphereGeometry args={[0.235, 18, 16]} />
          </mesh>
          {/* high collar */}
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.09, 0.2, 0.02]} rotation={[0, 0, s * -0.3]} material={coat}>
              <boxGeometry args={[0.08, 0.14, 0.06]} />
            </mesh>
          ))}
          {/* purple trim */}
          <mesh position={[0, 0.02, 0.155]} material={purple}>
            <boxGeometry args={[0.02, 0.3, 0.01]} />
          </mesh>
          {/* shoulders */}
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.22, 0.12, 0]} material={coat}>
              <sphereGeometry args={[0.085, 12, 12]} />
            </mesh>
          ))}
          {/* calamity brooch */}
          <mesh position={[0, 0.18, 0.14]} material={magenta}>
            <tetrahedronGeometry args={[0.03, 0]} />
          </mesh>
        </group>
        {/* neck + head */}
        <mesh position={[0, 0.08, 0]} material={skin}>
          <cylinderGeometry args={[0.04, 0.045, 0.07, 10]} />
        </mesh>
        <group position={[0, 0.25, 0]}>
          <mesh material={skin}>
            <sphereGeometry args={[0.155, 22, 20]} />
          </mesh>
          {/* sharp eyes: narrow, tilted */}
          {[1, -1].map((s) => (
            <group key={s} position={[s * 0.058, 0.005, 0.13]} rotation={[0, 0, s * 0.28]}>
              <mesh scale={[1.5, 0.55, 0.4]}>
                <sphereGeometry args={[0.02, 10, 8]} />
                <meshStandardMaterial color="#d14f9f" emissive="#d14f9f" emissiveIntensity={0.7} roughness={0.2} />
              </mesh>
            </group>
          ))}
          {/* smirk: asymmetric */}
          <mesh position={[0.025, -0.055, 0.135]} rotation={[0.2, 0, -0.35]}>
            <torusGeometry args={[0.022, 0.005, 6, 12, Math.PI * 0.8]} />
            <meshStandardMaterial color="#8c4a5e" roughness={0.5} />
          </mesh>
          {/* black hair: swept, one long side lock */}
          <mesh position={[0, 0.04, -0.02]} scale={[1.1, 1.05, 1.1]} material={hair}>
            <sphereGeometry args={[0.162, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          </mesh>
          <mesh position={[-0.1, -0.02, 0.09]} rotation={[0.2, 0, 0.5]} material={hair}>
            <capsuleGeometry args={[0.035, 0.16, 6, 10]} />
          </mesh>
          <mesh position={[0.12, 0.12, -0.02]} rotation={[0, 0, -0.7]} material={hair}>
            <coneGeometry args={[0.045, 0.16, 8]} />
          </mesh>
        </group>
        {/* the black umbrella, resting on shoulder */}
        <group position={[0.32, 0.18, -0.05]} rotation={[0, 0, -0.65]}>
          <mesh material={hair}>
            <cylinderGeometry args={[0.012, 0.012, 0.75, 8]} />
          </mesh>
          {/* canopy */}
          <group position={[0, 0.42, 0]}>
            <mesh material={coat}>
              <coneGeometry args={[0.3, 0.16, 8, 1, true]} />
            </mesh>
            <mesh position={[0, 0.1, 0]} material={magenta}>
              <coneGeometry args={[0.015, 0.06, 6]} />
            </mesh>
            {/* rib tips */}
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.3, -0.08, Math.sin(a) * 0.3]} material={purple}>
                  <sphereGeometry args={[0.012, 6, 6]} />
                </mesh>
              );
            })}
          </group>
          {/* curved handle */}
          <mesh position={[0.03, -0.4, 0]} rotation={[0, 0, Math.PI / 2]} material={hair}>
            <torusGeometry args={[0.035, 0.01, 8, 16, Math.PI]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
