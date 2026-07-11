import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat, glyphTexture, hash01 } from "../utils";
import { sfx } from "../../audio/useAudio";
import { useUiStore } from "../../state/useUiStore";
import { CALAMITY_RAINLAB_WHISPER } from "../../data/dialogue";

type Props = { active: boolean; onCoreComplete: () => void };

/** the moving pulse must be tapped when it overlaps the target ring */
const TARGET_SCALE = 0.72;
const TOLERANCE = 0.14;

/**
 * Mission 3 — Calamity's rain-soaked abandoned research block. A prism
 * pulse sweeps in and out of a target ring on the pulse device; tap at
 * the right moment, three times.
 */
export function RainLab({ active, onCoreComplete }: Props) {
  const [hits, setHits] = useState(0);
  const pulseScale = useRef(1.4);
  const pulseRing = useRef<THREE.Mesh>(null);
  const rain = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const setObjective = useUiStore((s) => s.setMissionObjective);
  const showToast = useUiStore((s) => s.showToast);
  const RAIN_COUNT = 90;

  const dark = useMemo(() => toyMat("#231d33", { roughness: 0.6 }), []);
  const darker = useMemo(() => toyMat("#17121f", { roughness: 0.55 }), []);
  const purple = useMemo(() => glowMat("#63358a", 1.0), []);
  const magenta = useMemo(() => glowMat("#d14f9f", 1.4), []);
  const steel = useMemo(() => toyMat("#4d5470", { roughness: 0.35, metalness: 0.35 }), []);
  const tape = useMemo(() => toyMat("#ffe58a", { roughness: 0.6 }), []);
  const puddle = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#221c38", roughness: 0.04, metalness: 0.7 }),
    [],
  );
  const glassMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#8a7bb0", transparent: true, opacity: 0.3, roughness: 0.1 }),
    [],
  );
  const symbolTex = useMemo(() => glyphTexture("☂", "#d14f9f"), []);

  // whisper once when the mission completes
  const whispered = useRef(false);

  useEffect(() => {
    if (hits >= 3 && !whispered.current) {
      whispered.current = true;
      sfx.calamity();
      showToast(CALAMITY_RAINLAB_WHISPER[0]);
      setTimeout(onCoreComplete, 1600);
    }
  }, [hits, onCoreComplete, showToast]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // pulse breathes between 1.5 and 0.35
    pulseScale.current = 0.925 + Math.sin(t * 2.4) * 0.575;
    if (pulseRing.current) {
      pulseRing.current.scale.setScalar(pulseScale.current);
      const near = Math.abs(pulseScale.current - TARGET_SCALE) < TOLERANCE;
      (pulseRing.current.material as THREE.MeshBasicMaterial).color.set(near ? "#83e6bd" : "#d14f9f");
    }
    // rain
    if (rain.current) {
      for (let i = 0; i < RAIN_COUNT; i++) {
        const x = (hash01(i) - 0.5) * 8;
        const z = (hash01(i + 100) - 0.5) * 7;
        const speed = 3.2 + hash01(i + 200) * 1.8;
        const y = 4 - (((t * speed) + hash01(i + 300) * 6) % 4.5);
        dummy.position.set(x, y, z);
        dummy.scale.set(1, 1 + hash01(i + 50), 1);
        dummy.updateMatrix();
        rain.current.setMatrixAt(i, dummy.matrix);
      }
      rain.current.instanceMatrix.needsUpdate = true;
    }
  });

  function tapPulse() {
    if (!active || hits >= 3) return;
    const near = Math.abs(pulseScale.current - TARGET_SCALE) < TOLERANCE;
    if (near) {
      sfx.success();
      const n = hits + 1;
      setHits(n);
      if (n < 3) setObjective(`프리즘 펄스 동기화 (${n}/3)`, "펄스가 초록빛이 될 때 터치!");
      else setObjective("오염이 걷혀 갑니다…", null);
    } else {
      sfx.fail();
      setObjective("타이밍이 어긋났어요. 진행도는 줄지 않아요, 다시!", "펄스 링이 목표 링과 겹칠 때 터치");
    }
  }

  return (
    <group>
      {/* wet ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} material={dark} receiveShadow>
        <planeGeometry args={[8.5, 7.5]} />
      </mesh>
      {/* puddles */}
      {[[-2.2, 1.6, 0.7], [1.4, 2.1, 0.5], [2.6, -0.9, 0.6], [-0.8, -0.3, 0.4]].map(([x, z, r], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, i * 0.8]} position={[x, 0.005, z]} material={puddle}>
          <circleGeometry args={[r, 20]} />
        </mesh>
      ))}
      {/* rain */}
      <instancedMesh ref={rain} args={[undefined, undefined, RAIN_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.008, 0.22, 0.008]} />
        <meshBasicMaterial color="#8a9cc9" transparent opacity={0.45} />
      </instancedMesh>

      {/* giant black umbrella over the pulse device */}
      <group position={[0, 0, 0.4]}>
        <mesh position={[0, 1.5, 0]} material={darker}>
          <cylinderGeometry args={[0.035, 0.05, 3.0, 8]} />
        </mesh>
        <mesh position={[0, 3.0, 0]} material={darker} castShadow>
          <coneGeometry args={[1.9, 0.8, 10, 1, true]} />
        </mesh>
        <mesh position={[0, 3.5, 0]} material={magenta}>
          <coneGeometry args={[0.04, 0.18, 6]} />
        </mesh>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.9, 2.58, Math.sin(a) * 1.9]} material={purple}>
              <sphereGeometry args={[0.035, 6, 6]} />
            </mesh>
          );
        })}
      </group>

      {/* research capsules */}
      {[[-2.6, -1.8, 0], [-1.7, -2.3, 0.4]].map(([x, z, rot], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
          <mesh position={[0, 0.15, 0]} material={darker}>
            <cylinderGeometry args={[0.42, 0.48, 0.3, 10]} />
          </mesh>
          <mesh position={[0, 0.95, 0]} material={glassMat}>
            <capsuleGeometry args={[0.36, 0.7, 8, 14]} />
          </mesh>
          <mesh position={[0, 1.6, 0]} material={darker}>
            <cylinderGeometry args={[0.3, 0.38, 0.18, 10]} />
          </mesh>
          <mesh position={[0, 0.7, 0.3]} material={magenta}>
            <sphereGeometry args={[0.05, 8, 8]} />
          </mesh>
        </group>
      ))}

      {/* broken monitors */}
      <group position={[2.6, 0, -2.0]} rotation={[0, -0.7, 0]}>
        <mesh position={[0, 0.4, 0]} material={steel}>
          <boxGeometry args={[0.9, 0.08, 0.5]} />
        </mesh>
        {[[-0.2, 0.15, 0.25], [0.25, -0.1, -0.2]].map(([x, tilt, rot], i) => (
          <group key={i} position={[x, 0.62, 0]} rotation={[tilt, rot, i * 0.15]}>
            <mesh material={darker}>
              <boxGeometry args={[0.42, 0.32, 0.05]} />
            </mesh>
            <mesh position={[0, 0, 0.028]}>
              <planeGeometry args={[0.36, 0.26]} />
              <meshBasicMaterial color={i === 0 ? "#2a1636" : "#63358a"} />
            </mesh>
            {/* crack */}
            <mesh position={[0.05, 0.02, 0.03]} rotation={[0, 0, 0.7]}>
              <planeGeometry args={[0.25, 0.01]} />
              <meshBasicMaterial color="#d14f9f" />
            </mesh>
          </group>
        ))}
        {/* table legs */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.38, 0.2, 0]} material={steel}>
            <boxGeometry args={[0.06, 0.4, 0.4]} />
          </mesh>
        ))}
      </group>

      {/* injection device */}
      <group position={[1.9, 0, 1.7]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.5, 0]} material={steel} castShadow>
          <boxGeometry args={[0.5, 1.0, 0.5]} />
        </mesh>
        <mesh position={[0, 1.1, 0]} rotation={[0.5, 0, 0]} material={darker}>
          <cylinderGeometry args={[0.06, 0.09, 0.5, 8]} />
        </mesh>
        <mesh position={[0, 1.28, 0.18]} material={magenta}>
          <coneGeometry args={[0.03, 0.16, 8]} />
        </mesh>
        {/* vial rack */}
        {[-0.12, 0, 0.12].map((x, i) => (
          <mesh key={i} position={[x, 1.05, -0.2]}>
            <cylinderGeometry args={[0.03, 0.03, 0.16, 8]} />
            <meshPhysicalMaterial color="#d14f9f" transparent opacity={0.6} roughness={0.1} />
          </mesh>
        ))}
      </group>

      {/* metal stairs */}
      <group position={[-3.0, 0, 1.5]} rotation={[0, 0.9, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.12 + i * 0.22, -i * 0.26]} material={steel} castShadow>
            <boxGeometry args={[1.0, 0.07, 0.3]} />
          </mesh>
        ))}
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.5, 0.5, -0.4]} rotation={[0.7, 0, 0]} material={darker}>
            <boxGeometry args={[0.06, 0.06, 1.3]} />
          </mesh>
        ))}
      </group>

      {/* purple energy tanks */}
      {[[3.2, 0.8], [3.2, -0.2]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.5, 0]}>
            <capsuleGeometry args={[0.24, 0.55, 8, 12]} />
            <meshPhysicalMaterial color="#63358a" transparent opacity={0.7} roughness={0.15} emissive="#63358a" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 0.05, 0]} material={darker}>
            <cylinderGeometry args={[0.26, 0.3, 0.1, 10]} />
          </mesh>
        </group>
      ))}

      {/* warning tape */}
      {[[-0.9, 2.5, 0.4], [0.9, 2.6, -0.3]].map(([x, z, rot], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.7, 0.35, 0]} material={darker}>
              <cylinderGeometry args={[0.03, 0.04, 0.7, 6]} />
            </mesh>
          ))}
          <mesh position={[0, 0.5, 0]} rotation={[0, 0, 0.04]} material={tape}>
            <planeGeometry args={[1.4, 0.09]} />
          </mesh>
          <mesh position={[0, 0.32, 0]} rotation={[0, 0, -0.04]} material={tape}>
            <planeGeometry args={[1.4, 0.09]} />
          </mesh>
        </group>
      ))}

      {/* calamity symbol on the wall pillar */}
      <group position={[0.9, 0, -2.9]}>
        <mesh position={[0, 1.1, 0]} material={darker} castShadow>
          <boxGeometry args={[0.7, 2.2, 0.7]} />
        </mesh>
        <mesh position={[0, 1.5, 0.36]}>
          <circleGeometry args={[0.24, 20]} />
          <meshBasicMaterial map={symbolTex} transparent />
        </mesh>
        <mesh position={[0, 0.8, 0.36]} material={purple}>
          <planeGeometry args={[0.5, 0.05]} />
        </mesh>
      </group>

      {/* cables snaking on the ground */}
      {[[-1.4, 0.6, 1.2], [0.6, 1.4, -0.6]].map(([x, z, rot], i) => (
        <mesh key={i} position={[x, 0.03, z]} rotation={[-Math.PI / 2, 0, rot]} material={darker}>
          <torusGeometry args={[0.45, 0.025, 6, 20, Math.PI * 1.5]} />
        </mesh>
      ))}

      {/* ---- prism pulse device ---- */}
      <group position={[0, 0, 0.4]}>
        <mesh position={[0, 0.08, 0]} material={steel}>
          <cylinderGeometry args={[1.05, 1.15, 0.16, 24]} />
        </mesh>
        {/* target ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.18, 0]}>
          <ringGeometry args={[TARGET_SCALE * 0.92, TARGET_SCALE, 40]} />
          <meshBasicMaterial color="#67e8f9" transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        {/* moving pulse ring */}
        <mesh ref={pulseRing} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
          <ringGeometry args={[0.92, 1.0, 40]} />
          <meshBasicMaterial color="#d14f9f" transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        {/* big tap area */}
        <mesh
          position={[0, 0.22, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            tapPulse();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (active) document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => (document.body.style.cursor = "auto")}
        >
          <circleGeometry args={[1.6, 24]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {/* hit pips */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[(i - 1) * 0.3, 0.35, 1.35]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshBasicMaterial color={i < hits ? "#83e6bd" : "#4a4468"} />
          </mesh>
        ))}
        <pointLight color="#d14f9f" intensity={1.2} distance={4} position={[0, 1.2, 0]} />
      </group>

      {/* corruption fades as hits accumulate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -1.0]}>
        <circleGeometry args={[2.6, 28]} />
        <meshBasicMaterial color="#63358a" transparent opacity={0.16 * (1 - hits / 3)} depthWrite={false} />
      </mesh>
    </group>
  );
}
