import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat } from "../utils";

/**
 * The hexagonal secret-base shell: soft-reflective floor with a prism
 * light ring, wall panels with emissive trim, a transparent dome and a
 * window looking out at the night city.
 */
export function BaseRoom({ accent = "#67e8f9", floorColor = "#2c2947", theme = "hero" }: { accent?: string; floorColor?: string; theme?: string }) {
  const ringRef = useRef<THREE.Mesh>(null);

  const floor = useMemo(() => toyMat(floorColor, { roughness: 0.25, metalness: 0.15 }), [floorColor]);
  const wall = useMemo(() => toyMat("#37335a", { roughness: 0.6 }), []);
  const trim = useMemo(() => glowMat(accent, 0.9), [accent]);
  const domeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#7c9cff",
        transparent: true,
        opacity: 0.07,
        roughness: 0.1,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );
  const nightMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#151228", side: THREE.BackSide }),
    [],
  );

  useFrame(({ clock }) => {
    if (ringRef.current) {
      (ringRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        0.8 + Math.sin(clock.elapsedTime * 1.5) * 0.25;
    }
  });

  // wall segments around the back half (leave the camera side open)
  const segments = [2, 3, 4].map((i) => {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6 + Math.PI / 2;
    return { a, x: Math.cos(a) * 3.9, z: Math.sin(a) * 3.9 };
  });

  return (
    <group>
      {/* night sky shell + a few distant city lights */}
      <mesh material={nightMat}>
        <sphereGeometry args={[14, 24, 16]} />
      </mesh>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const r = 11 + (i % 3);
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.5 + (i % 4) * 1.1, Math.sin(a) * r]}>
            <boxGeometry args={[0.4, 1.5 + (i % 3), 0.4]} />
            <meshBasicMaterial color={i % 2 ? "#2a2547" : "#332c52"} />
          </mesh>
        );
      })}
      {/* floor */}
      <mesh rotation={[0, Math.PI / 6, 0]} position={[0, -0.06, 0]} material={floor} receiveShadow>
        <cylinderGeometry args={[4.3, 4.5, 0.12, 6]} />
      </mesh>
      {/* prism light ring in the floor */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={trim}>
        <ringGeometry args={[3.2, 3.3, 48]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[1.7, 1.74, 48]} />
        <meshBasicMaterial color={accent} transparent opacity={0.35} />
      </mesh>
      {/* radial seams */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, a]} position={[0, 0.003, 0]}>
            <planeGeometry args={[0.03, 4.2]} />
            <meshBasicMaterial color="#221f3b" />
          </mesh>
        );
      })}
      {/* back wall panels with emissive trim */}
      {segments.map((s, i) => (
        <group key={i} position={[s.x, 1.3, s.z]} rotation={[0, -s.a + Math.PI / 2, 0]}>
          <mesh material={wall} receiveShadow>
            <boxGeometry args={[4.05, 2.6, 0.18]} />
          </mesh>
          <mesh position={[0, 1.16, 0.1]} material={trim}>
            <boxGeometry args={[3.9, 0.06, 0.03]} />
          </mesh>
          {/* panel lines */}
          {[-1.2, 0, 1.2].map((x, j) => (
            <mesh key={j} position={[x, 0, 0.096]}>
              <planeGeometry args={[0.03, 2.5]} />
              <meshBasicMaterial color="#221f3b" />
            </mesh>
          ))}
          {/* window on the middle panel */}
          {i === 1 && theme === "hero" && (
            <group position={[0, 0.35, 0.1]}>
              <mesh>
                <planeGeometry args={[1.7, 1.0]} />
                <meshBasicMaterial color="#101828" />
              </mesh>
              <mesh position={[0, 0, 0.005]}>
                <planeGeometry args={[1.7, 1.0]} />
                <meshBasicMaterial color="#67e8f9" transparent opacity={0.08} />
              </mesh>
              {/* skyline silhouettes */}
              {[-0.55, -0.2, 0.15, 0.5].map((x, j) => (
                <mesh key={j} position={[x, -0.28 + (j % 2) * 0.1, 0.01]}>
                  <planeGeometry args={[0.2, 0.35 + (j % 3) * 0.15]} />
                  <meshBasicMaterial color="#221f3b" />
                </mesh>
              ))}
              {[0.35, -0.42, 0.1].map((x, j) => (
                <mesh key={j} position={[x, 0.05 + j * 0.09, 0.012]}>
                  <circleGeometry args={[0.015, 6]} />
                  <meshBasicMaterial color="#ffe58a" />
                </mesh>
              ))}
              <mesh position={[0, 0, 0.02]} material={trim}>
                <boxGeometry args={[1.78, 0.04, 0.02]} />
              </mesh>
            </group>
          )}
        </group>
      ))}
      {/* transparent dome */}
      <mesh position={[0, 0.4, 0]} material={domeMat}>
        <sphereGeometry args={[4.9, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}
