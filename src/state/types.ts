export type AppMode =
  | "loading"
  | "onboarding"
  | "base"
  | "customize"
  | "briefing"
  | "transform"
  | "mission"
  | "result"
  | "craft"
  | "connect"
  | "archive";

export type HeroConfig = {
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  suitStyle: string;
  primaryColor: string;
  accentColor: string;
  emblem: string;
  equippedAccessory: string | null;
};

export type PrizmiConfig = {
  paintColor: string;
  earStyle: string;
  tailStyle: string;
  faceStyle: string;
  accessory: string | null;
  maintenanceDate: string | null;
};

export type MissionId = "neon-rooftop" | "toy-factory" | "rain-lab";

export type MissionResult = {
  missionId: MissionId;
  baseReward: number;
  maintenanceBonus: number;
  total: number;
  rescuedCount: number;
  newClue: string | null;
};

export type GameState = {
  version: number;
  appMode: AppMode;
  heroName: string;
  heroConfig: HeroConfig;
  prizmiConfig: PrizmiConfig;
  prismPoints: number;
  inventory: string[];
  completedMissions: string[];
  discoveredClues: string[];
  angelAffinity: number;
  calamityAffinity: number;
  syncedBasesToday: string[];
  syncDate: string | null;
  dailyMissionDate: string | null;
  onboardingComplete: boolean;
  reducedMotion: boolean;
  muted: boolean;
  subtitlesAlways: boolean;
  graphicsQuality: "auto" | "low" | "high";
  calamityIntroSeen: boolean;
  placedBaseItems: string[];
  lastMissionResult: MissionResult | null;
};
