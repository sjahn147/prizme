import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore, todayKey } from "../../state/useGameStore";
import { useUiStore } from "../../state/useUiStore";
import { toyMat, glowMat, hologramMat } from "../utils";
import { Hero, type HeroPose } from "../characters/Hero";
import { Prizmi, type PrizmiPose } from "../characters/Prizmi";
import type { PrizmiExpression } from "../characters/prizmiFace";
import { DoctorAngel } from "../characters/DoctorAngel";
import { CommunicationConsole } from "./CommunicationConsole";
import { Fabricator } from "./Fabricator";
import { SuitRack } from "./SuitRack";
import { ChargingBed } from "./ChargingBed";
import { ConnectPortal } from "./ConnectPortal";
import { Hotspot } from "./Hotspot";
import { BaseRoom } from "./BaseRoom";
import { LifeProps, CraftedBaseItems } from "./LifeProps";
import { PrismParticles, EnergyStream } from "../effects/PrismParticles";
import { sfx } from "../../audio/useAudio";
import { MAINTENANCE_DONE } from "../../data/dialogue";
import { CRAFT_ITEMS } from "../../data/items";

const BED_POS = new THREE.Vector3(-2.7, 0, 1.5);
const FAB_POS = new THREE.Vector3(3.1, 0, 0.7);

/** wander waypoints for the free-roaming prizmi */
const WANDER: THREE.Vector3[] = [
  new THREE.Vector3(1.4, 0, 1.6),
  new THREE.Vector3(-1.5, 0, 2.2),
  new THREE.Vector3(2.2, 0, -0.6),
  new THREE.Vector3(-2.0, 0, 0.2),
  new THREE.Vector3(0.9, 0, 2.6),
  new THREE.Vector3(-0.8, 0, -1.6),
];

function PrizmiActor() {
  const appMode = useGameStore((s) => s.appMode);
  const prizmiConfig = useGameStore((s) => s.prizmiConfig);
  const maintenancePhase = useUiStore((s) => s.maintenancePhase);
  const craftingItemId = useUiStore((s) => s.craftingItemId);
  const group = useRef<THREE.Group>(null);
  const [pose, setPose] = useState<PrizmiPose>("idle");
  const [expression, setExpression] = useState<PrizmiExpression>("happy");
  const target = useRef(WANDER[0].clone());
  const wanderIdx = useRef(0);
  const pauseUntil = useRef(0);
  const petUntil = useRef(0);
  const lastTapRef = useRef(0);
  const jumpUntil = useRef(0);

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const t = clock.elapsedTime;

    let want: THREE.Vector3 | null = null;
    let arrivedPose: PrizmiPose = "idle";

    if (maintenancePhase === "moving" || maintenancePhase === "open" || maintenancePhase === "points") {
      want = BED_POS;
      arrivedPose = maintenancePhase === "points" ? "pet" : "sleep";
    } else if (maintenancePhase === "done" || craftingItemId) {
      want = craftingItemId ? FAB_POS : BED_POS;
      arrivedPose = craftingItemId ? "print" : "jump";
    } else if (appMode === "transform") {
      want = new THREE.Vector3(1.0, 0, 0.9);
      arrivedPose = "absorb";
    } else if (appMode === "base") {
      // free wander
      if (t > pauseUntil.current) {
        want = target.current;
        arrivedPose = "idle";
      }
    } else {
      want = new THREE.Vector3(1.2, 0, 1.2);
    }

    if (t < jumpUntil.current) {
      setPoseSafe("jump");
    } else if (t < petUntil.current) {
      setPoseSafe("pet");
    } else if (want) {
      const d = g.position.distanceTo(want);
      if (d > 0.15) {
        const dir = want.clone().sub(g.position).normalize();
        g.position.addScaledVector(dir, delta * 1.5);
        g.rotation.y = Math.atan2(dir.x, dir.z);
        setPoseSafe("run");
      } else {
        setPoseSafe(arrivedPose);
        if (appMode === "base" && maintenancePhase === "idle" && !craftingItemId && t > pauseUntil.current) {
          // pick next wander point after a pause
          pauseUntil.current = t + 2.5 + Math.random() * 2.5;
          wanderIdx.current = (wanderIdx.current + 1 + Math.floor(Math.random() * 2)) % WANDER.length;
          target.current = WANDER[wanderIdx.current].clone();
        }
      }
    } else {
      setPoseSafe("idle");
    }
  });

  const poseRef = useRef<PrizmiPose>("idle");
  function setPoseSafe(p: PrizmiPose) {
    if (poseRef.current !== p) {
      poseRef.current = p;
      setPose(p);
    }
  }

  useEffect(() => {
    if (maintenancePhase === "points") setExpression("sync");
    else if (maintenancePhase === "done") setExpression("excited");
    else if (craftingItemId) setExpression("sync");
    else setExpression("happy");
  }, [maintenancePhase, craftingItemId]);

  return (
    <group ref={group} position={[1.4, 0, 1.6]}>
      <Prizmi
        config={prizmiConfig}
        pose={pose}
        expression={expression}
        energy={0.6}
        onClick={(e) => {
          e.stopPropagation();
          const now = performance.now();
          if (now - lastTapRef.current < 350) {
            // double tap → jump
            jumpUntil.current = Number.MAX_SAFE_INTEGER;
            setTimeout(() => (jumpUntil.current = 0), 1200);
            sfx.prizmiHappy();
            setExpression("excited");
          } else {
            // single tap → petting reaction
            petUntil.current = Number.MAX_SAFE_INTEGER;
            setTimeout(() => (petUntil.current = 0), 1500);
            sfx.prizmi();
            setExpression("happy");
          }
          lastTapRef.current = now;
          setTimeout(() => setExpression("happy"), 2000);
        }}
      />
    </group>
  );
}

