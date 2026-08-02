import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import {
  HAIR_STYLES,
  HAIR_COLORS,
  SUIT_STYLES,
  SUIT_PRIMARY_COLORS,
  SUIT_ACCENT_COLORS,
  SKIN_TONES,
  EMBLEMS,
  STARTER_ACCESSORIES,
  LOCKED_ACCESSORIES,
  PRIZMI_EARS,
  PRIZMI_TAILS,
  PRIZMI_FACES,
} from "../data/items";
import { sfx } from "../audio/useAudio";

type Tab = "hair" | "suit" | "color" | "emblem" | "accessory" | "prizmi";

const TABS: { id: Tab; label: string }[] = [
  { id: "hair", label: "헤어" },
  { id: "suit", label: "수트" },
  { id: "color", label: "색상" },
  { id: "emblem", label: "엠블럼" },
  { id: "accessory", label: "액세서리" },
  { id: "prizmi", label: "프리즈미" },
];

/** Suit-wardrobe screen: live 3D preview + category panels. */
export function CustomizationPanel() {
  const [tab, setTab] = useState<Tab>("hair");
  const heroConfig = useGameStore((s) => s.heroConfig);
  const prizmiConfig = useGameStore((s) => s.prizmiConfig);
  const inventory = useGameStore((s) => s.inventory);
  const updateHeroConfig = useGameStore((s) => s.updateHeroConfig);
  const updatePrizmiConfig = useGameStore((s) => s.updatePrizmiConfig);
  const setMode = useGameStore((s) => s.setMode);
  const customizeCasual = useUiStore((s) => s.customizeCasual);
  const setCustomizeCasual = useUiStore((s) => s.setCustomizeCasual);
  const setTransformDestination = useUiStore((s) => s.setTransformDestination);

  useEffect(() => () => setCustomizeCasual(false), [setCustomizeCasual]);

  const pick = (fn: () => void) => () => {
    fn();
    sfx.select();
  };

  return (
    <motion.div className="panel side-panel" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <h2 className="panel-title" style={{ margin: 0 }}>
          꾸미기
        </h2>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            className={`chip ${customizeCasual ? "selected" : ""}`}
            onClick={pick(() => setCustomizeCasual(true))}
          >
            일상복
          </button>
          <button
            className={`chip ${!customizeCasual ? "selected" : ""}`}
            onClick={pick(() => setCustomizeCasual(false))}
          >
            히어로 수트
          </button>
        </div>
      </div>

      <div className="tab-row" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`chip ${tab === t.id ? "selected" : ""}`}
            onClick={pick(() => setTab(t.id))}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "hair" && (
        <>
          <h4 style={{ margin: "4px 0" }}>스타일</h4>
          <div className="opt-row">
            {HAIR_STYLES.map((h) => (
              <button
                key={h.id}
                className={`chip ${heroConfig.hairStyle === h.id ? "selected" : ""}`}
                onClick={pick(() => updateHeroConfig({ hairStyle: h.id }))}
              >
                {h.name}
              </button>
            ))}
          </div>
          <h4 style={{ margin: "4px 0" }}>컬러</h4>
          <div className="opt-row">
            {HAIR_COLORS.map((c) => (
              <button
                key={c}
                className={`swatch ${heroConfig.hairColor === c ? "selected" : ""}`}
                style={{ background: c }}
                aria-label={`헤어 컬러 ${c}`}
                onClick={pick(() => updateHeroConfig({ hairColor: c }))}
              />
            ))}
          </div>
          <h4 style={{ margin: "4px 0" }}>피부색</h4>
          <div className="opt-row">
            {SKIN_TONES.map((c) => (
              <button
                key={c}
                className={`swatch ${heroConfig.skinTone === c ? "selected" : ""}`}
                style={{ background: c }}
                aria-label={`피부색 ${c}`}
                onClick={pick(() => updateHeroConfig({ skinTone: c }))}
              />
            ))}
          </div>
        </>
      )}

      {tab === "suit" && (
        <div className="opt-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
          {SUIT_STYLES.map((s) => (
            <button
              key={s.id}
              className={`chip ${heroConfig.suitStyle === s.id ? "selected" : ""}`}
              style={{ textAlign: "left" }}
              onClick={pick(() => updateHeroConfig({ suitStyle: s.id }))}
            >
              {s.name}
              <span style={{ display: "block", fontSize: 11, opacity: 0.7 }}>{s.flavor}</span>
            </button>
          ))}
        </div>
      )}

      {tab === "color" && (
        <>
          <h4 style={{ margin: "4px 0" }}>수트 주색</h4>
          <div className="opt-row">
            {SUIT_PRIMARY_COLORS.map((c) => (
              <button
                key={c}
                className={`swatch ${heroConfig.primaryColor === c ? "selected" : ""}`}
                style={{ background: c }}
                aria-label={`주색 ${c}`}
                onClick={pick(() => updateHeroConfig({ primaryColor: c }))}
              />
            ))}
          </div>
          <h4 style={{ margin: "4px 0" }}>포인트 색상</h4>
          <div className="opt-row">
            {SUIT_ACCENT_COLORS.map((c) => (
              <button
                key={c}
                className={`swatch ${heroConfig.accentColor === c ? "selected" : ""}`}
                style={{ background: c }}
                aria-label={`포인트 ${c}`}
                onClick={pick(() => updateHeroConfig({ accentColor: c }))}
              />
            ))}
          </div>
        </>
      )}

      {tab === "emblem" && (
        <div className="opt-row">
          {EMBLEMS.map((e) => (
            <button
              key={e.id}
              className={`chip ${heroConfig.emblem === e.id ? "selected" : ""}`}
              onClick={pick(() => updateHeroConfig({ emblem: e.id }))}
            >
              {e.glyph} {e.name}
            </button>
          ))}
        </div>
      )}

      {tab === "accessory" && (
        <div className="opt-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
          <button
            className={`chip ${heroConfig.equippedAccessory === null ? "selected" : ""}`}
            onClick={pick(() => updateHeroConfig({ equippedAccessory: null }))}
          >
            없음
          </button>
          {STARTER_ACCESSORIES.map((a) => (
            <button
              key={a.id}
              className={`chip ${heroConfig.equippedAccessory === a.id ? "selected" : ""}`}
              onClick={pick(() => updateHeroConfig({ equippedAccessory: a.id }))}
            >
              {a.name}
            </button>
          ))}
          {LOCKED_ACCESSORIES.map((a) =>
            inventory.includes(a.id) ? (
              <button
                key={a.id}
                className={`chip ${heroConfig.equippedAccessory === a.id ? "selected" : ""}`}
                onClick={pick(() => updateHeroConfig({ equippedAccessory: a.id }))}
              >
                {a.name} <span style={{ fontSize: 11, color: "var(--success-green)" }}>제작 완료</span>
              </button>
            ) : (
              <button key={a.id} className="chip locked" disabled aria-disabled>
                ◼ {a.name}
                <span className="lock-note">🔒 {a.condition}</span>
              </button>
            ),
          )}
        </div>
      )}

      {tab === "prizmi" && (
        <>
          <h4 style={{ margin: "4px 0" }}>도색</h4>
          <div className="opt-row">
            {["#f8fbff", "#ffd6e8", "#9db8ff", "#cfeee0", "#ffe9c2", "#e2d4ff"].map((c) => (
              <button
                key={c}
                className={`swatch ${prizmiConfig.paintColor === c ? "selected" : ""}`}
                style={{ background: c }}
                aria-label={`도색 ${c}`}
                onClick={pick(() => updatePrizmiConfig({ paintColor: c }))}
              />
            ))}
          </div>
          <h4 style={{ margin: "4px 0" }}>귀</h4>
          <div className="opt-row">
            {PRIZMI_EARS.map((e) => {
              const locked = "locked" in e && e.locked && !inventory.includes("radar-ear");
              return locked ? (
                <button key={e.id} className="chip locked" disabled>
                  ◼ {e.name}
                  <span className="lock-note">🔒 {"condition" in e ? e.condition : ""}</span>
                </button>
              ) : (
                <button
                  key={e.id}
                  className={`chip ${prizmiConfig.earStyle === e.id ? "selected" : ""}`}
                  onClick={pick(() => updatePrizmiConfig({ earStyle: e.id }))}
                >
                  {e.name}
                </button>
              );
            })}
          </div>
          <h4 style={{ margin: "4px 0" }}>꼬리</h4>
          <div className="opt-row">
            {PRIZMI_TAILS.map((t) => (
              <button
                key={t.id}
                className={`chip ${prizmiConfig.tailStyle === t.id ? "selected" : ""}`}
                onClick={pick(() => updatePrizmiConfig({ tailStyle: t.id }))}
              >
                {t.name}
              </button>
            ))}
          </div>
          <h4 style={{ margin: "4px 0" }}>페이스</h4>
          <div className="opt-row">
            {PRIZMI_FACES.map((f) => {
              const locked = "locked" in f && f.locked && !inventory.includes("heart-face");
              return locked ? (
                <button key={f.id} className="chip locked" disabled>
                  ◼ {f.name}
                  <span className="lock-note">🔒 {"condition" in f ? f.condition : ""}</span>
                </button>
              ) : (
                <button
                  key={f.id}
                  className={`chip ${prizmiConfig.faceStyle === f.id ? "selected" : ""}`}
                  onClick={pick(() => updatePrizmiConfig({ faceStyle: f.id }))}
                >
                  {f.name}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button
          className="btn btn-ghost"
          style={{ flex: 1 }}
          onClick={() => {
            sfx.transform();
            setTransformDestination("base");
            setMode("transform");
          }}
        >
          변신 미리보기
        </button>
        <button
          className="btn"
          style={{ flex: 1 }}
          onClick={() => {
            sfx.success();
            setMode("base");
          }}
        >
          적용 ✦
        </button>
      </div>
    </motion.div>
  );
}
