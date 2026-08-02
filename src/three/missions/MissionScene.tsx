import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore, dailyMissionId } from "../../state/useGameStore";
import { useUiStore } from "../../state/useUiStore";
import { MISSION_CONFIGS } from "./missionConfigs";
import { Hero } from "../characters/Hero";
import { Prizmi } from "../characters/Prizmi";
import { MonoRabbit } from "../characters/MonoRabbit";
import { DoctorCalamity } from "../characters/DoctorCalamity";
import { EnergyStream } from "../effects/PrismParticles";
import { sfx } from "../../audio/useAudio";

const NeonRooftop = lazy(() => import("./NeonRooftop").then((m) => ({ default: m.NeonRooftop })));
const ToyFactory = lazy(() => import("./ToyFactory").then((m) => ({ default: m.ToyFactory })));
const RainLab = lazy(() => import("./RainLab").then((m) => ({ default: m.RainLab })));

export type MissionPhase = "play" | "purify" | "purifying" | "celebrate";

/** where the monorabbit sits in every diorama (local coords) */
export const RABBIT_POS: [number, number, number] = [0, 0, -1.4];
const HERO_POS: [number, number, number] = [-0.9, 0, 2.3];
const PRIZMI_POS: [number, number, number] = [0.1, 0, 2.6];

/**
 * Shared mission shell: hosts the daily diorama, the trapped monorabbit,
 * the player pair, the purification/rescue sequence and the result stage.
 */
