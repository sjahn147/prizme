import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat } from "../utils";
import { sfx } from "../../audio/useAudio";
import { useUiStore } from "../../state/useUiStore";
import { MISSION_ORIGIN } from "../CameraDirector";

type Props = { active: boolean; onCoreComplete: () => void };

const SHARDS: [number, number, number][] = [
  [-2.3, 0.15, 0.9],
  [-0.6, 0.95, -1.6],
  [1.1, 0.12, 1.8],
  [2.4, 0.5, -0.8],
  [0.2, 0.35, 0.4],
];

const SCAN_RADIUS = 1.1;

/**
 * Mission 2 — a stalled colorful toy factory. Drag the scan light across
 * the floor; virus shards glow when caught in the beam, then tap all five.
 */
export function ToyFactory({ active, onCoreComplete }: Props) {
  const [found, setFound] = useState<boolean[]>(() => SHARDS.map(() => false));
  const scanPos = useRef(new THREE.Vector3(0, 0, 1.5));
  const scanRing = useRef<THREE.Mesh>(null);
  const scanLight = useRef<THREE.PointLight>(null);
  const belt = useRef<THREE.Group>(null);
  const armA = useRef<THREE.Group>(null);
  const craneHook = useRef<THREE.Mesh>(null);
  const warn = useRef<THREE.Mesh>(null);
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);
  const setObjective = useUiStore((s) => s.setMissionObjective);

  const floor = useMemo(() => toyMat("#4d4a70", { roughness: 0.55 }), []);
  const beltMat = useMemo(() => toyMat("#3a3f5c", { roughness: 0.6 }), []);
  const beltStripe = useMemo(() => toyMat("#ffe58a"), []);
  const white = useMemo(() => toyMat("#f8fbff"), []);
  const pink = useMemo(() => toyMat("#ff6fae"), []);
  const cyan = useMemo(() => toyMat("#67e8f9"), []);
  const yellow = useMemo(() => toyMat("#ffe58a"), []);
  const green = useMemo(() => toyMat("#83e6bd"), []);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const shardMat = useMemo(() => glowMat("#63358a", 0.4), []);
  const shardHot = useMemo(() => glowMat("#d14f9f", 2.2), []);
  const glowCyan = useMemo(() => glowMat("#67e8f9", 1.6), []);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (belt.current) belt.current.position.x = ((t * 0.4) % 0.52);
    if (armA.current) armA.current.rotation.y = Math.sin(t * 0.8) * 0.6;
    if (craneHook.current) craneHook.current.position.y = 1.7 + Math.sin(t * 0.7) * 0.15;
    if (warn.current) {
      (warn.current.material as THREE.MeshStandardMaterial).emissiveIntensity = Math.sin(t * 5) > 0 ? 2 : 0.2;
    }
    // scan ring follows pointer smoothly
    if (scanRing.current) {
      scanRing.current.position.lerp(new THREE.Vector3(scanPos.current.x, 0.02, scanPos.current.z), delta * 8);
      scanRing.current.visible = active;
    }
    if (scanLight.current) {
      scanLight.current.position.set(scanPos.current.x, 1.4, scanPos.current.z);
      scanLight.current.visible = active;
    }
    // shards glow when inside the scan radius
    shardRefs.current.forEach((m, i) => {
      if (!m) return;
      const inScan =
        active &&
        !found[i] &&
        Math.hypot(SHARDS[i][0] - scanPos.current.x, SHARDS[i][2] - scanPos.current.z) < SCAN_RADIUS;
      m.material = inScan ? shardHot : shardMat;
      m.visible = !found[i];
      m.rotation.y = t * 2 + i;
      m.scale.setScalar(inScan ? 1.25 + Math.sin(t * 8) * 0.1 : 1);
      m.userData.inScan = inScan;
    });
  });

  function tapShard(i: number) {
    if (!active || found[i]) return;
    const mesh = shardRefs.current[i];
    if (!mesh?.userData.inScan) {
      sfx.back();
      setObjective("스캔 빛 안에서 빛나는 조각만 제거할 수 있어요.", "스캔 빛을 조각 근처로 드래그!");
      return;
    }
    sfx.scan();
    const next = [...found];
    next[i] = true;
    setFound(next);
    const cnt = next.filter(Boolean).length;
    if (cnt >= SHARDS.length) {
      setObjective("모든 바이러스 조각 제거 완료!", null);
      sfx.success();
      setTimeout(onCoreComplete, 700);
    } else {
      setObjective(`바이러스 조각 제거 (${cnt}/5)`, "스캔 빛을 움직여 나머지를 찾아요");
    }
  }

  return (
    <group>
      {/* factory floor with drag-scan plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        material={floor}
        receiveShadow
        onPointerMove={(e) => {
          scanPos.current.copy(e.point).sub(MISSION_ORIGIN);
        }}
        onPointerDown={(e) => {
          scanPos.current.copy(e.point).sub(MISSION_ORIGIN);
        }}
      >
        <planeGeometry args={[8, 7]} />
      </mesh>
      {/* floor markings */}
      {[[-1.5, 0], [1.5, 0]].map(([x], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.001, 2.6]}>
          <planeGeometry args={[0.08, 1.6]} />
          <meshBasicMaterial color="#ffe58a" transparent opacity={0.5} />
        </mesh>
      ))}

      {/* scan ring + light */}
      <mesh ref={scanRing} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.5]}>
        <ringGeometry args={[SCAN_RADIUS - 0.06, SCAN_RADIUS, 40]} />
        <meshBasicMaterial color="#67e8f9" transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <pointLight ref={scanLight} color="#67e8f9" intensity={1.6} distance={3.2} position={[0, 1.4, 1.5]} />

      {/* conveyor belt */}
      <group position={[0, 0, -1.4]}>
        <mesh position={[0, 0.35, 0]} material={beltMat} castShadow>
          <boxGeometry args={[5.4, 0.25, 1.0]} />
        </mesh>
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 2.5, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]} material={navy}>
            <cylinderGeometry args={[0.22, 0.22, 1.02, 14]} />
          </mesh>
        ))}
        {/* moving stripes */}
        <group ref={belt}>
          {Array.from({ length: 10 }).map((_, i) => (
            <mesh key={i} position={[-2.4 + i * 0.52, 0.485, 0]} material={beltStripe}>
              <boxGeometry args={[0.08, 0.02, 0.9]} />
            </mesh>
          ))}
        </group>
        {/* legs */}
        {[-2, 0, 2].map((x, i) => (
          <mesh key={i} position={[x, 0.12, 0]} material={navy}>
            <boxGeometry args={[0.15, 0.24, 0.8]} />
          </mesh>
        ))}
        {/* toys on the belt */}
        <group position={[-1.2, 0.58, 0]}>
          <mesh material={pink}>
            <sphereGeometry args={[0.12, 10, 10]} />
          </mesh>
          <mesh position={[0, 0.12, 0]} material={white}>
            <sphereGeometry args={[0.08, 10, 10]} />
          </mesh>
        </group>
        <mesh position={[0.6, 0.56, 0.1]} material={cyan}>
          <boxGeometry args={[0.2, 0.14, 0.14]} />
        </mesh>
        <mesh position={[1.7, 0.58, -0.05]} material={green}>
          <capsuleGeometry args={[0.08, 0.1, 6, 8]} />
        </mesh>
      </group>

      {/* robot arm */}
      <group position={[-1.9, 0, -2.5]}>
        <mesh position={[0, 0.15, 0]} material={yellow} castShadow>
          <cylinderGeometry args={[0.3, 0.36, 0.3, 10]} />
        </mesh>
        <group ref={armA} position={[0, 0.3, 0]}>
          <mesh position={[0, 0.35, 0]} rotation={[0.4, 0, 0]} material={white}>
            <boxGeometry args={[0.16, 0.8, 0.16]} />
          </mesh>
          <mesh position={[0, 0.72, 0.28]} rotation={[1.3, 0, 0]} material={white}>
            <boxGeometry args={[0.13, 0.6, 0.13]} />
          </mesh>
          <mesh position={[0, 0.72, 0.6]} material={pink}>
            <coneGeometry args={[0.08, 0.18, 8]} />
          </mesh>
        </group>
      </group>

      {/* color tanks */}
      {[["#ff6fae", -3.1, -1.6], ["#67e8f9", -3.1, -0.5], ["#ffe58a", -3.1, 0.6]].map(([c, x, z], i) => (
        <group key={i} position={[x as number, 0, z as number]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 1.1, 12]} />
            <meshPhysicalMaterial color={c as string} transparent opacity={0.55} roughness={0.15} />
          </mesh>
          <mesh position={[0, 1.15, 0]} material={navy}>
            <cylinderGeometry args={[0.3, 0.3, 0.1, 12]} />
          </mesh>
          <mesh position={[0, 0.05, 0]} material={navy}>
            <cylinderGeometry args={[0.32, 0.34, 0.1, 12]} />
          </mesh>
        </group>
      ))}

      {/* warning light + sign */}
      <group position={[2.9, 0, -2.6]}>
        <mesh position={[0, 0.8, 0]} material={navy}>
          <cylinderGeometry args={[0.05, 0.07, 1.6, 8]} />
        </mesh>
        <mesh ref={warn} position={[0, 1.7, 0]}>
          <sphereGeometry args={[0.12, 10, 10]} />
          <meshStandardMaterial color="#ff9d7a" emissive="#ff5533" emissiveIntensity={1} />
        </mesh>
      </group>

      {/* workbench with prizmi parts */}
      <group position={[2.6, 0, 1.2]} rotation={[0, -0.6, 0]}>
        <mesh position={[0, 0.45, 0]} material={white} castShadow>
          <boxGeometry args={[1.3, 0.08, 0.7]} />
        </mesh>
        {[[-0.55, 0.3], [0.55, 0.3], [-0.55, -0.3], [0.55, -0.3]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.22, z]} material={navy}>
            <boxGeometry args={[0.08, 0.45, 0.08]} />
          </mesh>
        ))}
        {/* spare prizmi head + ears on the bench */}
        <mesh position={[-0.3, 0.58, 0]} material={white}>
          <sphereGeometry args={[0.13, 12, 12]} />
        </mesh>
        <mesh position={[0.1, 0.54, 0.1]} rotation={[0, 0, 1.2]} material={pink}>
          <capsuleGeometry args={[0.03, 0.16, 4, 8]} />
        </mesh>
        <mesh position={[0.35, 0.53, -0.08]} rotation={[0.4, 0, -0.8]} material={cyan}>
          <capsuleGeometry args={[0.03, 0.14, 4, 8]} />
        </mesh>
      </group>

      {/* small crane */}
      <group position={[0.4, 0, -2.9]}>
        <mesh position={[0, 1.0, 0]} material={yellow}>
          <boxGeometry args={[0.14, 2.0, 0.14]} />
        </mesh>
        <mesh position={[0.5, 1.95, 0]} material={yellow}>
          <boxGeometry args={[1.2, 0.12, 0.12]} />
        </mesh>
        <mesh ref={craneHook} position={[0.95, 1.7, 0]} material={navy}>
          <sphereGeometry args={[0.07, 8, 8]} />
        </mesh>
      </group>

      {/* cable reels */}
      {[[-2.4, 2.2], [-2.9, 1.7]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.25, z]} rotation={[Math.PI / 2, 0, i]} material={i ? pink : cyan}>
          <torusGeometry args={[0.22, 0.09, 8, 16]} />
        </mesh>
      ))}

      {/* packaging machine */}
      <group position={[1.7, 0, 2.6]}>
        <mesh position={[0, 0.5, 0]} material={green} castShadow>
          <boxGeometry args={[1.0, 1.0, 0.8]} />
        </mesh>
        <mesh position={[0, 0.5, 0.41]} material={navy}>
          <planeGeometry args={[0.5, 0.5]} />
        </mesh>
        <mesh position={[0, 1.05, 0]} material={glowCyan}>
          <boxGeometry args={[0.7, 0.06, 0.5]} />
        </mesh>
      </group>

      {/* toy boxes stack */}
      <group position={[-1.5, 0, 2.4]}>
        {[[0, 0.2, 0, "#ff6fae"], [0.45, 0.2, 0.1, "#67e8f9"], [0.2, 0.6, 0.05, "#ffe58a"]].map(([x, y, z, c], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]} rotation={[0, i * 0.4, 0]} castShadow>
            <boxGeometry args={[0.4, 0.4, 0.4]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* prism batteries */}
      {[[3.2, 0.2], [3.2, 0.65]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 2.4]} rotation={[0, 0, Math.PI / 2]} material={glowCyan}>
          <capsuleGeometry args={[0.1, 0.24, 6, 10]} />
        </mesh>
      ))}

      {/* ---- virus shards ---- */}
      {SHARDS.map((p, i) => (
        <mesh
          key={i}
          ref={(m) => {
            shardRefs.current[i] = m;
          }}
          position={p}
          material={shardMat}
          onClick={(e) => {
            e.stopPropagation();
            tapShard(i);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (active && !found[i]) document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => (document.body.style.cursor = "auto")}
        >
          <tetrahedronGeometry args={[0.14, 0]} />
        </mesh>
      ))}
      {/* progress pips above the belt */}
      <group position={[0, 2.6, -1.4]}>
        {SHARDS.map((_, i) => (
          <mesh key={i} position={[(i - 2) * 0.3, 0, 0]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshBasicMaterial color={found[i] ? "#83e6bd" : "#4a4468"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
