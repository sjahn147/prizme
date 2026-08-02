import { create } from "zustand";
import type { AppMode, GameState, HeroConfig, MissionResult, PrizmiConfig } from "./types";
import { loadGame, saveGame, clearSave } from "./persistence";
import { todayKey, dailyMissionId } from "./dailySeed";
import { CRAFT_ITEMS } from "../data/items";
import { MISSION_CONFIGS } from "../three/missions/missionConfigs";

const DEFAULT_HERO: HeroConfig = {
  skinTone: "#ffe3d0",
  hairStyle: "bob",
  hairColor: "#ffd166",
  suitStyle: "prism-spark",
  primaryColor: "#ff6fae",
  accentColor: "#f8fbff",
  emblem: "star",
  equippedAccessory: null,
};

const DEFAULT_PRIZMI: PrizmiConfig = {
  paintColor: "#f8fbff",
  earStyle: "rabbit",
  tailStyle: "puff",
  faceStyle: "classic",
  accessory: null,
  maintenanceDate: null,
};

type Actions = {
  setMode: (mode: AppMode) => void;
  setHeroName: (name: string) => void;
  updateHeroConfig: (patch: Partial<HeroConfig>) => void;
  updatePrizmiConfig: (patch: Partial<PrizmiConfig>) => void;
  completeOnboarding: () => void;
  doMaintenance: () => boolean;
  isMaintainedToday: () => boolean;
  startDailyMission: () => void;
  finishMission: () => MissionResult;
  applyCalamityChoice: (choice: "report" | "listen" | "ask-prizmi") => void;
  markCalamityIntroSeen: () => void;
  craftItem: (itemId: string) => boolean;
  syncBase: (baseId: string) => { rewarded: boolean; amount: number };
  discoverClue: (clueId: string) => void;
  addPoints: (amount: number) => void;
  toggleMuted: () => void;
  setReducedMotion: (v: boolean) => void;
  setSubtitlesAlways: (v: boolean) => void;
  setGraphicsQuality: (v: GameState["graphicsQuality"]) => void;
  resetSave: () => void;
};

export type GameStore = GameState & Actions;

