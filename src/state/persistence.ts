import type { GameState } from "./types";

export const SAVE_KEY = "prizmi-connect-save-v1";

/** Keys that persist between sessions (transient UI state is excluded). */
const PERSISTED_KEYS = [
  "version",
  "heroName",
  "heroConfig",
  "prizmiConfig",
  "prismPoints",
  "inventory",
  "completedMissions",
  "discoveredClues",
  "angelAffinity",
  "calamityAffinity",
  "syncedBasesToday",
  "syncDate",
  "dailyMissionDate",
  "onboardingComplete",
  "reducedMotion",
  "muted",
  "subtitlesAlways",
  "graphicsQuality",
  "calamityIntroSeen",
  "placedBaseItems",
] as const;

export type PersistedState = Pick<GameState, (typeof PERSISTED_KEYS)[number]>;

export function saveGame(state: GameState): void {
  try {
    const out: Record<string, unknown> = {};
    for (const k of PERSISTED_KEYS) out[k] = state[k];
    localStorage.setItem(SAVE_KEY, JSON.stringify(out));
  } catch {
    // Storage may be unavailable (private mode); the app keeps working in-memory.
  }
}

export function loadGame(): Partial<PersistedState> | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (typeof parsed !== "object" || parsed === null) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}