export function MissionScene() {
  const appMode = useGameStore((s) => s.appMode);
  const heroConfig = useGameStore((s) => s.heroConfig);
  const prizmiConfig = useGameStore((s) => s.prizmiConfig);
  const finishMission = useGameStore((s) => s.finishMission);
  const setMissionObjective = useUiStore((s) => s.setMissionObjective);
  const calamityOnStage = useUiStore((s) => s.calamityOnStage);

  const missionId = dailyMissionId();
  const config = MISSION_CONFIGS[missionId];

  const [phase, setPhase] = useState<MissionPhase>("play");
  const [purity, setPurity] = useState(0);
  const purityClock = useRef(0);
  const celebrateClock = useRef(0);
  const rescuedOrbit = useRef<THREE.Group>(null);
  const finishedRef = useRef(false);

  const inResult = appMode === "result";

  // reset when a fresh mission starts
  useEffect(() => {
    if (appMode === "mission") {
      setPhase("play");
      setPurity(0);
      purityClock.current = 0;
      celebrateClock.current = 0;
      finishedRef.current = false;
    }
  }, [appMode, missionId]);

  useEffect(() => {
    if (inResult) return;
    if (phase === "play") {
      setMissionObjective(config.objectiveIntro, config.steps[0]);
    } else if (phase === "purify") {
      setMissionObjective("바이러스가 약해졌어요! 모노토끼를 터치해 정화하세요.", "떨고 있는 토끼를 터치!");
    } else if (phase === "purifying") {
      setMissionObjective("정화 중… 검은 껍질이 벗겨지고 있어요!", null);
    } else {
      setMissionObjective("구조 성공! 프리즘 에너지가 프리즈미에게 전달됩니다.", null);
    }
  }, [phase, config, setMissionObjective, inResult]);

  useFrame((_, delta) => {
    if (phase === "purifying") {
      purityClock.current += delta;
      const p = Math.min(purityClock.current / 2.6, 1);
      setPurity(p);
      if (p >= 1) {
        setPhase("celebrate");
        sfx.success();
      }
    } else if (phase === "celebrate" && !inResult) {
      celebrateClock.current += delta;
      // rescued prizmi circles the player once
      if (rescuedOrbit.current) {
        const t = Math.min(celebrateClock.current / 3.2, 1);
        const a = t * Math.PI * 2 + Math.PI / 2;
        const r = 1.3 * (1 - t * 0.4);
        rescuedOrbit.current.position.set(
          HERO_POS[0] + Math.cos(a) * r,
          0,
          HERO_POS[2] - 0.4 + Math.sin(a) * r * 0.7,
        );
        rescuedOrbit.current.rotation.y = -a;
      }
      if (celebrateClock.current > 4.2 && !finishedRef.current) {
        finishedRef.current = true;
        finishMission();
      }
    }
  });

  const heroPose = inResult ? "victory" : phase === "celebrate" ? "victory" : phase === "purifying" ? "beam" : "hero";
  const rabbitVisible = phase !== "celebrate" || !inResult;

  return (
    <group>
      {/* the daily diorama */}
      <Suspense fallback={null}>
        {missionId === "neon-rooftop" && (
          <NeonRooftop active={phase === "play" && !inResult} onCoreComplete={() => setPhase("purify")} />
        )}
        {missionId === "toy-factory" && (
          <ToyFactory active={phase === "play" && !inResult} onCoreComplete={() => setPhase("purify")} />
        )}
        {missionId === "rain-lab" && (
          <RainLab active={phase === "play" && !inResult} onCoreComplete={() => setPhase("purify")} />
        )}
      </Suspense>

      {/* trapped / rescued monorabbit */}
      {phase !== "celebrate" && rabbitVisible && (
        <group position={RABBIT_POS}>
          <MonoRabbit
            purity={purity}
            caged={phase === "play"}
            restoredColor="#ffd6a8"
            onClick={
              phase === "purify"
                ? (e) => {
                    e.stopPropagation();
                    setPhase("purifying");
                    sfx.scan();
                  }
                : undefined
            }
          />
          {phase === "purify" && <PulseMarker position={[0, 1.35, 0]} />}
        </group>
      )}

      {/* rescued prizmi celebrating */}
      {phase === "celebrate" && !inResult && (
        <group ref={rescuedOrbit} position={RABBIT_POS}>
          <Prizmi
            config={{ paintColor: "#ffd6a8", earStyle: "rabbit", tailStyle: "puff", faceStyle: "classic", accessory: null, maintenanceDate: null }}
            pose="jump"
            expression="excited"
            scale={0.9}
          />
        </group>
      )}

      {/* purification beam from hero to rabbit */}
      <EnergyStream
        from={[HERO_POS[0] + 0.3, 1.2, HERO_POS[2] - 0.4]}
        to={[RABBIT_POS[0], 0.7, RABBIT_POS[2]]}
        active={phase === "purifying"}
        color="#ff6fae"
      />
      {/* rescued energy flows into my prizmi's tank */}
      <EnergyStream
        from={[RABBIT_POS[0], 0.6, RABBIT_POS[2]]}
        to={[PRIZMI_POS[0], 0.5, PRIZMI_POS[2]]}
        active={phase === "celebrate"}
        color="#67e8f9"
      />

      {/* player pair */}
      <group position={HERO_POS}>
        <Hero config={heroConfig} pose={heroPose} suited />
        {inResult && (
          <>
            <spotLight
              position={[0.5, 4.5, 2.2]}
              angle={0.5}
              penumbra={0.6}
              intensity={5}
              color="#fff4e0"
              target-position={[0, 1, 0]}
              castShadow={false}
            />
            <pointLight position={[0, 0.4, 1.2]} intensity={0.8} color="#ff6fae" distance={3} />
          </>
        )}
      </group>
      <group position={PRIZMI_POS}>
        <Prizmi
          config={prizmiConfig}
          pose={phase === "celebrate" || inResult ? "jump" : phase === "purifying" ? "absorb" : "idle"}
          expression={phase === "celebrate" || inResult ? "excited" : phase === "play" ? "worried" : "sync"}
          energy={phase === "celebrate" ? 1 : 0.6}
        />
      </group>

      {/* Calamity crashes the result stage */}
      {inResult && calamityOnStage && (
        <group position={[1.6, 1.5, 0.6]} rotation={[0, -0.5, 0]}>
          <DoctorCalamity scale={0.8} />
          <pointLight color="#d14f9f" intensity={2} distance={4} position={[0, 0.3, 0.6]} />
        </group>
      )}
    </group>
  );
}

/** soft pulsing halo that marks a touch target */
export function PulseMarker({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.scale.setScalar(1 + Math.sin(t * 4) * 0.2);
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.5 + Math.sin(t * 4) * 0.3;
  });
  return (
    <mesh ref={ref} position={position}>
      <torusGeometry args={[0.22, 0.02, 8, 28]} />
      <meshBasicMaterial color="#ffe58a" transparent opacity={0.7} depthWrite={false} />
    </mesh>
  );
}
