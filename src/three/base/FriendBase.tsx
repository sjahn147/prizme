import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat, hologramMat } from "../utils";
import { BaseRoom } from "./BaseRoom";
import { Hotspot } from "./Hotspot";
import { Hero } from "../characters/Hero";
import { Prizmi } from "../characters/Prizmi";
import { PrismParticles, EnergyStream } from "../effects/PrismParticles";
import { getSeededHero } from "../../data/seededHeroes";
import { useGameStore } from "../../state/useGameStore";
import { useUiStore } from "../../state/useUiStore";
import { sfx } from "../../audio/useAudio";

const THEME_STYLE: Record<string, { accent: string; floor: string }> = {
  cafe: { accent: "#ff6fae", floor: "#3d2c3f" },
  garage: { accent: "#7c9cff", floor: "#28304a" },
  greenhouse: { accent: "#83e6bd", floor: "#26382f" },
};

function CafeProps({ onTouch }: { onTouch: (id: string) => void }) {
  const wood = useMemo(() => toyMat("#c9a27e", { roughness: 0.55 }), []);
  const cream = useMemo(() => toyMat("#fff3e6"), []);
  const pink = useMemo(() => toyMat("#ff6fae"), []);
  const glow = useMemo(() => glowMat("#ffe58a", 1.2), []);
  return (
    <group>
      {/* counter */}
      <group position={[1.6, 0, -1.2]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.45, 0]} material={cream} castShadow>
          <boxGeometry args={[1.6, 0.9, 0.5]} />
        </mesh>
        <mesh position={[0, 0.93, 0]} material={pink}>
          <boxGeometry args={[1.7, 0.06, 0.6]} />
        </mesh>
        {[-0.5, 0, 0.5].map((x, i) => (
          <mesh key={i} position={[x, 0.45, 0.26]} material={pink}>
            <circleGeometry args={[0.12, 12]} />
          </mesh>
        ))}
      </group>
      {/* prism oven */}
      <Hotspot position={[2.6, 0, 0.3]} rotation={[0, -1.1, 0]} label="프리즘 오븐" ringRadius={0.6} labelHeight={1.3} onActivate={() => onTouch("oven")}>
        <mesh position={[0, 0.4, 0]} material={cream} castShadow>
          <boxGeometry args={[0.7, 0.8, 0.6]} />
        </mesh>
        <mesh position={[0, 0.35, 0.31]} material={pink}>
          <planeGeometry args={[0.5, 0.4]} />
        </mesh>
        <mesh position={[0, 0.35, 0.32]} material={glow}>
          <planeGeometry args={[0.4, 0.3]} />
        </mesh>
        <mesh position={[0, 0.85, 0]} material={pink}>
          <cylinderGeometry args={[0.06, 0.08, 0.1, 8]} />
        </mesh>
      </Hotspot>
      {/* cake stand */}
      <Hotspot position={[-1.8, 0, 0.8]} label="케이크 스탠드" ringRadius={0.5} labelHeight={1.2} onActivate={() => onTouch("cakestand")}>
        <mesh position={[0, 0.35, 0]} material={cream}>
          <cylinderGeometry args={[0.28, 0.32, 0.7, 12]} />
        </mesh>
        <mesh position={[0, 0.76, 0]} material={pink}>
          <cylinderGeometry args={[0.22, 0.24, 0.12, 12]} />
        </mesh>
        <mesh position={[0, 0.88, 0]} material={cream}>
          <cylinderGeometry args={[0.16, 0.18, 0.12, 12]} />
        </mesh>
        <mesh position={[0, 0.99, 0]} material={glow}>
          <sphereGeometry args={[0.05, 8, 8]} />
        </mesh>
      </Hotspot>
      {/* menu board */}
      <Hotspot position={[-2.6, 0, -1.6]} rotation={[0, 0.7, 0]} label="메뉴 보드" ringRadius={0.5} labelHeight={1.6} onActivate={() => onTouch("menu")}>
        <mesh position={[0, 0.7, 0]} rotation={[0.1, 0, 0]} material={wood}>
          <boxGeometry args={[0.7, 1.0, 0.05]} />
        </mesh>
        {[0.25, 0.05, -0.15].map((y, i) => (
          <mesh key={i} position={[0, 0.7 + y, 0.03]}>
            <planeGeometry args={[0.5, 0.05]} />
            <meshBasicMaterial color={i === 0 ? "#ff6fae" : "#6b5b73"} />
          </mesh>
        ))}
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.25, 0.35, 0.12]} rotation={[0.35, 0, 0]} material={wood}>
            <cylinderGeometry args={[0.025, 0.025, 0.8, 6]} />
          </mesh>
        ))}
      </Hotspot>
    </group>
  );
}