/** three touch points that appear during prizmi maintenance */
function MaintenancePoints() {
  const phase = useUiStore((s) => s.maintenancePhase);
  const done = useUiStore((s) => s.maintenancePointsDone);
  const setDone = useUiStore((s) => s.setMaintenancePoints);
  const setPhase = useUiStore((s) => s.setMaintenancePhase);
  const showToast = useUiStore((s) => s.showToast);
  const doMaintenance = useGameStore((s) => s.doMaintenance);
  const refs = useRef<(THREE.Mesh | null)[]>([]);

  const points: [number, number, number][] = [
    [BED_POS.x - 0.5, 0.9, BED_POS.z + 0.4],
    [BED_POS.x + 0.1, 1.15, BED_POS.z + 0.5],
    [BED_POS.x + 0.6, 0.85, BED_POS.z + 0.3],
  ];

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      m.visible = phase === "points" && i === done;
      m.scale.setScalar(1 + Math.sin(t * 6) * 0.18);
    });
  });

  if (phase !== "points") return null;
  return (
    <group>
      {points.map((p, i) => (
        <mesh
          key={i}
          ref={(m) => {
            refs.current[i] = m;
          }}
          position={p}
          onClick={(e) => {
            e.stopPropagation();
            if (i !== done) return;
            sfx.scan();
            if (done === 2) {
              doMaintenance();
              setPhase("done");
              sfx.prizmiHappy();
              showToast(MAINTENANCE_DONE[0]);
              setTimeout(() => setPhase("idle"), 2600);
            } else {
              setDone(done + 1);
            }
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshBasicMaterial color="#83e6bd" transparent opacity={0.85} />
        </mesh>
      ))}
      {/* scan light sweeping over the bed */}
      <ScanSweep />
    </group>
  );
}

function ScanSweep() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = 0.4 + ((clock.elapsedTime * 0.5) % 1) * 0.9;
      (ref.current.material as THREE.MeshBasicMaterial).opacity =
        0.35 * (1 - ((clock.elapsedTime * 0.5) % 1));
    }
  });
  return (
    <mesh ref={ref} position={[BED_POS.x, 0.7, BED_POS.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.3, 0.65, 24]} />
      <meshBasicMaterial color="#83e6bd" transparent opacity={0.3} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

/** city rescue-request hologram near the console */
function CityHologram({ active }: { active: boolean }) {
  const spin = useRef<THREE.Group>(null);
  const holo = useMemo(() => hologramMat("#7c9cff", 0.5), []);
  const alert = useMemo(() => glowMat("#ffe58a", 1.6), []);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  useFrame(({ clock }, delta) => {
    if (spin.current) spin.current.rotation.y += delta * 0.5;
    if (spin.current) spin.current.position.y = 1.0 + Math.sin(clock.elapsedTime * 1.4) * 0.04;
  });
  return (
    <group position={[1.2, 0, -3.1]}>
      <mesh position={[0, 0.3, 0]} material={navy}>
        <cylinderGeometry args={[0.3, 0.36, 0.6, 8]} />
      </mesh>
      <group ref={spin} position={[0, 1.0, 0]} scale={0.8}>
        {/* mini city blocks */}
        {[
          [-0.2, 0.12, 0, 0.12, 0.24],
          [0.05, 0.2, 0.1, 0.14, 0.4],
          [0.25, 0.1, -0.1, 0.1, 0.2],
          [-0.05, 0.16, -0.18, 0.11, 0.32],
        ].map(([x, , z, w, h], i) => (
          <mesh key={i} position={[x, (h as number) / 2 - 0.1, z as number]} material={holo}>
            <boxGeometry args={[w as number, h as number, w as number]} />
          </mesh>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} material={holo}>
          <ringGeometry args={[0.36, 0.4, 24]} />
        </mesh>
        {active && (
          <mesh position={[0.05, 0.45, 0.1]} material={alert}>
            <octahedronGeometry args={[0.05, 0]} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/** memory shelf storing discovered clue shards */
function MemoryShelf({ clueCount }: { clueCount: number }) {
  const white = useMemo(() => toyMat("#f8fbff"), []);
  const navy = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const shard = useMemo(() => glowMat("#d9c7ff", 1.4), []);
  const dim = useMemo(() => toyMat("#4a4468", { roughness: 0.6 }), []);
  return (
    <group>
      <mesh position={[0, 1.0, 0]} material={navy}>
        <boxGeometry args={[1.15, 0.06, 0.32]} />
      </mesh>
      <mesh position={[0, 1.45, 0]} material={navy}>
        <boxGeometry args={[1.15, 0.06, 0.32]} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * 0.54, 1.1, 0]} material={white}>
          <boxGeometry args={[0.06, 1.0, 0.3]} />
        </mesh>
      ))}
      {/* clue shards: lit = discovered */}
      {Array.from({ length: 6 }).map((_, i) => {
        const row = i < 3 ? 0 : 1;
        const x = ((i % 3) - 1) * 0.32;
        return (
          <mesh
            key={i}
            position={[x, row === 0 ? 1.16 : 1.61, 0.02]}
            rotation={[0, i, 0.2]}
            material={i < clueCount ? shard : dim}
          >
            <octahedronGeometry args={[0.07, 0]} />
          </mesh>
        );
      })}
    </group>
  );
}

/** rising translucent panels + spin light for the transform sequence */
function TransformStage({ active, progress }: { active: boolean; progress: number }) {
  const panels = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (panels.current) {
      panels.current.rotation.y += delta * (active ? 1.6 : 0.1);
      void clock;
    }
  });
  const h = active ? Math.min(progress * 3, 1) * 1.6 : 0;
  return (
    <group ref={panels}>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.15, h / 2 + 0.3, Math.sin(a) * 1.15]} rotation={[0, -a + Math.PI / 2, 0]} visible={h > 0.02}>
            <planeGeometry args={[0.9, Math.max(h, 0.01)]} />
            <meshBasicMaterial color="#9ee7ff" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * The hero base — main hub scene. Owns hero pose logic, the transform
 * sequence timeline, prizmi behaviour, all interactive devices and props.
 */
