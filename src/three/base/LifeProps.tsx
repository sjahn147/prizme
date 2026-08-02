import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat, glyphTexture } from "../utils";

/**
 * Small lived-in props scattered around the base: prizmi's ball, sticker
 * toolbox, hero magazine, half-finished drink, spare ear parts, suit
 * cleaner, potted plant, mission photos, wall memo, screwdriver and a
 * prism crystal sample.
 */
export function LifeProps() {
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const white = useMemo(() => toyMat("#f8fbff"), []);
  const pink = useMemo(() => toyMat("#ff6fae"), []);
  const yellow = useMemo(() => toyMat("#ffe58a"), []);
  const cyan = useMemo(() => toyMat("#67e8f9"), []);
  const green = useMemo(() => toyMat("#83e6bd"), []);
  const lilac = useMemo(() => toyMat("#d9c7ff"), []);
  const glow = useMemo(() => glowMat("#67e8f9", 1.4), []);
  const starTex = useMemo(() => glyphTexture("★", "#ff6fae"), []);

  return (
    <group>
      {/* prizmi's play ball */}
      <group position={[1.6, 0.09, 2.4]}>
        <mesh material={pink} castShadow>
          <sphereGeometry args={[0.09, 14, 12]} />
        </mesh>
        <mesh rotation={[0.4, 0, 0]} material={white}>
          <torusGeometry args={[0.09, 0.018, 8, 20]} />
        </mesh>
      </group>
      {/* sticker toolbox */}
      <group position={[2.2, 0, 1.9]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.09, 0]} material={yellow} castShadow>
          <boxGeometry args={[0.36, 0.18, 0.22]} />
        </mesh>
        <mesh position={[0, 0.19, 0]} material={navy}>
          <boxGeometry args={[0.38, 0.03, 0.24]} />
        </mesh>
        <mesh position={[0, 0.215, 0]} rotation={[0, 0, Math.PI / 2]} material={navy}>
          <cylinderGeometry args={[0.015, 0.015, 0.12, 6]} />
        </mesh>
        <mesh position={[0.1, 0.1, 0.115]}>
          <circleGeometry args={[0.05, 12]} />
          <meshBasicMaterial map={starTex} transparent />
        </mesh>
      </group>
      {/* hero magazine on the floor */}
      <group position={[-1.7, 0.012, 2.5]} rotation={[-Math.PI / 2, 0, 0.7]}>
        <mesh material={lilac}>
          <planeGeometry args={[0.28, 0.38]} />
        </mesh>
        <mesh position={[0.0, 0.09, 0.001]}>
          <planeGeometry args={[0.2, 0.08]} />
          <meshBasicMaterial color="#ff6fae" />
        </mesh>
        <mesh position={[0, -0.06, 0.001]}>
          <circleGeometry args={[0.08, 12]} />
          <meshBasicMaterial color="#7c9cff" />
        </mesh>
      </group>
      {/* half-finished drink */}
      <group position={[2.45, 0, -0.6]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.05, 0.04, 0.16, 12]} />
          <meshPhysicalMaterial color="#cfefff" transparent opacity={0.35} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.05, 0]} material={pink}>
          <cylinderGeometry args={[0.045, 0.038, 0.08, 12]} />
        </mesh>
        <mesh position={[0.03, 0.17, 0]} rotation={[0, 0, -0.3]} material={cyan}>
          <cylinderGeometry args={[0.008, 0.008, 0.12, 6]} />
        </mesh>
      </group>
      {/* spare ear parts */}
      <group position={[-2.1, 0, 2.3]} rotation={[0, 0.9, 0]}>
        <mesh position={[0, 0.02, 0]} material={navy}>
          <boxGeometry args={[0.3, 0.04, 0.2]} />
        </mesh>
        <mesh position={[-0.06, 0.1, 0]} rotation={[0, 0, 0.4]} material={white}>
          <capsuleGeometry args={[0.03, 0.14, 6, 8]} />
        </mesh>
        <mesh position={[0.07, 0.08, 0.02]} rotation={[0.3, 0, -0.7]} material={pink}>
          <capsuleGeometry args={[0.03, 0.12, 6, 8]} />
        </mesh>
      </group>
      {/* suit cleaner device */}
      <group position={[-3.3, 0, 0.1]} rotation={[0, 1.2, 0]}>
        <mesh position={[0, 0.25, 0]} material={white} castShadow>
          <boxGeometry args={[0.3, 0.5, 0.3]} />
        </mesh>
        <mesh position={[0, 0.42, 0.13]} material={glow}>
          <boxGeometry args={[0.16, 0.06, 0.04]} />
        </mesh>
        <mesh position={[0, 0.15, 0.16]} material={navy}>
          <circleGeometry args={[0.09, 14]} />
        </mesh>
        <mesh position={[0, 0.54, 0]} material={cyan}>
          <cylinderGeometry args={[0.03, 0.05, 0.08, 8]} />
        </mesh>
      </group>
      {/* small potted plant */}
      <group position={[3.4, 0, -1.4]}>
        <mesh position={[0, 0.09, 0]} material={pink}>
          <cylinderGeometry args={[0.08, 0.06, 0.18, 10]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.sin(i * 2.1) * 0.04, 0.24 + i * 0.04, Math.cos(i * 2.1) * 0.04]} rotation={[Math.sin(i) * 0.4, 0, Math.cos(i) * 0.4]} material={green}>
            <capsuleGeometry args={[0.025, 0.1, 6, 8]} />
          </mesh>
        ))}
      </group>
      {/* mission photos on the wall */}
      <group position={[2.2, 1.6, -3.15]} rotation={[0, -0.25, 0]}>
        {[-0.25, 0.1, 0.42].map((x, i) => (
          <group key={i} position={[x, (i % 2) * 0.15, 0]} rotation={[0, 0, (i - 1) * 0.1]}>
            <mesh material={white}>
              <planeGeometry args={[0.26, 0.2]} />
            </mesh>
            <mesh position={[0, 0, 0.002]}>
              <planeGeometry args={[0.22, 0.15]} />
              <meshBasicMaterial color={["#7c9cff", "#ff9d7a", "#83e6bd"][i]} />
            </mesh>
            <mesh position={[0.05, -0.03, 0.004]}>
              <circleGeometry args={[0.03, 10]} />
              <meshBasicMaterial color="#ffe58a" />
            </mesh>
          </group>
        ))}
      </group>
      {/* wall memo */}
      <group position={[-2.6, 1.5, -2.6]} rotation={[0, 0.55, 0]}>
        <mesh material={yellow}>
          <planeGeometry args={[0.3, 0.3]} />
        </mesh>
        {[0.06, 0, -0.06].map((y, i) => (
          <mesh key={i} position={[0, y, 0.002]}>
            <planeGeometry args={[0.2, 0.02]} />
            <meshBasicMaterial color="#3a3f5c" />
          </mesh>
        ))}
        <mesh position={[0.1, 0.11, 0.004]} material={pink}>
          <circleGeometry args={[0.03, 8]} />
        </mesh>
      </group>
      {/* screwdriver */}
      <mesh position={[-2.2, 0.03, 1.0]} rotation={[-Math.PI / 2, 0, 1.1]} material={cyan}>
        <cylinderGeometry args={[0.02, 0.02, 0.16, 8]} />
      </mesh>
      <mesh position={[-2.28, 0.03, 1.06]} rotation={[-Math.PI / 2, 0, 1.1]} material={navy}>
        <cylinderGeometry args={[0.008, 0.008, 0.1, 6]} />
      </mesh>
      {/* prism crystal sample on a stand */}
      <FloatingCrystal />
    </group>
  );
}

