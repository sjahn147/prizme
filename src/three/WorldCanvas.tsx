import { Suspense, lazy, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import { CameraDirector, MISSION_ORIGIN, FRIEND_ORIGIN } from "./CameraDirector";
import { LightingRig } from "./LightingRig";
import { HeroBase } from "./base/HeroBase";
import { FriendBase } from "./base/FriendBase";

const MissionScene = lazy(() =>
  import("./missions/MissionScene").then((m) => ({ default: m.MissionScene })),
);

function isMobileLike(): boolean {
  return typeof navigator !== "undefined" && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
}

/**
 * One persistent Canvas for the whole app. Screens never destroy it —
 * the camera flies between waypoints and scene groups toggle visibility.
 * Mission dioramas live 40 units away and are lazy-loaded on first entry.
 */
export function WorldCanvas({ onReady }: { onReady: () => void }) {
  const appMode = useGameStore((s) => s.appMode);
  const quality = useGameStore((s) => s.graphicsQuality);
  const visitingBaseId = useUiStore((s) => s.visitingBaseId);

  const dpr = useMemo<[number, number]>(() => {
    if (quality === "low") return [1, 1];
    if (quality === "high") return [1, 2];
    return [1, isMobileLike() ? 1.5 : 2];
  }, [quality]);

  const inMission = appMode === "mission" || appMode === "result";
  const inFriendBase = appMode === "connect" && visitingBaseId !== null;

  return (
    <Canvas
      shadows={quality !== "low"}
      dpr={dpr}
      camera={{ position: [0, 4.6, 7.2], fov: 42, near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={(state) => {
        // debug/testing hook: lets smoke tests project world → screen coords
        (window as unknown as { __r3f?: unknown }).__r3f = state;
        onReady();
      }}
      style={{ position: "fixed", inset: 0, touchAction: "none" }}
    >
      <color attach="background" args={["#17142a"]} />
      <fog attach="fog" args={["#17142a", 14, 34]} />
      <CameraDirector />
      <LightingRig />

      {/* hero base hub — always mounted, hidden during missions/visits */}
      <group visible={!inMission && !inFriendBase}>
        <HeroBase />
      </group>

      {/* friend base (connect visit) */}
      {visitingBaseId && (
        <group position={FRIEND_ORIGIN.toArray()} visible={inFriendBase}>
          <FriendBase />
        </group>
      )}

      {/* mission diorama — lazy loaded, one at a time */}
      {inMission && (
        <Suspense fallback={null}>
          <group position={MISSION_ORIGIN.toArray()}>
            <MissionScene />
          </group>
        </Suspense>
      )}
    </Canvas>
  );
}
