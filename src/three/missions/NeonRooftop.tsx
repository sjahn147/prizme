import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat, glyphTexture } from "../utils";
import { sfx } from "../../audio/useAudio";
import { useUiStore } from "../../state/useUiStore";
import { PrismParticles } from "../effects/PrismParticles";

type Props = { active: boolean; onCoreComplete: () => void };

/** ordered prism nodes + decoys */
const NODES: { pos: [number, number, number]; order: number | null }[] = [
  { pos: [-2.2, 0.75, 0.6], order: 0 },
  { pos: [0.2, 1.15, -0.2], order: 1 },
  { pos: [2.1, 0.85, 0.8], order: 2 },
  { pos: [-1.0, 0.6, -0.9], order: null }, // decoy
  { pos: [1.2, 0.55, 1.6], order: null }, // decoy
];

/**
 * Mission 1 — a small city rooftop after the rain. Connect the three prism
 * nodes in order (1→2→3); touching a decoy node snaps the beam.
 */
export function NeonRooftop({ active, onCoreComplete }: Props) {
  const [connected, setConnected] = useState(0);
  const [flash, setFlash] = useState(false);
  const fan = useRef<THREE.Mesh>(null);
  const holo = useRef<THREE.Group>(null);
  const setObjective = useUiStore((s) => s.setMissionObjective);

  const concrete = useMemo(() => toyMat("#5a5678", { roughness: 0.7 }), []);
  const darker = useMemo(() => toyMat("#454162", { roughness: 0.75 }), []);
  const metal = useMemo(() => toyMat("#8f9bc4", { roughness: 0.4, metalness: 0.3 }), []);
  const pinkNeon = useMemo(() => glowMat("#ff6fae", 2), []);
  const cyanNeon = useMemo(() => glowMat("#67e8f9", 2), []);
  const yellowNeon = useMemo(() => glowMat("#ffe58a", 1.6), []);
  const nodeOn = useMemo(() => glowMat("#67e8f9", 2.4), []);
  const nodeOff = useMemo(() => toyMat("#3a3f5c", { roughness: 0.4 }), []);
  const decoyMat = useMemo(() => glowMat("#63358a", 0.7), []);
  const puddle = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#2b3355", roughness: 0.05, metalness: 0.6 }),
    [],
  );
  const signTex = useMemo(() => glyphTexture("♥", "#ff6fae"), []);

  useFrame(({ clock }, delta) => {
    if (fan.current) fan.current.rotation.y += delta * 4;
    if (holo.current) {
      holo.current.rotation.y = clock.elapsedTime * 0.6;
      holo.current.position.y = 2.1 + Math.sin(clock.elapsedTime * 1.3) * 0.06;
    }
  });

  function clickNode(order: number | null) {
    if (!active) return;
    if (order === null || order !== connected) {
      // beam snaps
      sfx.fail();
      setConnected(0);
      setFlash(true);
      setTimeout(() => setFlash(false), 350);
      setObjective("빔이 끊어졌어요! 다시 1번 노드부터 연결하세요.", "빛나는 노드가 다음 순서예요");
      return;
    }
    sfx.scan();
    const next = connected + 1;
    setConnected(next);
    if (next >= 3) {
      setObjective("케이지가 약해졌어요!", null);
      setTimeout(onCoreComplete, 600);
    } else {
      setObjective(`프리즘 노드 연결 중 (${next}/3)`, "다음으로 빛나는 노드를 터치!");
    }
  }

  const beamPoints: THREE.Vector3[] = [];
  for (let i = 0; i < connected; i++) {
    beamPoints.push(new THREE.Vector3(...NODES.find((n) => n.order === i)!.pos));
  }

  return (
    <group>
      <PrismParticles count={16} radius={3} height={2.5} />
      {/* rooftop slab + parapet */}
      <mesh position={[0, -0.15, 0]} material={concrete} receiveShadow>
        <boxGeometry args={[7.5, 0.3, 6.5]} />
      </mesh>
      {[
        [0, -3.15, 7.5, 0],
        [0, 3.15, 7.5, 0],
        [-3.65, 0, 6.5, Math.PI / 2],
        [3.65, 0, 6.5, Math.PI / 2],
      ].map(([x, z, len, rot], i) => (
        <mesh key={i} position={[x, 0.25, z]} rotation={[0, rot, 0]} material={darker}>
          <boxGeometry args={[len, 0.5, 0.2]} />
        </mesh>
      ))}
      {/* puddles */}
      {[[-1.6, 1.4, 0.5], [1.9, -0.7, 0.35], [0.4, 1.9, 0.28]].map(([x, z, r], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, i]} position={[x, 0.005, z]} material={puddle}>
          <circleGeometry args={[r, 18]} />
        </mesh>
      ))}
      {/* rooftop door block */}
      <group position={[-2.6, 0, -2.3]}>
        <mesh position={[0, 0.7, 0]} material={darker} castShadow>
          <boxGeometry args={[1.3, 1.4, 1.1]} />
        </mesh>
        <mesh position={[0, 0.6, 0.56]} material={metal}>
          <boxGeometry args={[0.5, 1.0, 0.04]} />
        </mesh>
        <mesh position={[0.15, 0.6, 0.59]} material={yellowNeon}>
          <sphereGeometry args={[0.03, 8, 8]} />
        </mesh>
        <mesh position={[0, 1.5, 0]} material={metal}>
          <boxGeometry args={[1.4, 0.08, 1.2]} />
        </mesh>
      </group>
      {/* water tank */}
      <group position={[2.6, 0, -2.2]}>
        {[[-0.35, 0.35], [0.35, 0.35], [-0.35, -0.35], [0.35, -0.35]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.3, z]} material={metal}>
            <cylinderGeometry args={[0.05, 0.05, 0.6, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 1.0, 0]} material={metal} castShadow>
          <cylinderGeometry args={[0.65, 0.65, 0.9, 14]} />
        </mesh>
        <mesh position={[0, 1.5, 0]} material={darker}>
          <coneGeometry args={[0.68, 0.25, 14]} />
        </mesh>
        <mesh position={[0, 0.9, 0.66]} material={pinkNeon}>
          <boxGeometry args={[0.5, 0.12, 0.02]} />
        </mesh>
      </group>
      {/* fan unit */}
      <group position={[1.2, 0, -1.9]}>
        <mesh position={[0, 0.25, 0]} material={darker} castShadow>
          <boxGeometry args={[0.9, 0.5, 0.9]} />
        </mesh>
        <mesh ref={fan} position={[0, 0.55, 0]}>
          <boxGeometry args={[0.7, 0.04, 0.12]} />
          <meshStandardMaterial color="#8f9bc4" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.53, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal}>
          <torusGeometry args={[0.38, 0.03, 8, 20]} />
        </mesh>
      </group>
      {/* pipes along the parapet */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-3.4 + i * 0.18, 0.5 + i * 0.14, -3.0]} rotation={[0, 0, Math.PI / 2]} material={metal}>
          <cylinderGeometry args={[0.05, 0.05, 2.4 - i * 0.5, 8]} />
        </mesh>
      ))}
      {/* ladder */}
      <group position={[3.5, 0, 0.8]} rotation={[0, -Math.PI / 2, 0]}>
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.18, 0.8, 0]} material={metal}>
            <cylinderGeometry args={[0.03, 0.03, 1.6, 6]} />
          </mesh>
        ))}
        {[0.3, 0.6, 0.9, 1.2].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} material={metal}>
            <cylinderGeometry args={[0.02, 0.02, 0.36, 6]} />
          </mesh>
        ))}
      </group>
      {/* antenna */}
      <group position={[-3.1, 0, 1.7]}>
        <mesh position={[0, 0.9, 0]} material={metal}>
          <cylinderGeometry args={[0.03, 0.05, 1.8, 8]} />
        </mesh>
        {[0.5, 0.8, 1.1].map((y, i) => (
          <mesh key={i} position={[0, 1.8 - y * 0.4, 0]} rotation={[0, 0, Math.PI / 2]} material={metal}>
            <cylinderGeometry args={[0.015, 0.015, 0.5 - i * 0.1, 6]} />
          </mesh>
        ))}
        <mesh position={[0, 1.85, 0]} material={pinkNeon}>
          <sphereGeometry args={[0.045, 8, 8]} />
        </mesh>
      </group>
      {/* neon signs */}
      <group position={[0.3, 1.7, -3.05]}>
        <mesh material={darker}>
          <boxGeometry args={[1.7, 0.8, 0.1]} />
        </mesh>
        <mesh position={[-0.35, 0, 0.06]}>
          <circleGeometry args={[0.28, 20]} />
          <meshBasicMaterial map={signTex} transparent />
        </mesh>
        <mesh position={[0.45, 0.15, 0.06]} material={cyanNeon}>
          <boxGeometry args={[0.6, 0.08, 0.02]} />
        </mesh>
        <mesh position={[0.45, -0.12, 0.06]} material={pinkNeon}>
          <boxGeometry args={[0.45, 0.08, 0.02]} />
        </mesh>
      </group>
      <mesh position={[-3.55, 1.1, -0.6]} rotation={[0, Math.PI / 2, 0]} material={cyanNeon}>
        <boxGeometry args={[1.1, 0.14, 0.04]} />
      </mesh>
      {/* clothesline */}
      <group position={[1.9, 0, 2.4]}>
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.9, 0.6, 0]} material={metal}>
            <cylinderGeometry args={[0.025, 0.025, 1.2, 6]} />
          </mesh>
        ))}
        <mesh position={[0, 1.15, 0]} rotation={[0, 0, Math.PI / 2]} material={metal}>
          <cylinderGeometry args={[0.008, 0.008, 1.8, 4]} />
        </mesh>
        {[-0.4, 0.1, 0.5].map((x, i) => (
          <mesh key={i} position={[x, 1.0, 0]} material={i % 2 ? toyMatCache.pink : toyMatCache.lilac}>
            <planeGeometry args={[0.26, 0.3]} />
          </mesh>
        ))}
      </group>
      {/* planter pots */}
      {[[-0.6, 2.6], [-1.1, 2.5]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.1, 0]} material={toyMatCache.pink}>
            <cylinderGeometry args={[0.1, 0.08, 0.2, 8]} />
          </mesh>
          <mesh position={[0, 0.28, 0]} material={toyMatCache.green}>
            <sphereGeometry args={[0.09, 8, 8]} />
          </mesh>
        </group>
      ))}
      {/* drain + cables */}
      <mesh position={[3.0, 0.02, 2.6]} rotation={[-Math.PI / 2, 0, 0]} material={darker}>
        <circleGeometry args={[0.18, 10]} />
      </mesh>
      <mesh position={[0.5, 0.03, 0.9]} rotation={[-Math.PI / 2, 0, 0.4]} material={darker}>
        <torusGeometry args={[0.5, 0.02, 6, 20, Math.PI * 1.4]} />
      </mesh>
      {/* ad hologram */}
      <group ref={holo} position={[2.9, 2.1, -2.2]}>
        <mesh>
          <planeGeometry args={[0.9, 0.5]} />
          <meshBasicMaterial color="#67e8f9" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[0.7, 0.1]} />
          <meshBasicMaterial color="#ff6fae" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>

      {/* ---- prism nodes ---- */}
      {NODES.map((n, i) => {
        const isNext = n.order === connected && active;
        const isDone = n.order !== null && n.order < connected;
        return (
          <group key={i} position={n.pos}>
            {/* pedestal */}
            <mesh position={[0, -0.35, 0]} material={darker}>
              <cylinderGeometry args={[0.09, 0.12, Math.max(n.pos[1] - 0.2, 0.2), 8]} />
            </mesh>
            <mesh
              material={n.order === null ? decoyMat : isDone ? nodeOn : isNext ? nodeOn : nodeOff}
              onClick={(e) => {
                e.stopPropagation();
                clickNode(n.order);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                if (active) document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => (document.body.style.cursor = "auto")}
              scale={isNext ? 1.15 : 1}
            >
              <octahedronGeometry args={[0.16, 0]} />
            </mesh>
            {n.order !== null && (
              <NodePulse visible={isNext} />
            )}
            {/* order number plate */}
            {n.order !== null && (
              <mesh position={[0, 0.34, 0]}>
                <circleGeometry args={[0.09, 14]} />
                <meshBasicMaterial map={orderTex[n.order]} transparent side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* connected beam */}
      {beamPoints.length >= 2 &&
        beamPoints.slice(1).map((p, i) => {
          const a = beamPoints[i];
          const mid = a.clone().add(p).multiplyScalar(0.5);
          const len = a.distanceTo(p);
          const dir = p.clone().sub(a);
          const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
          return (
            <mesh key={i} position={mid.toArray()} quaternion={quat}>
              <cylinderGeometry args={[0.02, 0.02, len, 6]} />
              <meshBasicMaterial color={flash ? "#ff5577" : "#67e8f9"} transparent opacity={0.85} />
            </mesh>
          );
        })}
    </group>
  );
}

function NodePulse({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.visible = visible;
    const t = (clock.elapsedTime % 1.2) / 1.2;
    ref.current.scale.setScalar(0.6 + t * 1.2);
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - t);
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.22, 0.015, 6, 24]} />
      <meshBasicMaterial color="#67e8f9" transparent opacity={0.6} depthWrite={false} />
    </mesh>
  );
}

const toyMatCache = {
  pink: toyMat("#ffb3c7", { roughness: 0.6, side: THREE.DoubleSide }),
  lilac: toyMat("#d9c7ff", { roughness: 0.6, side: THREE.DoubleSide }),
  green: toyMat("#83e6bd", { roughness: 0.6 }),
};

const orderTex = [glyphTexture("1", "#ffffff", "#67e8f9"), glyphTexture("2", "#ffffff", "#67e8f9"), glyphTexture("3", "#ffffff", "#67e8f9")];
