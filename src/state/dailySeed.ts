import type { MissionId } from "./types";

export function todayKey(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Deterministic small hash from a string seed. */
export function seedHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const MISSION_ROTATION: MissionId[] = ["neon-rooftop", "toy-factory", "rain-lab"];

export function dailyMissionId(dateKey: string = todayKey()): MissionId {
  return MISSION_ROTATION[seedHash(dateKey) % MISSION_ROTATION.length];
}