function GarageProps({ onTouch }: { onTouch: (id: string) => void }) {
  const steel = useMemo(() => toyMat("#9db8ff", { roughness: 0.3, metalness: 0.3 }), []);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const yellow = useMemo(() => toyMat("#ffe58a"), []);
  const glow = useMemo(() => glowMat("#7c9cff", 1.4), []);
  return (
    <group>
      {/* lift */}
      <Hotspot position={[1.9, 0, -1.0]} rotation={[0, -0.5, 0]} label="정비 리프트" ringRadius={0.9} labelHeight={1.7} onActivate={() => onTouch("lift")}>
        <mesh position={[0, 0.1, 0]} material={yellow}>
          <boxGeometry args={[1.3, 0.2, 0.9]} />
        </mesh>
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.45, 0.45, 0]} rotation={[0, 0, s * 0.5]} material={steel}>
            <boxGeometry args={[0.08, 0.7, 0.08]} />
          </mesh>
        ))}
        <mesh position={[0, 0.8, 0]} material={navy}>
          <boxGeometry args={[1.2, 0.12, 0.8]} />
        </mesh>
        {/* little rover on the lift */}
        <mesh position={[0, 0.98, 0]} material={steel}>
          <boxGeometry args={[0.5, 0.22, 0.34]} />
        </mesh>
        {[[-0.18, 0.15], [0.18, 0.15], [-0.18, -0.15], [0.18, -0.15]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.86, z]} rotation={[0, 0, Math.PI / 2]} material={navy}>
            <cylinderGeometry args={[0.08, 0.08, 0.06, 12]} />
          </mesh>
        ))}
      </Hotspot>
      {/* tool wall */}
      <Hotspot position={[-2.7, 0, -1.5]} rotation={[0, 0.75, 0]} label="공구 벽" ringRadius={0.7} labelHeight={2.1} onActivate={() => onTouch("toolwall")}>
        <mesh position={[0, 1.1, 0]} material={navy}>
          <boxGeometry args={[1.3, 1.4, 0.08]} />
        </mesh>
        {[-0.4, -0.15, 0.1, 0.35].map((x, i) => (
          <mesh key={i} position={[x, 1.1 + (i % 2) * 0.3 - 0.15, 0.07]} rotation={[0, 0, 0.2 * i]} material={i % 2 ? yellow : steel}>
            <capsuleGeometry args={[0.03, 0.18 + (i % 3) * 0.06, 4, 6]} />
          </mesh>
        ))}
        <mesh position={[0, 1.75, 0.05]} material={glow}>
          <boxGeometry args={[1.1, 0.05, 0.03]} />
        </mesh>
      </Hotspot>
      {/* prototype booster */}
      <Hotspot position={[-1.6, 0, 1.1]} label="시제품 부스터" ringRadius={0.55} labelHeight={1.2} onActivate={() => onTouch("booster")}>
        <mesh position={[0, 0.12, 0]} material={navy}>
          <cylinderGeometry args={[0.28, 0.32, 0.24, 10]} />
        </mesh>
        <mesh position={[0, 0.45, 0]} rotation={[0.3, 0, 0]} material={steel}>
          <coneGeometry args={[0.2, 0.5, 10]} />
        </mesh>
        <mesh position={[0, 0.2, 0.2]} material={glow}>
          <sphereGeometry args={[0.06, 8, 8]} />
        </mesh>
      </Hotspot>
    </group>
  );
}

