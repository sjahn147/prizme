import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import type { AppMode } from "../state/types";

export const MISSION_ORIGIN = new THREE.Vector3(40, 0, 0);
export const FRIEND_ORIGIN = new THREE.Vector3(-40, 0, 0);

type Waypoint = { pos: THREE.Vector3; target: THREE.Vector3; fov: number };

const wp = (px: number, py: number, pz: number, tx: number, ty: number, tz: number, fov: number): Waypoint => ({
  pos: new THREE.Vector3(px, py, pz),
  target: new THREE.Vector3(tx, ty, tz),
  fov,
});

/** 35mm-equivalent FOV values chosen per shot */
const WAYPOINTS: Record<AppMode, Waypoint> = {
  loading: wp(0, 4.6, 7.2, 0, 0.7, 0, 42),
  onboarding: wp(0.3, 1.3, 3.3, 0, 0.95, 0, 34),
  base: wp(0, 4.6, 7.2, 0, 0.6, 0, 42),
  customize: wp(1.0, 1.5, 2.7, -0.3, 1.0, -0.4, 30),
  briefing: wp(1.7, 1.9, 0.6, 2.6, 1.15, -2.0, 38),
  transform: wp(0, 1.7, 3.8, 0, 1.05, 0, 44),
  mission: wp(40, 5.4, 8.2, 40, 0.8, 0, 38),
  result: wp(40, 1.1, 4.6, 40, 1.3, 0, 36),
  craft: wp(2.2, 1.8, 3.2, 3.1, 0.95, 0.7, 36),
  connect: wp(0.3, 2.1, 0.6, 0, 1.2, -3.5, 40),
  archive: wp(-1.0, 1.7, -0.9, -1.35, 1.15, -3.4, 36),
};

const VISIT_WAYPOINT = wp(-40, 4.4, 7.0, -40, 0.7, 0, 42);
const MAINTENANCE_WAYPOINT = wp(-1.5, 1.9, 3.4, -2.7, 0.7, 1.5, 36);

/**
 * Smoothly drives the single persistent camera between authored waypoints.
 * No free orbit — every screen has a designed shot; the base shot subtly
 * widens on narrow screens so key objects stay in frame.
 */
export function CameraDirector() {
  const appMode = useGameStore((s) => s.appMode);
  const visitingBaseId = useUiStore((s) => s.visitingBaseId);
  const maintenancePhase = useUiStore((s) => s.maintenancePhase);
  const { size } = useThree();
  const cur = useRef({
    pos: new THREE.Vector3(0, 4.6, 7.2),
    target: new THREE.Vector3(0, 0.7, 0),
    fov: 42,
  });

  useFrame(({ camera }, delta) => {
    let want = WAYPOINTS[appMode];
    if (appMode === "connect" && visitingBaseId) want = VISIT_WAYPOINT;
    if (appMode === "base" && maintenancePhase !== "idle" && maintenancePhase !== "done")
      want = MAINTENANCE_WAYPOINT;

    // widen for portrait screens so the diorama never crops badly
    const aspect = size.width / Math.max(1, size.height);
    const fovBoost = aspect < 0.8 ? 14 : aspect < 1.1 ? 7 : 0;

    const k = 1 - Math.exp(-delta * 3.2);
    const c = cur.current;
    c.pos.lerp(want.pos, k);
    c.target.lerp(want.target, k);
    c.fov += (want.fov + fovBoost - c.fov) * k;

    camera.position.copy(c.pos);
    camera.lookAt(c.target);
    const pc = camera as THREE.PerspectiveCamera;
    if (Math.abs(pc.fov - c.fov) > 0.01) {
      pc.fov = c.fov;
      pc.updateProjectionMatrix();
    }
  });

  return null;
}
