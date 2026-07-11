import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "../state/useGameStore";
import { CLUES, type Clue, type ClueSection } from "../data/clues";
import { sfx } from "../audio/useAudio";

const SECTIONS: { id: ClueSection; label: string }[] = [
  { id: "main", label: "메인 에피소드" },
  { id: "angel", label: "닥터 엔젤 기록" },
  { id: "calamity", label: "닥터 칼라미티 기록" },
  { id: "prizmi", label: "프리즈미 기억" },
];

/**
 * Story archive on the memory shelf. Bright UI; opening a clue dims the
 * room lights a little (dark veil behind the reading panel).
 */
export function ArchivePanel() {
  const discovered = useGameStore((s) => s.discoveredClues);
  const setMode = useGameStore((s) => s.setMode);
  const [reading, setReading] = useState<Clue | null>(null);

  const undiscovered = CLUES.filter((c) => !discovered.includes(c.id));

  return (
    <>
      <AnimatePresence>{reading && <motion.div className="archive-dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}</AnimatePresence>

      <motion.div className="panel side-panel" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}>
        <h2 className="panel-title">스토리 아카이브</h2>
        <p className="panel-sub">
          기억 조각 {discovered.length}/{CLUES.length} 발견
        </p>

        {SECTIONS.map((sec) => {
          const clues = CLUES.filter((c) => c.section === sec.id && discovered.includes(c.id));
          if (clues.length === 0) return null;
          return (
            <div key={sec.id} style={{ marginBottom: 12 }}>
              <h4 style={{ margin: "8px 0 6px", color: sec.id === "calamity" ? "var(--calamity-magenta)" : sec.id === "angel" ? "var(--angel-pink)" : sec.id === "prizmi" ? "var(--prism-cyan)" : "var(--prism-yellow)" }}>
                {sec.label}
              </h4>
              {clues.map((c) => (
                <button
                  key={c.id}
                  className="clue-item"
                  onClick={() => {
                    sfx.calamity();
                    setReading(c);
                  }}
                >
                  <h5>💠 {c.title}</h5>
                  <p>터치해서 기록 열람</p>
                </button>
              ))}
            </div>
          );
        })}

        {undiscovered.length > 0 && (
          <div>
            <h4 style={{ margin: "8px 0 6px", color: "rgba(248,251,255,0.5)" }}>미발견 단서</h4>
            {undiscovered.map((c) => (
              <div key={c.id} className="clue-item locked">
                <h5>🔒 ???</h5>
                <p>{c.hint}</p>
              </div>
            ))}
          </div>
        )}

        <button className="btn btn-ghost" style={{ width: "100%", marginTop: 8 }} onClick={() => { sfx.back(); setMode("base"); }}>
          기지로 돌아가기
        </button>
      </motion.div>

      <AnimatePresence>
        {reading && (
          <motion.div
            className="panel center-panel"
            style={{ background: "rgba(23,18,31,0.95)", zIndex: 70 }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
          >
            <h2 className="panel-title">💠 {reading.title}</h2>
            <div className="clue-body">{reading.body}</div>
            <button className="btn btn-ghost" style={{ width: "100%", marginTop: 12 }} onClick={() => { sfx.back(); setReading(null); }}>
              기록 닫기
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
