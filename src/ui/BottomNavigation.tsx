import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import { sfx } from "../audio/useAudio";
import type { AppMode } from "../state/types";

const ITEMS: { mode: AppMode; icon: string; label: string }[] = [
  { mode: "base", icon: "🏠", label: "기지" },
  { mode: "briefing", icon: "🛰️", label: "미션" },
  { mode: "customize", icon: "✨", label: "꾸미기" },
  { mode: "connect", icon: "🌐", label: "커넥트" },
];

/** Fixed bottom navigation — 기지 | 미션 | 꾸미기 | 커넥트 */
export function BottomNavigation() {
  const appMode = useGameStore((s) => s.appMode);
  const setMode = useGameStore((s) => s.setMode);
  const setVisitingBase = useUiStore((s) => s.setVisitingBase);

  return (
    <nav className="bottom-nav" aria-label="주 내비게이션">
      {ITEMS.map((it) => (
        <button
          key={it.mode}
          className={`nav-item ${appMode === it.mode ? "active" : ""}`}
          aria-current={appMode === it.mode}
          onClick={() => {
            sfx.select();
            if (it.mode !== "connect") setVisitingBase(null);
            setMode(it.mode);
          }}
        >
          <span className="nav-icon" aria-hidden>
            {it.icon}
          </span>
          {it.label}
        </button>
      ))}
    </nav>
  );
}
