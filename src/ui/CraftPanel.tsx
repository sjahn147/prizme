import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";
import { CRAFT_ITEMS, type CraftItem } from "../data/items";
import { sfx } from "../audio/useAudio";

/**
 * Fabricator screen. Selecting an item deducts points, plays the 3D print
 * animation (prizmi feeds energy into the chamber), then offers to equip
 * immediately or keep it stored.
 */
export function CraftPanel() {
  const prismPoints = useGameStore((s) => s.prismPoints);
  const inventory = useGameStore((s) => s.inventory);
  const craftItem = useGameStore((s) => s.craftItem);
  const updateHeroConfig = useGameStore((s) => s.updateHeroConfig);
  const updatePrizmiConfig = useGameStore((s) => s.updatePrizmiConfig);
  const setMode = useGameStore((s) => s.setMode);
  const craftingItemId = useUiStore((s) => s.craftingItemId);
  const setCraftingItem = useUiStore((s) => s.setCraftingItem);
  const showToast = useUiStore((s) => s.showToast);
  const [finished, setFinished] = useState<CraftItem | null>(null);

  function startCraft(item: CraftItem) {
    if (craftingItemId) return;
    const ok = craftItem(item.id);
    if (!ok) {
      sfx.fail();
      showToast({ speaker: "system", text: "프리즘 포인트가 부족해요. 구조 미션으로 에너지를 모아요!" });
      return;
    }
    sfx.craft();
    setCraftingItem(item.id);
    // print animation runs in the 3D fabricator, then the take-out choice appears
    setTimeout(() => {
      setCraftingItem(null);
      sfx.success();
      if (item.slot === "baseProp") {
        showToast({ speaker: "prizmi", text: `${item.name} 완성! 기지에 바로 놓아 뒀어~` });
      } else {
        setFinished(item);
      }
    }, 3200);
  }

  function equipNow(item: CraftItem) {
    if (item.slot === "heroAccessory") updateHeroConfig({ equippedAccessory: item.id });
    else if (item.slot === "prizmiEar") updatePrizmiConfig({ earStyle: "radar" });
    else if (item.slot === "prizmiFace") updatePrizmiConfig({ faceStyle: "heart" });
    sfx.prizmiHappy();
    setFinished(null);
  }

  return (
    <>
      <motion.div className="panel side-panel" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}>
        <h2 className="panel-title">프리즘 제작기</h2>
        <p className="panel-sub">프리즈미의 저장 탱크 에너지로 아이템을 출력해요. 보유: {prismPoints} ◆</p>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {CRAFT_ITEMS.map((item) => {
            const owned = inventory.includes(item.id);
            const affordable = prismPoints >= item.cost;
            const printing = craftingItemId === item.id;
            return (
              <div key={item.id} className="connect-card" style={{ marginBottom: 0 }}>
                <div
                  className="mini"
                  aria-hidden
                  style={{
                    background:
                      item.target === "hero"
                        ? "linear-gradient(135deg, rgba(255,111,174,0.4), rgba(255,229,138,0.35))"
                        : item.target === "prizmi"
                          ? "linear-gradient(135deg, rgba(103,232,249,0.4), rgba(124,156,255,0.35))"
                          : "linear-gradient(135deg, rgba(131,230,189,0.4), rgba(217,199,255,0.35))",
                  }}
                >
                  {item.target === "hero" ? "🎀" : item.target === "prizmi" ? "🐰" : "🏠"}
                </div>
                <div className="info">
                  <h4>{item.name}</h4>
                  <p>{item.description}</p>
                  <p style={{ marginTop: 3, color: "var(--prism-yellow)", fontWeight: 700 }}>◆ {item.cost}</p>
                </div>
                <button
                  className="btn btn-small"
                  disabled={owned || !affordable || !!craftingItemId}
                  onClick={() => startCraft(item)}
                >
                  {printing ? "출력 중…" : owned ? "보유 중" : affordable ? "제작" : "포인트 부족"}
                </button>
              </div>
            );
          })}
        </div>

        <button className="btn btn-ghost" style={{ width: "100%", marginTop: 14 }} onClick={() => { sfx.back(); setMode("base"); }}>
          기지로 돌아가기
        </button>
      </motion.div>

      {/* printing progress veil */}
      <AnimatePresence>
        {craftingItemId && (
          <motion.div
            className="toast"
            style={{ top: "auto", bottom: "calc(96px + var(--safe-bottom))" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            🖨️ 프리즈미가 에너지를 방출하고 있어요… 빛 입자가 형태를 갖춥니다.
          </motion.div>
        )}
      </AnimatePresence>

      {/* equip-or-store choice */}
      <AnimatePresence>
        {finished && (
          <motion.div
            className="panel center-panel"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <h2 className="panel-title">✦ {finished.name} 완성!</h2>
            <p className="panel-sub">출력 트레이가 열렸어요. 바로 장착할까요?</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn" style={{ flex: 1 }} onClick={() => equipNow(finished)}>
                즉시 장착
              </button>
              <button
                className="btn btn-ghost"
                style={{ flex: 1 }}
                onClick={() => {
                  sfx.select();
                  showToast({ speaker: "system", text: "보관함에 넣었어요. 꾸미기 화면에서 언제든 장착할 수 있어요." });
                  setFinished(null);
                }}
              >
                보관
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
