import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { DialogueLine } from "../data/dialogue";
import { SPEAKER_NAMES } from "../data/dialogue";
import { sfx } from "../audio/useAudio";

/** Sequential dialogue box — tap/Enter advances, calls onDone at the end. */
export function DialoguePanel({
  lines,
  onDone,
  calamity = false,
}: {
  lines: DialogueLine[];
  onDone: () => void;
  calamity?: boolean;
}) {
  const [idx, setIdx] = useState(0);
  const line = lines[Math.min(idx, lines.length - 1)];

  useEffect(() => {
    setIdx(0);
  }, [lines]);

  function advance() {
    sfx.select();
    if (idx + 1 >= lines.length) onDone();
    else setIdx(idx + 1);
  }

  return (
    <AnimatePresence>
      <motion.div
        key={idx}
        className={`dialogue-box ${calamity ? "calamity" : ""}`}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        role="dialog"
        aria-live="polite"
      >
        <button
          style={{ width: "100%", textAlign: "left" }}
          onClick={advance}
          aria-label={`${SPEAKER_NAMES[line.speaker]}: ${line.text} — 다음`}
        >
          {SPEAKER_NAMES[line.speaker] && (
            <div className={`dialogue-speaker speaker-${line.speaker}`}>{SPEAKER_NAMES[line.speaker]}</div>
          )}
          <div className="dialogue-text">{line.text}</div>
          <div className="tap-hint">터치해서 계속 ▸ ({idx + 1}/{lines.length})</div>
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