function GreenhouseProps({ onTouch }: { onTouch: (id: string) => void }) {
  const white = useMemo(() => toyMat("#f8fbff"), []);
  const green = useMemo(() => toyMat("#83e6bd"), []);
  const deep = useMemo(() => toyMat("#3f6b56", { roughness: 0.55 }), []);
  const glow = useMemo(() => glowMat("#d9c7ff", 1.4), []);
  const glass = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#d9ffe9", transparent: true, opacity: 0.25, roughness: 0.08 }),
    [],
  );
  return (
    <group>
      {/* terrarium */}
      <Hotspot position={[1.8, 0, -0.9]} rotation={[0, -0.4, 0]} label="프리즘 테라리움" ringRadius={0.7} labelHeight={1.6} onActivate={() => onTouch("terrarium")}>
        <mesh position={[0, 0.45, 0]} material={white}>
          <boxGeometry args={[1.0, 0.9, 0.6]} />
        </mesh>
        <mesh position={[0, 1.15, 0]} material={glass}>
          <sphereGeometry args={[0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.9]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[(i - 1) * 0.18, 1.02, 0]} rotation={[0, i, 0.15 * (i - 1)]} material={green}>
            <capsuleGeometry args={[0.03, 0.16 + i * 0.05, 4, 8]} />
          </mesh>
        ))}
        <mesh position={[0.1, 1.15, 0.1]} material={glow}>
          <octahedronGeometry args={[0.05, 0]} />
        </mesh>
      </Hotspot>
      {/* observation scope */}
      <Hotspot position={[-2.2, 0, 0.7]} rotation={[0, 0.8, 0]} label="관찰 스코프" ringRadius={0.55} labelHeight={1.5} onActivate={() => onTouch("scope")}>
        <mesh position={[0, 0.5, 0]} material={deep}>
          <cylinderGeometry args={[0.04, 0.06, 1.0, 8]} />
        </mesh>
        <mesh position={[0, 1.05, 0.08]} rotation={[0.8, 0, 0]} material={white}>
          <cylinderGeometry args={[0.07, 0.09, 0.4, 10]} />
        </mesh>
        <mesh position={[0, 1.2, 0.22]} material={glow}>
          <circleGeometry args={[0.055, 10]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos((i / 3) * Math.PI * 2) * 0.18, 0.06, Math.sin((i / 3) * Math.PI * 2) * 0.18]} rotation={[0.4, (i / 3) * Math.PI * 2, 0]} material={deep}>
            <cylinderGeometry args={[0.02, 0.03, 0.5, 6]} />
          </mesh>
        ))}
      </Hotspot>
      {/* research notes desk */}
      <Hotspot position={[-1.5, 0, -1.9]} rotation={[0, 0.35, 0]} label="연구 노트" ringRadius={0.6} labelHeight={1.2} onActivate={() => onTouch("notes")}>
        <mesh position={[0, 0.4, 0]} material={white}>
          <boxGeometry args={[0.9, 0.08, 0.55]} />
        </mesh>
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.38, 0.2, 0]} material={deep}>
            <boxGeometry args={[0.06, 0.4, 0.45]} />
          </mesh>
        ))}
        <mesh position={[-0.1, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0.3]}>
          <planeGeometry args={[0.3, 0.4]} />
          <meshBasicMaterial color="#fffbe8" />
        </mesh>
        {[0.08, 0, -0.08].map((y, i) => (
          <mesh key={i} position={[-0.1 - y * 0.3, 0.455, y]} rotation={[-Math.PI / 2, 0, 0.3]}>
            <planeGeometry args={[0.2, 0.02]} />
            <meshBasicMaterial color="#8aa0b8" />
          </mesh>
        ))}
        <mesh position={[0.25, 0.5, 0.1]} material={green}>
          <cylinderGeometry args={[0.05, 0.04, 0.12, 8]} />
        </mesh>
      </Hotspot>
    </group>
  );
}

/**
 * A visited friend's base. Same spatial grammar as the hero base but a
 * different theme, furniture and centre prop set per hero. Hosts the
 * prizmi nose-boop sync animation.
 */
