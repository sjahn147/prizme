import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat } from "../utils";

/**
 * Suit wardrobe: open capsule with a slowly rotating mannequin wearing the
 * player's current suit colors, shelves with helmet/gloves/boots, and a
 * strip of color swatches.
 */
export function SuitRack({ primaryColor, accentColor }: { primaryColor: string; accentColor: string }) {
  const mannequin = useRef<THREE.Group>(null);

  const frame = useMemo(() => toyMat("#f8fbff"), []);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const primary = useMemo(() => toyMat(primaryColor), [primaryColor]);
  const accent = useMemo(() => toyMat(accentColor), [accentColor]);
  const glass = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#d7f4ff", transparent: true, opacity: 0.18, roughness: 0.1, side: THREE.DoubleSide }),
    [],
  );
  const glow = useMemo(() => glowMat("#d9c7ff", 1.1), []);
  const swatches = useMemo(
    () => ["#ff6fae", "#7c9cff", "#67e8f9", "#ffe58a", "#83e6bd", "#d9c7ff"].map((c) => toyMat(c)),
    [],
  );

  useFrame(({ clock }, delta) => {
    if (mannequin.current) mannequin.current.rotation.y += delta * 0.5;
    void clock;
  });

  return (
    <group>
      {/* platform */}
      <mesh position={[0, 0.06, 0]} material={navy} castShadow>
        <cylinderGeometry args={[0.55, 0.6, 0.12, 12]} />
      </mesh>
      {/* capsule glass */}
      <mesh position={[0, 1.05, 0]} material={glass}>
        <cylinderGeometry args={[0.5, 0.5, 1.9, 18, 1, true, Math.PI * 0.25, Math.PI * 1.5]} />
      </mesh>
      <mesh position={[0, 2.02, 0]} material={frame}>
        <cylinderGeometry args={[0.54, 0.5, 0.1, 18]} />
      </mesh>
      {/* rotating mannequin wearing current suit */}
      <group ref={mannequin} position={[0, 0.12, 0]}>
        <mesh position={[0, 0.35, 0]} material={navy}>
          <cylinderGeometry args={[0.04, 0.12, 0.6, 8]} />
        </mesh>
        <mesh position={[0, 0.85, 0]} scale={[1, 1.3, 0.75]} material={primary}>
          <sphereGeometry args={[0.17, 14, 12]} />
        </mesh>
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.19, 0.98, 0]} scale={[0.8, 0.55, 0.8]} material={accent}>
            <sphereGeometry args={[0.08, 10, 10]} />
          </mesh>
        ))}
        <mesh position={[0, 0.92, 0.12]} material={glow}>
          <octahedronGeometry args={[0.04, 0]} />
        </mesh>
        <mesh position={[0, 1.18, 0]} material={frame}>
          <sphereGeometry args={[0.1, 12, 12]} />
        </mesh>
      </group>
      {/* side shelf with helmet / gloves / boots */}
      <group position={[0.75, 0, 0]}>
        {[0.45, 0.95, 1.45].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} material={frame}>
            <boxGeometry args={[0.5, 0.04, 0.35]} />
          </mesh>
        ))}
        {/* helmet */}
        <mesh position={[0, 1.56, 0]} material={primary}>
          <sphereGeometry args={[0.1, 14, 12, 0, Math.PI * 2, 0, Math.PI / 1.6]} />
        </mesh>
        {/* gloves */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.1, 1.02, 0]} material={accent}>
            <sphereGeometry args={[0.055, 10, 10]} />
          </mesh>
        ))}
        {/* boots */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.1, 0.53, 0.03]} scale={[1, 0.7, 1.4]} material={accent}>
            <sphereGeometry args={[0.06, 10, 10]} />
          </mesh>
        ))}
        {/* frame poles */}
        {[0.22, -0.22].map((z, i) => (
          <mesh key={i} position={[0.22, 0.95, z]} material={navy}>
            <cylinderGeometry args={[0.02, 0.02, 1.7, 8]} />
          </mesh>
        ))}
      </group>
      {/* color swatch strip */}
      <group position={[-0.68, 1.1, 0.05]} rotation={[0, 0.5, 0]}>
        <mesh material={navy}>
          <boxGeometry args={[0.16, 0.8, 0.03]} />
        </mesh>
        {swatches.map((m, i) => (
          <mesh key={i} position={[0, 0.31 - i * 0.125, 0.02]} material={m}>
            <boxGeometry args={[0.1, 0.09, 0.012]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
