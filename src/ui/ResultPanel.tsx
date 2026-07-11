import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import {
  RESULT_ANGEL,
  CALAMITY_FIRST_CONTACT,
  CALAMITY_CHOICES,
  type DialogueLine,
} from "../data/dialogue";
import { MISSION_CONFIGS } from "../three/missions/missionConfigs";
import { EMBLEMS, SUIT_STYLES } from "../data/items";
import { getClue } from "../data/clues";
import { DialoguePanel } from "./DialoguePanel";
import { sfx } from "../audio/useAudio";

type Stage = "praise" | "calamity" | "choices" | "response" | "card";

/**
 * Post-mission flow: rewards → Angel's praise → (first time) Calamity's
 * hijack with three choices → hero card → return to base.
 */
export function ResultPanel() {
  const result = useGameStore((s) => s.lastMissionResult);
  const heroName = useGameStore((s) => s.heroName);
  const heroConfig = useGameStore((s) => s.heroConfig);
  const completedMissions = useGameStore((s) => s.completedMissions);
  const calamityIntroSeen = useGameStore((s) => s.calamityIntroSeen);
  const markCalamityIntroSeen = useGameStore((s) => s.markCalamityIntroSeen);
  const applyCalamityChoice = useGameStore((s) => s.applyCalamityChoice);
  const setMode = useGameStore((s) => s.setMode);
  const setCalamityOnStage = useUiStore((s) => s.setCalamityOnStage);

  const [stage, setStage] = useState<Stage>("praise");
  const [response, setResponse] = useState<DialogueLine[] | null>(null);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    setCalamityOnStage(stage === "calamity" || stage === "choices" || (stage === "response" && response?.[0]?.speaker === "calamity"));
    return () => setCalamityOnStage(false);
  }, [stage, response, setCalamityOnStage]);

  if (!result) return null;
  const config = MISSION_CONFIGS[result.missionId];
  const rescueCount = completedMissions.length;
  const cityProgress = Math.min(37 + rescueCount * 4, 99);
  const emblem = EMBLEMS.find((e) => e.id === heroConfig.emblem);
  const suit = SUIT_STYLES.find((s) => s.id === heroConfig.suitStyle);
  const newClue = result.newClue ? getClue(result.newClue) : null;

  function toCalamityOrCard() {
    if (!calamityIntroSeen) {
      setShake(true);
      sfx.calamity();
      setTimeout(() => setShake(false), 500);
      setStage("calamity");
    } else {
      setStage("card");
    }
  }

  const inCalamity = stage === "calamity" || stage === "choices" || (stage === "response" && response?.[0]?.speaker === "calamity");

  return (
    <div className={shake ? "shake" : ""} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {inCalamity && <div className="glitch-veil" />}

      {stage === "praise" && (
        <>
          <motion.div
            className="panel side-panel"
            style={{ pointerEvents: "auto" }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="panel-title">✦ 미션 완료 ✦</h2>
            <p className="panel-sub">{config.title}</p>
            <div className="reward-row">
              <span>구조한 모노토끼</span>
              <strong>{result.rescuedCount}마리</strong>
            </div>
            <div className="reward-row">
              <span>기본 보상</span>
              <strong>+{result.baseReward}</strong>
            </div>
            <div className="reward-row">
              <span>프리즈미 점검 보너스 (20%)</span>
              <strong>{result.maintenanceBonus > 0 ? `+${result.maintenanceBonus}` : "+0"}</strong>
            </div>
            <div className="reward-row" style={{ fontSize: 16 }}>
              <span>획득 프리즘 포인트</span>
              <strong>+{result.total} ◆</strong>
            </div>
            {newClue && (
              <div className="reward-row">
                <span>발견한 기억 조각</span>
                <strong style={{ color: "var(--soft-lilac)" }}>『{newClue.title}』</strong>
              </div>
            )}
            <div style={{ marginTop: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span>도시 공동 구조 진행도</span>
                <span>{cityProgress}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${cityProgress}%` }} />
              </div>
              <p style={{ fontSize: 11.5, color: "rgba(248,251,255,0.55)", margin: "4px 0 0" }}>
                도시의 모든 히어로가 함께 채우는 게이지예요.
              </p>
            </div>
          </motion.div>
          <div style={{ pointerEvents: "auto" }}>
            <DialoguePanel lines={RESULT_ANGEL} onDone={toCalamityOrCard} />
          </div>
        </>
      )}

      {stage === "calamity" && (
        <div style={{ pointerEvents: "auto" }}>
          <DialoguePanel lines={CALAMITY_FIRST_CONTACT} calamity onDone={() => setStage("choices")} />
        </div>
      )}

      {stage === "choices" && (
        <motion.div
          className="panel center-panel"
          style={{ pointerEvents: "auto", background: "rgba(23,18,31,0.94)", borderColor: "rgba(209,79,159,0.4)" }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <h2 className="panel-title" style={{ color: "var(--calamity-magenta)" }}>
            …어떻게 할까?
          </h2>
          <p className="panel-sub">알 수 없는 통신이 기다리고 있다.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {CALAMITY_CHOICES.map((c) => (
              <button
                key={c.id}
                className="btn btn-ghost"
                style={{ justifyContent: "flex-start", textAlign: "left" }}
                onClick={() => {
                  sfx.select();
                  applyCalamityChoice(c.id);
                  markCalamityIntroSeen();
                  setResponse(c.response);
                  setStage("response");
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {stage === "response" && response && (
        <div style={{ pointerEvents: "auto" }}>
          <DialoguePanel
            lines={response}
            calamity={response[0]?.speaker === "calamity"}
            onDone={() => setStage("card")}
          />
        </div>
      )}

      {stage === "card" && (
        <motion.div
          className="panel center-panel"
          style={{ pointerEvents: "auto" }}
          initial={{ opacity: 0, y: 26, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
        >
          <div className="hero-card">
            <div className="emblem" aria-hidden>
              {emblem?.glyph ?? "★"}
            </div>
            <h3>{heroName}</h3>
            <div className="suit-name">
              {suit?.name ?? "Prism Spark"} · {suit?.flavor}
            </div>
            <div className="stat">누적 구조 {rescueCount}회 · 🐰 프리즈미와 함께</div>
            <div className="stat" style={{ color: "var(--prism-yellow)", fontWeight: 800, marginTop: 10 }}>
              오늘도 누군가를 구했습니다.
            </div>
          </div>
          <button
            className="btn"
            style={{ width: "100%", marginTop: 14 }}
            onClick={() => {
              sfx.success();
              setMode("base");
            }}
          >
            기지로 귀환 ✦
          </button>
        </motion.div>
      )}
    </div>
  );
}
