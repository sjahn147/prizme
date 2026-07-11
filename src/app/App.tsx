import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { WorldCanvas } from "../three/WorldCanvas";
import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import { unlockAudio } from "../audio/useAudio";
import { LoadingOverlay } from "../ui/LoadingOverlay";
import { Onboarding } from "../ui/Onboarding";
import { BottomNavigation } from "../ui/BottomNavigation";
import { ResourceBar } from "../ui/ResourceBar";
import { ToastView } from "../ui/ToastView";
import { TransformOverlay } from "../ui/TransformOverlay";
import { BriefingPanel } from "../ui/BriefingPanel";
import { MissionHUD } from "../ui/MissionHUD";
import { ResultPanel } from "../ui/ResultPanel";
import { CustomizationPanel } from "../ui/CustomizationPanel";
import { CraftPanel } from "../ui/CraftPanel";
import { ConnectPanel } from "../ui/ConnectPanel";
import { ArchivePanel } from "../ui/ArchivePanel";
import { SettingsPanel } from "../ui/SettingsPanel";

const NAV_MODES = new Set(["base", "briefing", "customize", "craft", "connect", "archive"]);

export function App() {
  const appMode = useGameStore((s) => s.appMode);
  const setMode = useGameStore((s) => s.setMode);
  const onboardingComplete = useGameStore((s) => s.onboardingComplete);
  const reducedMotion = useGameStore((s) => s.reducedMotion);
  const [canvasReady, setCanvasReady] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // unlock WebAudio on the first real user gesture
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  // Escape closes the current panel / returns to base
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showSettings) {
        setShowSettings(false);
        return;
      }
      const mode = useGameStore.getState().appMode;
      const visiting = useUiStore.getState().visitingBaseId;
      if (mode === "connect" && visiting) {
        useUiStore.getState().setVisitingBase(null);
        return;
      }
      if (["customize", "briefing", "craft", "connect", "archive"].includes(mode)) {
        setMode("base");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setMode, showSettings]);

  const loading = appMode === "loading";

  return (
    <div className={reducedMotion ? "reduced-motion" : ""} style={{ width: "100%", height: "100%" }}>
      <WorldCanvas onReady={() => setCanvasReady(true)} />

      <div className="ui-layer">
        {!loading && appMode !== "transform" && <ResourceBar onOpenSettings={() => setShowSettings(true)} />}
        {NAV_MODES.has(appMode) && <BottomNavigation />}

        {appMode === "onboarding" && <Onboarding />}
        {appMode === "transform" && <TransformOverlay />}
        {appMode === "briefing" && <BriefingPanel />}
        {appMode === "mission" && <MissionHUD />}
        {appMode === "result" && <ResultPanel />}
        {appMode === "customize" && <CustomizationPanel />}
        {appMode === "craft" && <CraftPanel />}
        {appMode === "connect" && <ConnectPanel />}
        {appMode === "archive" && <ArchivePanel />}

        <ToastView />

        <AnimatePresence>{showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}</AnimatePresence>
      </div>

      {loading && (
        <LoadingOverlay
          ready={canvasReady}
          onDone={() => setMode(onboardingComplete ? "base" : "onboarding")}
        />
      )}
    </div>
  );
}