export function HeroBase() {
  const appMode = useGameStore((s) => s.appMode);
  const heroConfig = useGameStore((s) => s.heroConfig);
  const inventory = useGameStore((s) => s.inventory);
  const placedBaseItems = useGameStore((s) => s.placedBaseItems);
  const discoveredClues = useGameStore((s) => s.discoveredClues);
  const dailyMissionDate = useGameStore((s) => s.dailyMissionDate);
  const onboardingComplete = useGameStore((s) => s.onboardingComplete);
  const completeOnboarding = useGameStore((s) => s.completeOnboarding);
  const reducedMotion = useGameStore((s) => s.reducedMotion);
  const isMaintainedToday = useGameStore((s) => s.isMaintainedToday);
  const setMode = useGameStore((s) => s.setMode);
  const syncedBasesToday = useGameStore((s) => s.syncedBasesToday);
  const maintenancePhase = useUiStore((s) => s.maintenancePhase);
  const setMaintenancePhase = useUiStore((s) => s.setMaintenancePhase);
  const showToast = useUiStore((s) => s.showToast);
  const craftingItemId = useUiStore((s) => s.craftingItemId);

  const [heroPose, setHeroPose] = useState<HeroPose>("idle");
  const heroPoseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ---------- transform sequence timeline ----------
  const [transformProgress, setTransformProgress] = useState(1);
  const transformClock = useRef(0);
  const transformActive = appMode === "transform";
  useEffect(() => {
    if (transformActive) {
      transformClock.current = 0;
      setTransformProgress(0);
      useUiStore.getState().resetTransformSkip();
      sfx.transform();
    } else {
      setTransformProgress(1);
    }
  }, [transformActive]);

  useFrame((_, delta) => {
    if (!transformActive) return;
    const duration = reducedMotion ? 1.2 : 5.2;
    transformClock.current += delta;
    let p = transformClock.current / duration;
    if (useUiStore.getState().transformSkip) p = 1.01;
    setTransformProgress(Math.min(p, 1));
    if (p >= 1.15 || (p >= 1 && transformClock.current > duration + 0.8)) {
      // hand off to the destination
      if (!onboardingComplete) completeOnboarding();
      else setMode(useUiStore.getState().transformDestination);
    }
  });

  const missionAvailable = dailyMissionDate !== todayKey();
  const craftableExists = useMemo(
    () => CRAFT_ITEMS.some((i) => !inventory.includes(i.id) && i.cost <= useGameStore.getState().prismPoints),
    // re-check when inventory changes; points change rarely matters here
    [inventory],
  );

  const previewSuit = useUiStore((s) => s.onboardingPreviewSuit);
  const customizeCasual = useUiStore((s) => s.customizeCasual);
  const heroSuited =
    (onboardingComplete || appMode === "transform" || previewSuit) &&
    !(appMode === "customize" && customizeCasual);
  const showHero = appMode !== "mission" && appMode !== "result";

  const buildProgress = transformActive ? transformProgress : 1;
  const currentHeroPose: HeroPose = transformActive
    ? transformProgress < 0.9
      ? "transform"
      : "hero"
    : heroPose;

  return (
    <group>
      <BaseRoom />
      <PrismParticles count={30} radius={3.6} height={2.6} />

      {/* -------- central platform -------- */}
      <group>
        <mesh position={[0, 0.09, 0]} material={platMats.lower} receiveShadow castShadow>
          <cylinderGeometry args={[1.5, 1.6, 0.18, 24]} />
        </mesh>
        <mesh position={[0, 0.23, 0]} material={platMats.upper} receiveShadow>
          <cylinderGeometry args={[1.05, 1.15, 0.14, 24]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.305, 0]} material={platMats.ring}>
          <ringGeometry args={[0.85, 0.95, 32]} />
        </mesh>
        {/* prism inlay */}
        {Array.from({ length: 3 }).map((_, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, (i / 3) * Math.PI]} position={[0, 0.302, 0]}>
            <planeGeometry args={[0.06, 1.7]} />
            <meshBasicMaterial color="#67e8f9" transparent opacity={0.4} />
          </mesh>
        ))}
        {/* glowing stand marker */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.306, 0]} material={platMats.marker}>
          <circleGeometry args={[0.28, 24]} />
        </mesh>
        <TransformStage active={transformActive} progress={transformProgress} />
      </group>

      {/* -------- hero -------- */}
      {showHero && (
        <group position={[0, 0.3, 0]}>
          <Hero
            config={heroConfig}
            pose={currentHeroPose}
            suited={heroSuited}
            buildProgress={heroSuited ? buildProgress : 0}
            onClick={(e) => {
              e.stopPropagation();
              sfx.select();
              setHeroPose("hero");
              if (heroPoseTimer.current) clearTimeout(heroPoseTimer.current);
              heroPoseTimer.current = setTimeout(() => setHeroPose("idle"), 2200);
            }}
          />
          {transformActive && (
            <pointLight position={[0, 1.4, 0.6]} intensity={2.5} color="#9ee7ff" distance={4} />
          )}
        </group>
      )}

      {/* prizmi fires its core beam into the hero during transform */}
      <EnergyStream
        from={[1.0, 0.5, 0.9]}
        to={[0, 1.3, 0.1]}
        active={transformActive && transformProgress > 0.1 && transformProgress < 0.9}
        color="#67e8f9"
      />

      <PrizmiActor />
      <MaintenancePoints />

      {/* -------- devices -------- */}
      <Hotspot
        position={[2.6, 0, -2.0]}
        rotation={[0, -0.75, 0]}
        label="닥터 엔젤 통신 콘솔"
        ringRadius={0.8}
        labelHeight={2.4}
        attention={missionAvailable}
        onActivate={() => setMode("briefing")}
      >
        <CommunicationConsole missionAvailable={missionAvailable} />
      </Hotspot>

      <Hotspot
        position={[3.1, 0, 0.7]}
        rotation={[0, -1.5, 0]}
        label="프리즘 제작기"
        ringRadius={0.85}
        labelHeight={1.6}
        attention={craftableExists}
        onActivate={() => setMode("craft")}
      >
        <Fabricator craftable={craftableExists} crafting={!!craftingItemId} />
      </Hotspot>

      <Hotspot
        position={[-2.9, 0, -1.4]}
        rotation={[0, 0.9, 0]}
        label="히어로 수트 보관실"
        ringRadius={1.0}
        labelHeight={2.4}
        onActivate={() => setMode("customize")}
      >
        <SuitRack primaryColor={heroConfig.primaryColor} accentColor={heroConfig.accentColor} />
      </Hotspot>

      <Hotspot
        position={[BED_POS.x, 0, BED_POS.z]}
        rotation={[0, 1.9, 0]}
        label={isMaintainedToday() ? "프리즈미 충전 베드 (점검 완료)" : "프리즈미 점검하기"}
        ringRadius={0.75}
        labelHeight={1.4}
        attention={!isMaintainedToday() && maintenancePhase === "idle"}
        onActivate={() => {
          if (maintenancePhase !== "idle") return;
          if (isMaintainedToday()) {
            showToast({ speaker: "prizmi", text: "오늘 점검은 벌써 끝났어! 내일 또 부탁해!" });
            sfx.prizmi();
            return;
          }
          setMaintenancePhase("moving");
          setTimeout(() => useUiStore.getState().setMaintenancePhase("open"), 2200);
          setTimeout(() => useUiStore.getState().setMaintenancePhase("points"), 3800);
        }}
      >
        <ChargingBed charged={isMaintainedToday()} />
      </Hotspot>

      <Hotspot
        position={[0, 0, -3.3]}
        label="커넥트 포털"
        ringRadius={1.2}
        labelHeight={2.9}
        onActivate={() => setMode("connect")}
      >
        <ConnectPortal syncedIds={syncedBasesToday} />
      </Hotspot>

      <Hotspot
        position={[-1.35, 0, -3.35]}
        rotation={[0, 0.3, 0]}
        label="기억 조각 보관 선반"
        ringRadius={0.7}
        labelHeight={2.0}
        onActivate={() => setMode("archive")}
      >
        <MemoryShelf clueCount={discoveredClues.length} />
      </Hotspot>

      <CityHologram active={missionAvailable} />
      <LifeProps />
      <CraftedBaseItems placed={placedBaseItems} />

      {/* Angel appears above the console during briefing */}
      {appMode === "briefing" && (
        <group position={[2.6, 1.65, -2.05]} rotation={[0, -0.75, 0]}>
          <DoctorAngel scale={0.7} />
          <pointLight color="#ffd1e6" intensity={1.4} distance={3} position={[0, 0.4, 0.5]} />
        </group>
      )}
    </group>
  );
}

const platMats = {
  lower: toyMat("#4a4468", { roughness: 0.35 }),
  upper: toyMat("#f8fbff", { roughness: 0.3 }),
  ring: glowMat("#67e8f9", 1.5),
  marker: glowMat("#ff6fae", 1.2),
};