function initialState(): GameState {
  const base: GameState = {
    version: 1,
    appMode: "loading",
    heroName: "프리즘 히어로",
    heroConfig: { ...DEFAULT_HERO },
    prizmiConfig: { ...DEFAULT_PRIZMI },
    prismPoints: 120,
    inventory: [],
    completedMissions: [],
    discoveredClues: [],
    angelAffinity: 0,
    calamityAffinity: 0,
    syncedBasesToday: [],
    syncDate: null,
    dailyMissionDate: null,
    onboardingComplete: false,
    reducedMotion: false,
    muted: false,
    subtitlesAlways: true,
    graphicsQuality: "auto",
    calamityIntroSeen: false,
    placedBaseItems: [],
    lastMissionResult: null,
  };
  const saved = loadGame();
  if (saved) {
    Object.assign(base, saved, { appMode: "loading" as AppMode, lastMissionResult: null });
    // Reset daily sync tracker when the date rolled over.
    if (base.syncDate !== todayKey()) {
      base.syncedBasesToday = [];
      base.syncDate = null;
    }
  }
  return base;
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState(),

  setMode: (mode) => set({ appMode: mode }),

  setHeroName: (name) =>
    set({ heroName: name.trim().slice(0, 12) || "프리즘 히어로" }),

  updateHeroConfig: (patch) =>
    set((s) => ({ heroConfig: { ...s.heroConfig, ...patch } })),

  updatePrizmiConfig: (patch) =>
    set((s) => ({ prizmiConfig: { ...s.prizmiConfig, ...patch } })),

  completeOnboarding: () => set({ onboardingComplete: true, appMode: "base" }),

  isMaintainedToday: () => get().prizmiConfig.maintenanceDate === todayKey(),

  doMaintenance: () => {
    if (get().isMaintainedToday()) return false;
    set((s) => ({
      prizmiConfig: { ...s.prizmiConfig, maintenanceDate: todayKey() },
    }));
    return true;
  },

  startDailyMission: () => set({ dailyMissionDate: todayKey(), appMode: "transform" }),

  finishMission: () => {
    const s = get();
    const missionId = dailyMissionId();
    const config = MISSION_CONFIGS[missionId];
    const baseReward = config.reward;
    const maintained = s.prizmiConfig.maintenanceDate === todayKey();
    const maintenanceBonus = maintained ? Math.round(baseReward * 0.2) : 0;
    const total = baseReward + maintenanceBonus;
    const firstTimeClue =
      config.clueOnComplete && !s.discoveredClues.includes(config.clueOnComplete)
        ? config.clueOnComplete
        : null;
    const missionKey = `${missionId}:${todayKey()}`;
    const clues = [...s.discoveredClues];
    if (firstTimeClue) clues.push(firstTimeClue);
    // Angel voice memo unlocks at 3 total rescues.
    const totalRescues = s.completedMissions.length + 1;
    if (totalRescues >= 3 && !clues.includes("angel-voice-memo")) {
      clues.push("angel-voice-memo");
    }
    const result: MissionResult = {
      missionId,
      baseReward,
      maintenanceBonus,
      total,
      rescuedCount: 1,
      newClue: firstTimeClue,
    };
    set({
      prismPoints: s.prismPoints + total,
      completedMissions: s.completedMissions.includes(missionKey)
        ? s.completedMissions
        : [...s.completedMissions, missionKey],
      discoveredClues: clues,
      lastMissionResult: result,
      appMode: "result",
    });
    return result;
  },

  applyCalamityChoice: (choice) => {
    const s = get();
    if (choice === "report") set({ angelAffinity: s.angelAffinity + 1 });
    else if (choice === "listen") set({ calamityAffinity: s.calamityAffinity + 1 });
    else {
      if (!s.discoveredClues.includes("prizmi-old-log")) {
        set({ discoveredClues: [...s.discoveredClues, "prizmi-old-log"] });
      }
    }
  },

  markCalamityIntroSeen: () => set({ calamityIntroSeen: true }),

  craftItem: (itemId) => {
    const s = get();
    const item = CRAFT_ITEMS.find((i) => i.id === itemId);
    if (!item || s.inventory.includes(itemId) || s.prismPoints < item.cost) return false;
    const next: Partial<GameState> = {
      prismPoints: s.prismPoints - item.cost,
      inventory: [...s.inventory, itemId],
    };
    if (item.slot === "baseProp") {
      next.placedBaseItems = [...s.placedBaseItems, itemId];
    }
    set(next);
    return true;
  },

  syncBase: (baseId) => {
    const s = get();
    const today = todayKey();
    const synced = s.syncDate === today ? s.syncedBasesToday : [];
    if (synced.includes(baseId) || synced.length >= 3) {
      set({ syncedBasesToday: synced, syncDate: today });
      return { rewarded: false, amount: 0 };
    }
    set({
      syncedBasesToday: [...synced, baseId],
      syncDate: today,
      prismPoints: s.prismPoints + 30,
    });
    return { rewarded: true, amount: 30 };
  },

  discoverClue: (clueId) => {
    const s = get();
    if (s.discoveredClues.includes(clueId)) return;
    set({ discoveredClues: [...s.discoveredClues, clueId] });
  },

  addPoints: (amount) => set((s) => ({ prismPoints: s.prismPoints + amount })),

  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setReducedMotion: (v) => set({ reducedMotion: v }),
  setSubtitlesAlways: (v) => set({ subtitlesAlways: v }),
  setGraphicsQuality: (v) => set({ graphicsQuality: v }),

  resetSave: () => {
    clearSave();
    window.location.reload();
  },
}));

// Persist on every state change (cheap; state is small).
useGameStore.subscribe((state) => {
  saveGame(state);
});

// Debug/testing hook — lets automated smoke tests observe game state.
declare global {
  interface Window {
    __game?: typeof useGameStore;
  }
}
if (typeof window !== "undefined") {
  window.__game = useGameStore;
}

export { dailyMissionId, todayKey };
