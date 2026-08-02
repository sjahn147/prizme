import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat } from "../utils";
import { SEEDED_HEROES } from "../../data/seededHeroes";

const THEME_COLORS: Record<string, string> = {
  cafe: "#ff6fae",
  garage: "#7c9cff",
  greenhouse: "#83e6bd",
};

/**
 * Connect portal: rabbit-ear silhouette arch with a translucent membrane,
 * miniature previews of the linked bases floating inside, network lines
 * and per-base sync status lights.
 */
export function ConnectPortal({ syncedIds }: { syncedIds: string[] }) {
  const membrane = useRef<THREE.Mesh>(null);
  const minis = useRef<THREE.Group>(null);

  const frame = useMemo(() => toyMat("#f8fbff"), []);
  const pink = useMemo(() => toyMat("#ff6fae"), []);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const membraneMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#9db8ff",
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  );
  const lineMat = useMemo(() => glowMat("#67e8f9", 1.2), []);
  const doneMat = useMemo(() => glowMat("#83e6bd", 1.6), []);
  const waitMat = useMemo(() => glowMat("#ffe58a", 0.9), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (membrane.current) {
      (membrane.current.material as THREE.MeshBasicMaterial).opacity = 0.24 + Math.sin(t * 1.6) * 0.08;
    }
    if (minis.current) {
      minis.current.rotation.y = t * 0.3;
      minis.current.position.y = 1.05 + Math.sin(t * 1.2) * 0.05;
    }
  });

  return (
    <group>
      {/* arch: two pillars + top ring */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * 0.85, 0.9, 0]} material={frame} castShadow>
          <capsuleGeometry args={[0.12, 1.5, 6, 12]} />
        </mesh>
      ))}
      <mesh position={[0, 1.8, 0]} rotation={[0, 0, Math.PI / 2]} material={frame}>
        <capsuleGeometry args={[0.1, 1.55, 6, 12]} />
      </mesh>
      {/* rabbit ears on top of the arch */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.45, 2.15, 0]} rotation={[0, 0, s * 0.2]}>
          <mesh material={frame}>
            <capsuleGeometry args={[0.09, 0.45, 6, 10]} />
          </mesh>
          <mesh position={[0, 0.02, 0.06]} scale={[0.55, 0.75, 0.4]} material={pink}>
            <capsuleGeometry args={[0.09, 0.42, 6, 10]} />
          </mesh>
        </group>
      ))}
      {/* membrane */}
      <mesh ref={membrane} position={[0, 0.95, 0]} material={membraneMat}>
        <planeGeometry args={[1.55, 1.65]} />
      </mesh>
      {/* floating miniature bases inside */}
      <group ref={minis} position={[0, 1.05, 0.05]}>
        {SEEDED_HEROES.map((h, i) => {
          const a = (i / SEEDED_HEROES.length) * Math.PI * 2;
          const color = THEME_COLORS[h.baseTheme];
          const synced = syncedIds.includes(h.id);
          return (
            <group key={h.id} position={[Math.cos(a) * 0.42, Math.sin(i * 2.1) * 0.12, Math.sin(a) * 0.42]} scale={0.45}>
              {/* tiny hex base */}
              <mesh material={navy}>
                <cylinderGeometry args={[0.28, 0.32, 0.08, 6]} />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <sphereGeometry args={[0.16, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color={color} transparent opacity={0.6} roughness={0.2} />
              </mesh>
              {/* theme centre prop */}
              <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[0.08, 0.1, 0.08]} />
                <meshStandardMaterial color={color} />
              </mesh>
              {/* sync status light */}
              <mesh position={[0, 0.35, 0]} material={synced ? doneMat : waitMat}>
                <sphereGeometry args={[0.045, 8, 8]} />
              </mesh>
            </group>
          );
        })}
        {/* network lines between minis */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={lineMat}>
          <torusGeometry args={[0.42, 0.008, 6, 32]} />
        </mesh>
      </group>
      {/* base plinth */}
      <mesh position={[0, 0.06, 0]} material={navy}>
        <cylinderGeometry args={[1.05, 1.15, 0.12, 8]} />
      </mesh>
      <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
        <ringGeometry args={[0.85, 0.9, 32]} />
      </mesh>
    </group>
  );
}
