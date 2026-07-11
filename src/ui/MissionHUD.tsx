import { useEffect, useState } from "react";
import { useUiStore } from "../state/useUiStore";

/**
 * Mission heads-up: one-line objective at the top; the soft hint appears
 * after 10 seconds without objective progress.
 */
export function MissionHUD() {
  const objective = useUiStore((s) => s.missionObjective);
  const hint = useUiStore((s) => s.missionHint);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setShowHint(false);
    if (!hint) return;
    const t = setTimeout(() => setShowHint(true), 10000);
    return () => clearTimeout(t);
  }, [objective, hint]);

  if (!objective) return null;
  return (
    <div className="mission-hud" aria-live="polite">
      <div className="mission-objective">{objective}</div>
      {showHint && hint && <div className="mission-hint">💡 {hint}</div>}
    </div>
  );
}
