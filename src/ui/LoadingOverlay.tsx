import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * First-impression loading: the CSS Prizmi hops while prism shards fill
 * the bar. Progress is tied to real canvas readiness — it parks at 90%
 * until the WebGL scene has produced its first frame.
 */
export function LoadingOverlay({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [tapped, setTapped] = useState(false);

  useEffect(() => {
    const iv = setInterval(() => {
      setProgress((p) => {
        const cap = ready ? 100 : 90;
        const next = p + (cap - p) * 0.14 + 0.6;
        return Math.min(next, cap);
      });
    }, 90);
    return () => clearInterval(iv);
  }, [ready]);

  useEffect(() => {
    if (progress >= 99.5 && !tapped) {
      // prizmi taps the screen, then we enter (no cleanup — the re-render
      // caused by setTapped must not cancel the hand-off timer)
      setTapped(true);
      setTimeout(onDone, 750);
    }
  }, [progress, tapped, onDone]);

  return (
    <AnimatePresence>
      <motion.div className="loading-screen" exit={{ opacity: 0 }} key="loading">
        <div className="loading-logo">PRIZMI CONNECT</div>
        <motion.div
          className="loading-rabbit"
          animate={tapped ? { scale: [1, 1.35, 1.15], y: [0, -20, 0] } : {}}
          transition={{ duration: 0.6 }}
          aria-hidden
        >
          <div className="lr-ear left" />
          <div className="lr-ear right" />
          <div className="lr-body" />
          <div className="lr-face" />
          <div className="lr-core" />
        </motion.div>
        <div className="loading-track" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
          <div className="loading-fill" style={{ width: `${progress}%` }} />
          <div className="loading-shards" aria-hidden>
            {Array.from({ length: 7 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>
        <div className="loading-caption">
          {tapped ? "연결 완료! 어서 와요, 히어로." : `히어로 기지를 연결하는 중... ${Math.round(progress)}%`}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