function FloatingCrystal() {
  const crystal = useRef<THREE.Mesh>(null);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const glow = useMemo(() => glowMat("#d9c7ff", 1.6), []);
  useFrame(({ clock }) => {
    if (crystal.current) {
      crystal.current.rotation.y = clock.elapsedTime;
      crystal.current.position.y = 0.28 + Math.sin(clock.elapsedTime * 2) * 0.03;
    }
  });
  return (
    <group position={[3.1, 0, -2.3]}>
      <mesh position={[0, 0.06, 0]} material={navy}>
        <cylinderGeometry args={[0.09, 0.11, 0.12, 8]} />
      </mesh>
      <mesh ref={crystal} position={[0, 0.28, 0]} material={glow}>
        <octahedronGeometry args={[0.09, 0]} />
      </mesh>
    </group>
  );
}

/** crafted base items appear in the scene once fabricated */
export function CraftedBaseItems({ placed }: { placed: string[] }) {
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const black = useMemo(() => toyMat("#17121f", { roughness: 0.45 }), []);
  const magenta = useMemo(() => glowMat("#d14f9f", 1.0), []);
  const holoLeaf = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#83e6bd", transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    [],
  );
  return (
    <group>
      {placed.includes("holo-plant") && (
        <group position={[1.1, 0, 2.9]}>
          <mesh position={[0, 0.08, 0]} material={navy}>
            <cylinderGeometry args={[0.09, 0.07, 0.16, 10]} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              position={[Math.sin(i * 1.6) * 0.05, 0.28 + i * 0.05, Math.cos(i * 1.6) * 0.05]}
              rotation={[Math.sin(i * 2) * 0.5, i, 0]}
              material={holoLeaf}
            >
              <planeGeometry args={[0.1, 0.16]} />
            </mesh>
          ))}
          <pointLight color="#83e6bd" intensity={0.6} distance={1.2} position={[0, 0.35, 0]} />
        </group>
      )}
      {placed.includes("calamity-umbrella") && (
        <group position={[-1.2, 0, 3.0]} rotation={[0, 0.4, 0.12]}>
          <mesh position={[0, 0.3, 0]} material={black}>
            <cylinderGeometry args={[0.012, 0.012, 0.6, 8]} />
          </mesh>
          <mesh position={[0, 0.58, 0]} material={black}>
            <coneGeometry args={[0.24, 0.14, 8, 1, true]} />
          </mesh>
          <mesh position={[0, 0.66, 0]} material={magenta}>
            <coneGeometry args={[0.012, 0.05, 6]} />
          </mesh>
          <mesh position={[0.03, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={black}>
            <torusGeometry args={[0.03, 0.008, 6, 14, Math.PI]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
