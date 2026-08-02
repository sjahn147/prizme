import { useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "../state/useGameStore";
import { sfx } from "../audio/useAudio";

/** Settings: sound, reduced motion, subtitles, graphics quality, reset. */
export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const muted = useGameStore((s) => s.muted);
  const toggleMuted = useGameStore((s) => s.toggleMuted);
  const reducedMotion = useGameStore((s) => s.reducedMotion);
  const setReducedMotion = useGameStore((s) => s.setReducedMotion);
  const subtitlesAlways = useGameStore((s) => s.subtitlesAlways);
  const setSubtitlesAlways = useGameStore((s) => s.setSubtitlesAlways);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const resetSave = useGameStore((s) => s.resetSave);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <motion.div
      className="panel center-panel"
      style={{ zIndex: 80 }}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      role="dialog"
      aria-label="설정"
    >
      <h2 className="panel-title">설정</h2>

      <div className="setting-row">
        <span>사운드</span>
        <button
          className={`toggle ${!muted ? "on" : ""}`}
          role="switch"
          aria-checked={!muted}
          aria-label="사운드"
          onClick={() => {
            toggleMuted();
            sfx.select();
          }}
        />
      </div>
      <div className="setting-row">
        <span>모션 감소 (변신·연출 간략화)</span>
        <button
          className={`toggle ${reducedMotion ? "on" : ""}`}
          role="switch"
          aria-checked={reducedMotion}
          aria-label="모션 감소"
          onClick={() => {
            setReducedMotion(!reducedMotion);
            sfx.select();
          }}
        />
      </div>
      <div className="setting-row">
        <span>자막 항상 표시</span>
        <button
          className={`toggle ${subtitlesAlways ? "on" : ""}`}
          role="switch"
          aria-checked={subtitlesAlways}
          aria-label="자막 항상 표시"
          onClick={() => {
            setSubtitlesAlways(!subtitlesAlways);
            sfx.select();
          }}
        />
      </div>
      <div className="setting-row">
        <span>그래픽 품질</span>
        <div style={{ display: "flex", gap: 6 }}>
          {(["auto", "low", "high"] as const).map((q) => (
            <button
              key={q}
              className={`chip ${graphicsQuality === q ? "selected" : ""}`}
              onClick={() => {
                setGraphicsQuality(q);
                sfx.select();
              }}
            >
              {q === "auto" ? "자동" : q === "low" ? "낮음" : "높음"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
        {!confirmReset ? (
          <button className="btn btn-ghost" onClick={() => setConfirmReset(true)}>
            저장 초기화…
          </button>
        ) : (
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-calamity" style={{ flex: 1 }} onClick={resetSave}>
              정말 초기화
            </button>
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setConfirmReset(false)}>
              취소
            </button>
          </div>
        )}
        <button className="btn" onClick={onClose}>
          닫기
        </button>
      </div>
    </motion.div>
  );
}
