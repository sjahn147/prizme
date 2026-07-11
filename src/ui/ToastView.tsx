import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUiStore } from "../state/useUiStore";
import { SPEAKER_NAMES } from "../data/dialogue";

/** Floating auto-dismissing dialogue toast (prizmi chatter, sync results…). */
export function ToastView() {
  const toast = useUiStore((s) => s.toast);
  const toastKey = useUiStore((s) => s.toastKey);
  const clearToast = useUiStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 4000);
    return () => clearTimeout(t);
  }, [toast, toastKey, clearToast]);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toastKey}
          className={`toast ${toast.speaker === "calamity" ? "calamity" : ""}`}
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          role="status"
          aria-live="polite"
        >
          {SPEAKER_NAMES[toast.speaker] && (
            <span className={`dialogue-speaker speaker-${toast.speaker}`} style={{ marginRight: 8 }}>
              {SPEAKER_NAMES[toast.speaker]}
            </span>
          )}
          {toast.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
