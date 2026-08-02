import { useEffect } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import { SEEDED_HEROES, getSeededHero } from "../data/seededHeroes";
import { sfx } from "../audio/useAudio";

const THEME_ICON: Record<string, string> = { cafe: "🧁", garage: "🔧", greenhouse: "🌱" };
const THEME_GRAD: Record<string, string> = {
  cafe: "linear-gradient(135deg, rgba(255,111,174,0.45), rgba(255,229,138,0.4))",
  garage: "linear-gradient(135deg, rgba(124,156,255,0.45), rgba(103,232,249,0.4))",
  greenhouse: "linear-gradient(135deg, rgba(131,230,189,0.45), rgba(217,199,255,0.4))",
};

/**
 * Connect screen. The base list reads from the seeded-hero module (shaped
 * like an API payload); visiting swaps the camera through the portal into
 * the friend's diorama where sync happens.
 */
export function ConnectPanel() {
  const setMode = useGameStore((s) => s.setMode);
  const syncedBasesToday = useGameStore((s) => s.syncedBasesToday);
  const visitingBaseId = useUiStore((s) => s.visitingBaseId);
  const setVisitingBase = useUiStore((s) => s.setVisitingBase);
  const syncAnimating = useUiStore((s) => s.syncAnimating);
  const setSyncAnimating = useUiStore((s) => s.setSyncAnimating);
  const showToast = useUiStore((s) => s.showToast);

  const visiting = visitingBaseId ? getSeededHero(visitingBaseId) : undefined;

  // greeting when arriving at a base
  useEffect(() => {
    if (visiting) {
      const t = setTimeout(() => {
        showToast({ speaker: "system", text: `${visiting.name}: ${visiting.greeting}` });
      }, 900);
      return () => clearTimeout(t);
    }
  }, [visiting, showToast]);

  if (visiting) {
    const synced = syncedBasesToday.includes(visiting.id);
    return (
      <motion.div
        className="panel"
        style={{
          left: "50%",
          transform: "translateX(-50%)",
          bottom: "calc(88px + var(--safe-bottom))",
          width: "min(560px, calc(100vw - 24px))",
          padding: 16,
        }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <div className="mini" style={{ width: 44, height: 44, borderRadius: 12, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", background: THEME_GRAD[visiting.baseTheme] }}>
            {THEME_ICON[visiting.baseTheme]}
          </div>
          <div style={{ flex: 1 }}>
            <h2 className="panel-title" style={{ margin: 0 }}>
              {visiting.name}의 기지
            </h2>
            <p className="panel-sub" style={{ margin: 0 }}>
              {visiting.baseThemeName} · 빛나는 프롭을 터치해 보세요 (3곳)
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="btn"
            style={{ flex: 1 }}
            disabled={syncAnimating}
            onClick={() => {
              sfx.select();
              setSyncAnimating(true);
            }}
          >
            {syncAnimating ? "동기화 중…" : synced ? "다시 동기화 (보상 완료 ✓)" : "🐰 프리즈미 동기화 (+30)"}
          </button>
          <button
            className="btn btn-ghost"
            disabled={syncAnimating}
            onClick={() => {
              sfx.back();
              setVisitingBase(null);
            }}
          >
            돌아가기
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div className="panel side-panel" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}>
      <h2 className="panel-title">커넥트 포털</h2>
      <p className="panel-sub">
        연결된 히어로 기지 {SEEDED_HEROES.length}곳 · 오늘 동기화 {syncedBasesToday.length}/3
      </p>
      {SEEDED_HEROES.map((h) => {
        const synced = syncedBasesToday.includes(h.id);
        return (
          <div key={h.id} className="connect-card">
            <div className="mini" aria-hidden style={{ background: THEME_GRAD[h.baseTheme] }}>
              {THEME_ICON[h.baseTheme]}
            </div>
            <div className="info">
              <h4>
                {h.name} {synced && <span style={{ color: "var(--success-green)" }}>✓ 동기화됨</span>}
              </h4>
              <p>오늘의 수트: {h.suitName}</p>
              <p>프리즈미: {h.prizmiStatus}</p>
              <p style={{ color: "var(--soft-lilac)" }}>{h.tagline}</p>
            </div>
            <button
              className="btn btn-small"
              onClick={() => {
                sfx.sync();
                setVisitingBase(h.id);
              }}
            >
              방문
            </button>
          </div>
        );
      })}
      <button className="btn btn-ghost" style={{ width: "100%", marginTop: 8 }} onClick={() => { sfx.back(); setMode("base"); }}>
        기지로 돌아가기
      </button>
    </motion.div>
  );
}
