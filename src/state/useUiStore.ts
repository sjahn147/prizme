import { create } from "zustand";
import type { DialogueLine } from "../data/dialogue";

export type MaintenancePhase = "idle" | "moving" | "open" | "points" | "done";

/** Transient per-session UI state — intentionally NOT persisted. */
type UiState = {
  /** friend base currently being visited (connect mode) */
  visitingBaseId: string | null;
  /** prizmi daily maintenance mini-flow */
  maintenancePhase: MaintenancePhase;
  maintenancePointsDone: number;
  /** floating dialogue toast lines */
  toast: DialogueLine | null;
  toastKey: number;
  /** mission HUD */
  missionObjective: string;
  missionHint: string | null;
  /** transient sync animation flag inside a friend base */
  syncAnimating: boolean;
  /** transform sequence: skip request flag */
  transformSkip: boolean;
  /** item currently being printed by the fabricator (drives 3D animation) */
  craftingItemId: string | null;
  /** Doctor Calamity hologram visible on the result stage */
  calamityOnStage: boolean;
  /** onboarding: show the suit preview on the hero while picking looks */
  onboardingPreviewSuit: boolean;
  /** customize screen: casual-clothes toggle */
  customizeCasual: boolean;
  /** where the transform sequence hands off to when it finishes */
  transformDestination: "mission" | "base";
  setVisitingBase: (id: string | null) => void;
  setMaintenancePhase: (p: MaintenancePhase) => void;
  setMaintenancePoints: (n: number) => void;
  showToast: (line: DialogueLine) => void;
  clearToast: () => void;
  setMissionObjective: (obj: string, hint?: string | null) => void;
  setSyncAnimating: (v: boolean) => void;
  requestTransformSkip: () => void;
  resetTransformSkip: () => void;
  setCraftingItem: (id: string | null) => void;
  setCalamityOnStage: (v: boolean) => void;
  setOnboardingPreviewSuit: (v: boolean) => void;
  setCustomizeCasual: (v: boolean) => void;
  setTransformDestination: (d: "mission" | "base") => void;
};

export const useUiStore = create<UiState>((set) => ({
  visitingBaseId: null,
  maintenancePhase: "idle",
  maintenancePointsDone: 0,
  toast: null,
  toastKey: 0,
  missionObjective: "",
  missionHint: null,
  syncAnimating: false,
  transformSkip: false,
  craftingItemId: null,
  calamityOnStage: false,
  onboardingPreviewSuit: false,
  customizeCasual: false,
  transformDestination: "mission",
  setVisitingBase: (id) => set({ visitingBaseId: id }),
  setMaintenancePhase: (p) => set({ maintenancePhase: p, maintenancePointsDone: 0 }),
  setMaintenancePoints: (n) => set({ maintenancePointsDone: n }),
  showToast: (line) => set((s) => ({ toast: line, toastKey: s.toastKey + 1 })),
  clearToast: () => set({ toast: null }),
  setMissionObjective: (obj, hint = null) => set({ missionObjective: obj, missionHint: hint }),
  setSyncAnimating: (v) => set({ syncAnimating: v }),
  requestTransformSkip: () => set({ transformSkip: true }),
  resetTransformSkip: () => set({ transformSkip: false }),
  setCraftingItem: (id) => set({ craftingItemId: id }),
  setCalamityOnStage: (v) => set({ calamityOnStage: v }),
  setOnboardingPreviewSuit: (v) => set({ onboardingPreviewSuit: v }),
  setCustomizeCasual: (v) => set({ customizeCasual: v }),
  setTransformDestination: (d) => set({ transformDestination: d }),
}));

// Debug/testing hook — lets automated smoke tests observe transient UI state.
declare global {
  interface Window {
    __ui?: typeof useUiStore;
  }
}
if (typeof window !== "undefined") {
  window.__ui = useUiStore;
}