export function FriendBase() {
  const visitingBaseId = useUiStore((s) => s.visitingBaseId);
  const syncAnimating = useUiStore((s) => s.syncAnimating);
  const setSyncAnimating = useUiStore((s) => s.setSyncAnimating);
  const showToast = useUiStore((s) => s.showToast);
  const myPrizmi = useGameStore((s) => s.prizmiConfig);
  const syncBase = useGameStore((s) => s.syncBase);

  const hero = visitingBaseId ? getSeededHero(visitingBaseId) : undefined;

  const myPrizmiRef = useRef<THREE.Group>(null);
  const friendPrizmiRef = useRef<THREE.Group>(null);
  const syncClock = useRef(0);
  const [syncPhase, setSyncPhase] = useState<"none" | "approach" | "boop" | "link">("none");

  useEffect(() => {
    if (syncAnimating) {
      syncClock.current = 0;
      setSyncPhase("approach");
      sfx.sync();
    } else {
      setSyncPhase("none");
    }
  }, [syncAnimating]);

  useFrame((_, delta) => {
    if (syncPhase === "none") {
      // resting positions
      if (myPrizmiRef.current) myPrizmiRef.current.position.lerp(new THREE.Vector3(1.1, 0, 2.2), delta * 2);
      if (friendPrizmiRef.current) friendPrizmiRef.current.position.lerp(new THREE.Vector3(-1.1, 0, 1.4), delta * 2);
      return;
    }
    syncClock.current += delta;
    const t = syncClock.current;
    const my = myPrizmiRef.current;
    const fr = friendPrizmiRef.current;
    if (!my || !fr) return;
    if (t < 1.6) {
      // approach nose-to-nose at centre
      my.position.lerp(new THREE.Vector3(0.28, 0, 1.6), delta * 3);
      fr.position.lerp(new THREE.Vector3(-0.28, 0, 1.6), delta * 3);
      my.rotation.y = -Math.PI / 2;
      fr.rotation.y = Math.PI / 2;
      if (syncPhase !== "approach") setSyncPhase("approach");
    } else if (t < 2.6) {
      if (syncPhase !== "boop") {
        setSyncPhase("boop");
        sfx.prizmiHappy();
      }
      my.position.lerp(new THREE.Vector3(0.2, 0, 1.6), delta * 4);
      fr.position.lerp(new THREE.Vector3(-0.2, 0, 1.6), delta * 4);
    } else if (t < 4.4) {
      if (syncPhase !== "link") setSyncPhase("link");
    } else {
      // finish: reward + toast handled once
      setSyncAnimating(false);
      if (hero) {
        const res = syncBase(hero.id);
        if (res.rewarded) {
          sfx.points();
          showToast({ speaker: "system", text: "네트워크 효율이 올라갔어요! +30 프리즘 포인트" });
        } else {
          showToast({ speaker: "system", text: "오늘은 이 기지와 이미 동기화했어요. (보상은 하루 3회)" });
        }
      }
    }
  });

  if (!hero) return null;
  const style = THEME_STYLE[hero.baseTheme];

  return (
    <group>
      <BaseRoom accent={style.accent} floorColor={style.floor} theme={hero.baseTheme} />
      <PrismParticles count={20} radius={3.2} height={2.4} />

      {/* friend hero waving on a small platform */}
      <group position={[0, 0.12, -0.6]}>
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[1.0, 1.1, 0.12, 20]} />
          <meshStandardMaterial color={style.accent} roughness={0.35} />
        </mesh>
        <Hero config={hero.heroConfig} pose="wave" suited />
      </group>

      {/* friend prizmi */}
      <group ref={friendPrizmiRef} position={[-1.1, 0, 1.4]}>
        <Prizmi
          config={hero.prizmiConfig}
          pose={syncPhase === "link" ? "jump" : syncPhase !== "none" ? "run" : "idle"}
          expression={syncPhase !== "none" ? "sync" : "happy"}
          onClick={() => {
            sfx.prizmi();
            showToast({ speaker: "prizmi", text: hero.prizmiGreeting });
          }}
        />
      </group>

      {/* my prizmi came along through the portal */}
      <group ref={myPrizmiRef} position={[1.1, 0, 2.2]}>
        <Prizmi
          config={myPrizmi}
          pose={syncPhase === "link" ? "jump" : syncPhase !== "none" ? "run" : "idle"}
          expression={syncPhase !== "none" ? "sync" : "happy"}
        />
      </group>

      {/* prism line between the two cores + linked base holograms */}
      <EnergyStream from={[0.2, 0.55, 1.6]} to={[-0.2, 0.55, 1.6]} active={syncPhase === "link"} color={style.accent} count={12} />
      {syncPhase === "link" && <LinkedHolograms accent={style.accent} />}

      {/* theme props with touch reactions */}
      {hero.baseTheme === "cafe" && <CafeProps onTouch={(id) => touchProp(hero.id, id)} />}
      {hero.baseTheme === "garage" && <GarageProps onTouch={(id) => touchProp(hero.id, id)} />}
      {hero.baseTheme === "greenhouse" && <GreenhouseProps onTouch={(id) => touchProp(hero.id, id)} />}
    </group>
  );
}

function touchProp(heroId: string, propId: string) {
  const hero = getSeededHero(heroId);
  const prop = hero?.props.find((p) => p.id === propId);
  if (prop) {
    useUiStore.getState().showToast({ speaker: "system", text: `${prop.name} — ${prop.reaction}` });
  }
}

function LinkedHolograms({ accent }: { accent: string }) {
  const ref = useRef<THREE.Group>(null);
  const holo = useMemo(() => hologramMat(accent, 0.5), [accent]);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.8;
  });
  return (
    <group position={[0, 1.5, 1.6]} ref={ref}>
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.45, 0, 0]} scale={0.35}>
          <mesh material={holo}>
            <cylinderGeometry args={[0.5, 0.55, 0.12, 6]} />
          </mesh>
          <mesh position={[0, 0.25, 0]} material={holo}>
            <sphereGeometry args={[0.3, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
        </group>
      ))}
      <mesh rotation={[0, 0, Math.PI / 2]} material={holo}>
        <cylinderGeometry args={[0.01, 0.01, 0.6, 6]} />
      </mesh>
    </group>
  );
}
