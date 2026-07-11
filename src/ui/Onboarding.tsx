import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import { DialoguePanel } from "./DialoguePanel";
import { ONBOARDING_ANGEL, ONBOARDING_PRIZMI } from "../data/dialogue";
import {
  SKIN_TONES,
  HAIR_STYLES,
  HAIR_COLORS,
  SUIT_STYLES,
  SUIT_PRIMARY_COLORS,
  SUIT_ACCENT_COLORS,
  EMBLEMS,
} from "../data/items";
import { sfx } from "../audio/useAudio";

type Step = "angel" | "name" | "looks" | "prizmi" | "transform";

/** 5-step onboarding: invitation → name → looks → prizmi → first transform */
export function Onboarding() {
  const [step, setStep] = useState<Step>("angel");
  const heroName = useGameStore((s) => s.heroName);
  const setHeroName = useGameStore((s) => s.setHeroName);
  const heroConfig = useGameStore((s) => s.heroConfig);
  const updateHeroConfig = useGameStore((s) => s.updateHeroConfig);
  const setMode = useGameStore((s) => s.setMode);
  const setPreviewSuit = useUiStore((s) => s.setOnboardingPreviewSuit);
  const [nameDraft, setNameDraft] = useState(heroName);

  useEffect(() => {
    setPreviewSuit(step === "looks" || step === "prizmi" || step === "transform");
  }, [step, setPreviewSuit]);

  return (
    <>
      {step === "angel" && <DialoguePanel lines={ONBOARDING_ANGEL} onDone={() => setStep("name")} />}

      {step === "name" && (
        <motion.div className="panel center-panel" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
          <h2 className="panel-title">히어로 이름을 정해 주세요</h2>
          <p className="panel-sub">한글·영문·숫자, 최대 12자</p>
          <input
            value={nameDraft}
            maxLength={12}
            onChange={(e) => setNameDraft(e.target.value.replace(/[^0-9a-zA-Z가-힣ㄱ-ㅎㅏ-ㅣ\s]/g, ""))}
            placeholder="프리즘 히어로"
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: 14,
              border: "1.5px solid var(--panel-border)",
              background: "rgba(248,251,255,0.08)",
              color: "var(--hero-white)",
              fontSize: 17,
              marginBottom: 16,
            }}
            aria-label="히어로 이름"
          />
          <button
            className="btn"
            style={{ width: "100%" }}
            onClick={() => {
              setHeroName(nameDraft);
              sfx.select();
              setStep("looks");
            }}
          >
            이 이름으로 할게요 ✦
          </button>
        </motion.div>
      )}

      {step === "looks" && (
        <motion.div className="panel side-panel" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}>
          <h2 className="panel-title">기본 외형 선택</h2>
          <p className="panel-sub">선택하면 캐릭터에 바로 반영돼요.</p>

          <h4 style={{ margin: "6px 0" }}>피부색</h4>
          <div className="opt-row">
            {SKIN_TONES.map((c) => (
              <button
                key={c}
                className={`swatch ${heroConfig.skinTone === c ? "selected" : ""}`}
                style={{ background: c }}
                aria-label={`피부색 ${c}`}
                onClick={() => {
                  updateHeroConfig({ skinTone: c });
                  sfx.select();
                }}
              />
            ))}
          </div>

          <h4 style={{ margin: "6px 0" }}>헤어스타일</h4>
          <div className="opt-row">
            {HAIR_STYLES.map((h) => (
              <button
                key={h.id}
                className={`chip ${heroConfig.hairStyle === h.id ? "selected" : ""}`}
                onClick={() => {
                  updateHeroConfig({ hairStyle: h.id });
                  sfx.select();
                }}
              >
                {h.name}
              </button>
            ))}
          </div>

          <h4 style={{ margin: "6px 0" }}>헤어 컬러</h4>
          <div className="opt-row">
            {HAIR_COLORS.map((c) => (
              <button
                key={c}
                className={`swatch ${heroConfig.hairColor === c ? "selected" : ""}`}
                style={{ background: c }}
                aria-label={`헤어 컬러 ${c}`}
                onClick={() => {
                  updateHeroConfig({ hairColor: c });
                  sfx.select();
                }}
              />
            ))}
          </div>

          <h4 style={{ margin: "6px 0" }}>수트 스타일</h4>
          <div className="opt-row">
            {SUIT_STYLES.map((s) => (
              <button
                key={s.id}
                className={`chip ${heroConfig.suitStyle === s.id ? "selected" : ""}`}
                onClick={() => {
                  updateHeroConfig({ suitStyle: s.id });
                  sfx.select();
                }}
              >
                {s.name}
                <span style={{ display: "block", fontSize: 11, opacity: 0.7 }}>{s.flavor}</span>
              </button>
            ))}
          </div>

          <h4 style={{ margin: "6px 0" }}>수트 주색</h4>
          <div className="opt-row">
            {SUIT_PRIMARY_COLORS.map((c) => (
              <button
                key={c}
                className={`swatch ${heroConfig.primaryColor === c ? "selected" : ""}`}
                style={{ background: c }}
                aria-label={`수트 주색 ${c}`}
                onClick={() => {
                  updateHeroConfig({ primaryColor: c });
                  sfx.select();
                }}
              />
            ))}
          </div>

          <h4 style={{ margin: "6px 0" }}>포인트 색상</h4>
          <div className="opt-row">
            {SUIT_ACCENT_COLORS.map((c) => (
              <button
                key={c}
                className={`swatch ${heroConfig.accentColor === c ? "selected" : ""}`}
                style={{ background: c }}
                aria-label={`포인트 색상 ${c}`}
                onClick={() => {
                  updateHeroConfig({ accentColor: c });
                  sfx.select();
                }}
              />
            ))}
          </div>

          <h4 style={{ margin: "6px 0" }}>엠블럼</h4>
          <div className="opt-row">
            {EMBLEMS.map((e) => (
              <button
                key={e.id}
                className={`chip ${heroConfig.emblem === e.id ? "selected" : ""}`}
                onClick={() => {
                  updateHeroConfig({ emblem: e.id });
                  sfx.select();
                }}
              >
                {e.glyph} {e.name}
              </button>
            ))}
          </div>

          <button className="btn" style={{ width: "100%", marginTop: 8 }} onClick={() => setStep("prizmi")}>
            이 모습이 마음에 들어요 ✦
          </button>
        </motion.div>
      )}

      {step === "prizmi" && <DialoguePanel lines={ONBOARDING_PRIZMI} onDone={() => setStep("transform")} />}

      {step === "transform" && (
        <motion.div
          className="panel center-panel"
          style={{ top: "auto", bottom: "calc(60px + var(--safe-bottom))", transform: "translateX(-50%)" }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="panel-title" style={{ textAlign: "center" }}>
            {heroName}, 준비됐나요?
          </h2>
          <p className="panel-sub" style={{ textAlign: "center" }}>
            프리즈미가 프리즘 에너지를 모았어요. 당신이 원하는 무엇이든 될 수 있어요.
          </p>
          <button
            className="btn"
            style={{ width: "100%" }}
            onClick={() => {
              sfx.transform();
              setMode("transform");
            }}
          >
            ✦ 히어로로 변신하기 ✦
          </button>
        </motion.div>
      )}
    </>
  );
}
