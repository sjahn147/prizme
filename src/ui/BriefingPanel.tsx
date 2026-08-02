import { useState } from "react";
import { motion } from "framer-motion";
import { useGameStore, dailyMissionId, todayKey } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import { MISSION_CONFIGS } from "../three/missions/missionConfigs";
import { BRIEFING_ANGEL } from "../data/dialogue";
import { DialoguePanel } from "./DialoguePanel";
import { sfx } from "../audio/useAudio";

/**
 * Mission briefing over the comm console: Angel's message, today's mission
 * details, expected reward and the launch button.
 */
export function BriefingPanel() {
  const setMode = useGameStore((s) => s.setMode);
  const startDailyMission = useGameStore((s) => s.startDailyMission);
  const isMaintainedToday = useGameStore((s) => s.isMaintainedToday);
  const dailyMissionDate = useGameStore((s) => s.dailyMissionDate);
  const setTransformDestination = useUiStore((s) => s.setTransformDestination);
  const [dialogueDone, setDialogueDone] = useState(false);

  const config = MISSION_CONFIGS[dailyMissionId()];
  const doneToday = dailyMissionDate === todayKey();
  const bonus = isMaintainedToday() ? Math.round(config.reward * 0.2) : 0;

  if (!dialogueDone) {
    return <DialoguePanel lines={BRIEFING_ANGEL} onDone={() => setDialogueDone(true)} />;
  }

  return (
    <motion.div className="panel side-panel" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}>
      <h2 className="panel-title">오늘의 구조 요청</h2>
      <p className="panel-sub">발신: 닥터 엔젤 · 프리즘 네트워크</p>

      <div className="hero-card" style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 30 }} aria-hidden>
          {config.id === "neon-rooftop" ? "🌃" : config.id === "toy-factory" ? "🏭" : "☔"}
        </div>
        <h3>{config.title}</h3>
        <div className="suit-name">{config.location}</div>
      </div>

      <div className="reward-row">
        <span>구조 대상</span>
        <strong style={{ color: "var(--hero-white)", textAlign: "right", maxWidth: "60%" }}>{config.rescueTarget}</strong>
      </div>
      <div className="reward-row">
        <span>기본 보상</span>
        <strong>{config.reward} 프리즘 포인트</strong>
      </div>
      <div className="reward-row">
        <span>프리즈미 점검 보너스</span>
        <strong>{bonus > 0 ? `+${bonus} (적용 중!)` : "미점검 · +0"}</strong>
      </div>
      {doneToday && (
        <p style={{ fontSize: 13, color: "var(--success-green)", margin: "10px 2px 0" }}>
          ✓ 오늘의 구조는 이미 완료했어요. 다시 출동하면 훈련 모드로 진행돼요 (보상 동일 지급).
        </p>
      )}
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: "rgba(248,251,255,0.8)", margin: "12px 2px" }}>
        {config.objectiveIntro}
      </p>

      <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
        <button
          className="btn"
          style={{ flex: 1 }}
          onClick={() => {
            sfx.select();
            setTransformDestination("mission");
            startDailyMission();
          }}
        >
          변신하고 출동 ✦
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => {
            sfx.back();
            setMode("base");
          }}
        >
          나중에
        </button>
      </div>
    </motion.div>
  );
}
